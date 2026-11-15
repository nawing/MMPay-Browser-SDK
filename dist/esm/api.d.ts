import { ICancelPaymentRequestParams, ICancelPaymentResponse, ICreatePaymentRequestParams, ICreatePaymentResponse, ICreateTokenRequestParams, ICreateTokenResponse, IPaymentShowRequestParams, IPaymentShowResponse, IPollingRequest, IPollingResponse, IStreamTicketResponse } from './types';
export declare class MMPayApiError extends Error {
    status: number;
    constructor(message: string, status: number);
}
export declare class MMPayAPI {
    private baseUrl;
    private environment;
    private publishableKey;
    private tokenKey;
    constructor(baseUrl: string, environment: 'sandbox' | 'production', publishableKey: string);
    setToken(token: string | null): void;
    getToken(): string | null;
    private call;
    createToken(payload: ICreateTokenRequestParams): Promise<ICreateTokenResponse>;
    showPayment(payload: IPaymentShowRequestParams): Promise<IPaymentShowResponse>;
    cancelPayment(payload: ICancelPaymentRequestParams): Promise<ICancelPaymentResponse>;
    createPayment(payload: ICreatePaymentRequestParams): Promise<ICreatePaymentResponse>;
    pollPayment(payload: IPollingRequest): Promise<IPollingResponse>;
    /**
     * A WebSocket handshake cannot carry the publishable key or session token,
     * so the authenticated API issues a short-lived, single-use ticket for it.
     */
    createStreamTicket(payload: IPollingRequest): Promise<IStreamTicketResponse>;
    getStreamUrl(ticket: string): string;
}
