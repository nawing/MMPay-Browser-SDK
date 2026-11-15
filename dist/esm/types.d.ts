export type MMPayLanguage = 'en' | 'mm';
export type MMPayTransport = 'auto' | 'websocket' | 'polling';
export type MMPayTerminalStatus = 'SUCCESS' | 'FAILED' | 'EXPIRED' | 'CANCELLED';
export interface IDesignOptions {
    mode?: 'light' | 'dark' | 'light-translucent' | 'dark-translucent' | 'auto';
    color?: string;
}
export interface SDKOptions {
    baseUrl?: string;
    environment?: 'sandbox' | 'production';
    merchantName?: string;
    /**
     * Interval of the HTTP polling fallback, in milliseconds.
     */
    pollInterval?: number;
    /**
     * How payment status reaches the browser. `auto` (default) uses a WebSocket
     * and falls back to HTTP polling when a socket cannot be established.
     */
    transport?: MMPayTransport;
    /**
     * Seconds the shopper has to pay before the modal shows "Expired".
     * Default and maximum: 900 (15 minutes). Minimum: 60.
     */
    timeoutSeconds?: number;
    /**
     * Language the modal opens in. The shopper can still switch, and their
     * choice is remembered.
     */
    language?: MMPayLanguage | 'my';
    design?: IDesignOptions;
}
export interface ICreateTokenRequestParams {
    amount?: number;
    orderId: string;
    nonce: string;
}
export interface ICreateTokenResponse {
    token: string;
}
export interface ICreatePaymentRequestParams {
    amount: number;
    orderId: string;
    callbackUrl?: string;
    customMessage?: string;
    nonce: string;
}
export interface ICreatePaymentResponse {
    orderId: string;
    amount: number;
    status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED' | 'CANCELLED' | 'EXPIRED';
    currency: string;
    vendorQrRefId: string;
    qr: string;
    createdAt: string;
}
export interface IPaymentShowRequestParams {
    orderId: string;
    nonce: string;
}
export interface IPaymentShowResponse {
    orderId: string;
    amount: number;
    status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED' | 'CANCELLED' | 'EXPIRED';
    currency: string;
    vendorQrRefId: string;
    qr: string;
    createdAt: string;
}
export interface ICancelPaymentRequestParams {
    orderId: string;
    nonce: string;
}
export interface ICancelPaymentResponse {
    success: boolean;
}
export interface IPollingRequest {
    orderId: string;
    nonce: string;
}
export interface IPollingResponse {
    status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED' | 'CANCELLED' | 'EXPIRED';
    vendorQrRefId?: string;
    transactionRefId?: string;
    orderId?: string;
    amount?: number;
}
export interface IStreamTicketResponse {
    ticket: string;
    expiresIn: number;
}
export interface IModalEventResult {
    success?: boolean;
    created?: boolean;
    cancelled?: boolean;
    expired?: boolean;
    failed?: boolean;
    orderId?: string;
    amount?: number;
    vendorQrRefId?: string;
}
