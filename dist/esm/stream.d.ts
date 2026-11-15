import { MMPayAPI } from './api';
import { IPollingRequest, IPollingResponse, MMPayTransport } from './types';
export type ConnectionState = 'live' | 'reconnecting';
interface WatcherOptions {
    transport: MMPayTransport;
    pollInterval: number;
    onStatus: (response: IPollingResponse) => void;
    onConnectionChange?: (state: ConnectionState) => void;
}
/**
 * Watches one payment until the owner calls `stop()`.
 *
 * Status is pushed over a WebSocket. If a socket cannot be established or keeps
 * dropping (old server, blocking proxy), the watcher quietly degrades to the
 * HTTP polling endpoint, so a payment is never left unobserved.
 */
export declare class PaymentStatusWatcher {
    private api;
    private payload;
    private options;
    private socket;
    private stopped;
    private connecting;
    private usingPolling;
    private socketFailures;
    private pollIntervalId;
    private reconnectTimeoutId;
    private silenceTimeoutId;
    private readonly onWake;
    private readonly onVisibility;
    constructor(api: MMPayAPI, payload: IPollingRequest, options: WatcherOptions);
    start(): void;
    stop(): void;
    private checkNow;
    private wake;
    private connect;
    private parseMessage;
    private isOwnStatus;
    private handleSocketFailure;
    private armSilenceTimer;
    private startPolling;
    private closeSocket;
    private discard;
    private notifyConnection;
}
export {};
