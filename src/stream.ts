import {MMPayAPI, MMPayApiError} from './api';
import {IPollingRequest, IPollingResponse, MMPayTransport} from './types';

export type ConnectionState = 'live' | 'reconnecting';

interface WatcherOptions {
  transport: MMPayTransport;
  pollInterval: number;
  onStatus: (response: IPollingResponse) => void;
  onConnectionChange?: (state: ConnectionState) => void;
}

const MAX_SOCKET_FAILURES = 3;
const SILENCE_TIMEOUT_MS = 45000;
const MAX_RECONNECT_DELAY_MS = 10000;
const MIN_POLL_INTERVAL_MS = 2000;

const CLOSE_SESSION_EXPIRED = 4408;
const CLOSE_TOO_MANY_CONNECTIONS = 4429;

/**
 * Watches one payment until the owner calls `stop()`.
 *
 * Status is pushed over a WebSocket. If a socket cannot be established or keeps
 * dropping (old server, blocking proxy), the watcher quietly degrades to the
 * HTTP polling endpoint, so a payment is never left unobserved.
 */
export class PaymentStatusWatcher {
  private socket: WebSocket | null = null;
  private stopped = false;
  private connecting = false;
  private usingPolling = false;
  private socketFailures = 0;
  private pollIntervalId: number | undefined = undefined;
  private reconnectTimeoutId: number | undefined = undefined;
  private silenceTimeoutId: number | undefined = undefined;
  private readonly onWake = () => this.wake();
  private readonly onVisibility = () => {
    if (document.visibilityState === 'visible') this.wake();
  };

  constructor(
    private api: MMPayAPI,
    private payload: IPollingRequest,
    private options: WatcherOptions
  ) { }

  public start(): void {
    // Shoppers leave to pay in their banking app; a backgrounded tab may have
    // its socket frozen, so re-check the moment they come back.
    document.addEventListener('visibilitychange', this.onVisibility);
    window.addEventListener('online', this.onWake);
    window.addEventListener('pageshow', this.onWake);
    this.checkNow();
    if (this.options.transport !== 'polling' && typeof WebSocket !== 'undefined') {
      this.connect();
    } else {
      this.startPolling();
    }
  }

  public stop(): void {
    this.stopped = true;
    document.removeEventListener('visibilitychange', this.onVisibility);
    window.removeEventListener('online', this.onWake);
    window.removeEventListener('pageshow', this.onWake);
    window.clearInterval(this.pollIntervalId);
    window.clearTimeout(this.reconnectTimeoutId);
    window.clearTimeout(this.silenceTimeoutId);
    this.closeSocket();
  }

  private async checkNow(): Promise<void> {
    try {
      const response = await this.api.pollPayment(this.payload);
      if (!this.stopped) this.options.onStatus(response);
    } catch (error) { }
  }

  private wake(): void {
    if (this.stopped) return;
    this.checkNow();
    if (this.usingPolling || this.connecting) return;
    if (!this.socket || this.socket.readyState > 1) {
      window.clearTimeout(this.reconnectTimeoutId);
      this.connect();
    }
  }

  private async connect(): Promise<void> {
    if (this.stopped || this.usingPolling || this.connecting) return;
    this.connecting = true;
    let ticket: string;
    try {
      ticket = (await this.api.createStreamTicket(this.payload)).ticket;
    } catch (error) {
      this.connecting = false;
      const status = error instanceof MMPayApiError ? error.status : 0;
      // The server does not offer the stream, or refuses this session.
      if (status >= 400 && status < 500 && status !== 429) {
        this.startPolling();
      } else {
        this.handleSocketFailure();
      }
      return;
    }
    this.connecting = false;
    if (this.stopped) return;

    let socket: WebSocket;
    try {
      socket = new WebSocket(this.api.getStreamUrl(ticket));
    } catch (error) {
      this.handleSocketFailure();
      return;
    }
    this.socket = socket;
    this.armSilenceTimer();

    socket.onmessage = (event: MessageEvent) => {
      if (socket !== this.socket || this.stopped) return;
      // Only a message proves the stream works end to end.
      this.socketFailures = 0;
      this.armSilenceTimer();
      this.notifyConnection('live');
      const message = this.parseMessage(event.data);
      if (message && message.type === 'status' && this.isOwnStatus(message.data)) {
        this.options.onStatus(message.data);
      }
    };
    socket.onclose = (event: CloseEvent) => {
      if (socket !== this.socket || this.stopped) return;
      this.socket = null;
      window.clearTimeout(this.silenceTimeoutId);
      if (event.code === CLOSE_SESSION_EXPIRED) return;
      if (event.code === CLOSE_TOO_MANY_CONNECTIONS) {
        this.startPolling();
        return;
      }
      this.handleSocketFailure();
    };
    socket.onerror = () => { };
  }

  private parseMessage(data: unknown): any {
    if (typeof data !== 'string') return null;
    try {
      return JSON.parse(data);
    } catch (error) {
      return null;
    }
  }

  private isOwnStatus(data: any): data is IPollingResponse {
    return !!data && typeof data.status === 'string' && data.orderId === this.payload.orderId;
  }

  private handleSocketFailure(): void {
    if (this.stopped || this.usingPolling) return;
    this.socketFailures++;
    this.checkNow();
    if (this.socketFailures >= MAX_SOCKET_FAILURES && this.options.transport !== 'websocket') {
      this.startPolling();
      return;
    }
    this.notifyConnection('reconnecting');
    const backoff = Math.min(MAX_RECONNECT_DELAY_MS, 1000 * Math.pow(2, this.socketFailures - 1));
    const delay = backoff / 2 + Math.random() * (backoff / 2);
    window.clearTimeout(this.reconnectTimeoutId);
    this.reconnectTimeoutId = window.setTimeout(() => this.connect(), delay);
  }

  private armSilenceTimer(): void {
    window.clearTimeout(this.silenceTimeoutId);
    this.silenceTimeoutId = window.setTimeout(() => {
      // The server sends a heartbeat every 20 seconds. Silence means the
      // connection is dead even if the browser has not noticed yet.
      const socket = this.socket;
      this.socket = null;
      if (socket) this.discard(socket);
      this.handleSocketFailure();
    }, SILENCE_TIMEOUT_MS);
  }

  private startPolling(): void {
    if (this.stopped || this.usingPolling) return;
    this.usingPolling = true;
    window.clearTimeout(this.reconnectTimeoutId);
    window.clearTimeout(this.silenceTimeoutId);
    this.closeSocket();
    this.notifyConnection('live');
    const interval = Math.max(MIN_POLL_INTERVAL_MS, this.options.pollInterval);
    this.pollIntervalId = window.setInterval(() => this.checkNow(), interval);
  }

  private closeSocket(): void {
    const socket = this.socket;
    this.socket = null;
    if (socket) this.discard(socket);
  }

  private discard(socket: WebSocket): void {
    socket.onmessage = null;
    socket.onclose = null;
    socket.onerror = null;
    try {
      socket.close();
    } catch (error) { }
  }

  private notifyConnection(state: ConnectionState): void {
    if (this.options.onConnectionChange) this.options.onConnectionChange(state);
  }
}
