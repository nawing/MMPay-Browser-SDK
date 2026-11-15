import { MMPayAPI } from './api';
import { ICreatePaymentRequestParams, IModalEventResult, IPollingRequest, MMPayLanguage, SDKOptions } from './types';
import { MMPayUI, MMPayUIHandlers } from './ui';
export declare class MMPaySDK {
    private POLL_INTERVAL_MS;
    private TIMEOUT_SECONDS;
    private readonly CACHE_KEY;
    private environment;
    private transport;
    protected merchantName: string;
    private onCompleteCallback;
    private statusWatcher;
    private countdownIntervalId;
    private pendingApiResponse;
    private pendingPaymentPayload;
    private flowId;
    private settled;
    private cancelling;
    private creating;
    protected api: MMPayAPI;
    protected ui: MMPayUI;
    constructor(publishableKey: string, options?: SDKOptions);
    /**
     * Switches the modal language. Works at any time, including while a payment
     * is on screen, and is remembered for the shopper's next visit.
     */
    setLanguage(language: MMPayLanguage | 'my'): void;
    getLanguage(): MMPayLanguage;
    showPaymentModal(params: ICreatePaymentRequestParams, onComplete: (result: IModalEventResult) => void): Promise<void>;
    /**
     * Spam guard: while the shopper has an order that is not paid, cancelled or
     * expired, a new one is not created. The unfinished order is shown again
     * instead. The server is asked first, so an order that finished in the
     * meantime does not block a new one.
     */
    private _showUnfinishedOrder;
    pay(orderId: string, onComplete: (result: IModalEventResult) => void): Promise<void>;
    /**
     * Starts a fresh flow. Anything still running from an earlier call is
     * stopped, and its late responses are ignored through `flowId`.
     */
    private _beginFlow;
    /** Keeps the loading state up briefly so a fast response does not flicker. */
    private _holdLoading;
    private _showQr;
    private _failFlow;
    /**
     * Single exit for every finished payment, whichever source reported it
     * first (socket, polling or the countdown), so the result screen and the
     * merchant callback fire exactly once.
     */
    private _finish;
    protected _getUiHandlers(): MMPayUIHandlers;
    private _cancelPendingPayment;
    protected _triggerEvent(eventData: IModalEventResult): void;
    private _stopTimers;
    protected _cleanup(): void;
    protected _clearCache(): void;
    private _readCache;
    private _writeCache;
    private _checkAndAutoResume;
    private _resumePaymentState;
    protected _startStatusWatch(payload: IPollingRequest): void;
    protected _startCountdown(orderId: string, expireAt: number): void;
}
