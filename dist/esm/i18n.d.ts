import { MMPayLanguage } from './types';
export declare function normalizeLanguage(value: unknown): MMPayLanguage | null;
/**
 * A missing translation falls back to English so a screen can never render
 * blank text, whichever language is selected.
 */
export declare function translate(language: MMPayLanguage, key: string, params?: Record<string, string>): string;
/**
 * The shopper's own choice wins, then the merchant's configured language, then
 * the browser language.
 */
export declare function resolveInitialLanguage(preferred?: string): MMPayLanguage;
export declare function rememberLanguage(language: MMPayLanguage): void;
