import {
  ICancelPaymentRequestParams,
  ICancelPaymentResponse,
  ICreatePaymentRequestParams,
  ICreatePaymentResponse,
  ICreateTokenRequestParams,
  ICreateTokenResponse,
  IPaymentShowRequestParams,
  IPaymentShowResponse,
  IPollingRequest,
  IPollingResponse,
  IStreamTicketResponse
} from './types';

const REQUEST_TIMEOUT_MS = 20000;

export class MMPayApiError extends Error {
  public status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'MMPayApiError';
    this.status = status;
    Object.setPrototypeOf(this, MMPayApiError.prototype);
  }
}

export class MMPayAPI {
  private baseUrl: string;
  private environment: 'sandbox' | 'production';
  private publishableKey: string;
  private tokenKey: string | null = null;

  constructor(baseUrl: string, environment: 'sandbox' | 'production', publishableKey: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.environment = environment;
    this.publishableKey = publishableKey;
  }

  public setToken(token: string | null): void {
    this.tokenKey = token;
  }

  public getToken(): string | null {
    return this.tokenKey;
  }

  private async call<T>(endpoint: string, data: object = {}): Promise<T> {
    let headers: any = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.publishableKey}`
    };
    if (this.tokenKey) {
      headers['X-MMPay-Btoken'] = this.tokenKey;
    }
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : undefined;
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
        signal: controller ? controller.signal : undefined
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new MMPayApiError(
          `API Error (${response.status}): ${response.statusText}. Details: ${errorText}`,
          response.status
        );
      }
      return await response.json() as T;
    } catch (error: any) {
      if (error && error.name === 'AbortError') {
        throw new MMPayApiError('Request timed out. Please check your connection.', 0);
      }
      throw error;
    } finally {
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    }
  }

  public async createToken(payload: ICreateTokenRequestParams): Promise<ICreateTokenResponse> {
    const endpoint = `/xpayments/${this.environment}-token-request`;
    return this.call<ICreateTokenResponse>(endpoint, payload);
  }

  public async showPayment(payload: IPaymentShowRequestParams): Promise<IPaymentShowResponse> {
    const endpoint = `/xpayments/${this.environment}-payment-show`;
    return this.call<IPaymentShowResponse>(endpoint, payload);
  }

  public async cancelPayment(payload: ICancelPaymentRequestParams): Promise<ICancelPaymentResponse> {
    const endpoint = `/xpayments/${this.environment}-payment-cancel`;
    return this.call<ICancelPaymentResponse>(endpoint, payload);
  }

  public async createPayment(payload: ICreatePaymentRequestParams): Promise<ICreatePaymentResponse> {
    const endpoint = `/xpayments/${this.environment}-payment-create`;
    return this.call<ICreatePaymentResponse>(endpoint, payload);
  }

  public async pollPayment(payload: IPollingRequest): Promise<IPollingResponse> {
    const endpoint = `/xpayments/${this.environment}-payment-polling`;
    return this.call<IPollingResponse>(endpoint, payload);
  }

  /**
   * A WebSocket handshake cannot carry the publishable key or session token,
   * so the authenticated API issues a short-lived, single-use ticket for it.
   */
  public async createStreamTicket(payload: IPollingRequest): Promise<IStreamTicketResponse> {
    const endpoint = `/xpayments/${this.environment}-payment-stream-ticket`;
    return this.call<IStreamTicketResponse>(endpoint, payload);
  }

  public getStreamUrl(ticket: string): string {
    const socketBase = this.baseUrl.replace(/^http/i, 'ws');
    return `${socketBase}/xpayments/${this.environment}-payment-stream?ticket=${encodeURIComponent(ticket)}`;
  }
}
