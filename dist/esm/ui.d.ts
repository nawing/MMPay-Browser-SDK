import { IDesignOptions, MMPayLanguage, MMPayTerminalStatus } from './types';
export interface MMPayUIHandlers {
    /** The shopper pressed close while a payment is still pending. */
    onCloseRequest: () => void;
    /** The shopper confirmed they want to stop the pending payment. */
    onCancelConfirm: () => void;
    /** The shopper closed a finished (success, failed, expired, cancelled) screen. */
    onDismiss: () => void;
}
export interface MMPayPaymentView {
    merchantName: string;
    orderId: string;
    amount?: number;
    vendorQrRefId?: string;
    qr?: string;
}
export interface MMPayResultView {
    orderId: string;
    messageKey: string;
    ref?: string;
    detail?: string;
}
export declare class MMPayUI {
    private design;
    private language;
    private handlers;
    private mode;
    private host;
    private root;
    private card;
    private screen;
    private sheet;
    private closeButton;
    private frameBindings;
    private screenBindings;
    private sheetBindings;
    private payment;
    private paymentParts;
    private countdownText;
    private timerBadge;
    private waitingBadge;
    private waitingBinding;
    private qrCanvas;
    private previousBodyOverflow;
    private previousFocus;
    private readonly onKeyDown;
    constructor(design: IDesignOptions, preferredLanguage?: string);
    getLanguage(): MMPayLanguage;
    /**
     * The language is state of the UI, not of a screen, so it survives every
     * screen change and is applied to whatever is rendered next.
     */
    setLanguage(language: string, remember?: boolean): void;
    isOpen(): boolean;
    showLoading(view: MMPayPaymentView, handlers: MMPayUIHandlers): void;
    showQr(view: MMPayPaymentView, handlers: MMPayUIHandlers): void;
    showResult(status: MMPayTerminalStatus, view: MMPayResultView, handlers: MMPayUIHandlers): void;
    showCancelConfirmation(): void;
    hideCancelConfirmation(): void;
    setCancelBusy(busy: boolean): void;
    setCountdown(remainingSeconds: number): void;
    setConnectionState(state: 'live' | 'reconnecting'): void;
    close(): void;
    private mount;
    private renderPaymentScreen;
    private fillPayment;
    private setAmount;
    private showQrPlaceholder;
    private renderQr;
    private downloadQr;
    private handleClick;
    private requestClose;
    private handleKeyDown;
    private swapScreen;
    private removeSheet;
    private setCloseVisible;
    private focusFirst;
    private clear;
    /** Creates a text node holder that is re-translated whenever the language changes. */
    private text;
    private applyBinding;
    private applyLanguage;
    /** Web fonts must be declared in the page itself to be usable inside a shadow root. */
    private ensureFont;
}
