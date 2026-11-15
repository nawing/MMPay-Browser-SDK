import {MMPayLanguage} from './types';

const LANGUAGE_STORAGE_KEY = 'mmpay_lang';

type Dictionary = Record<string, string>;

const en: Dictionary = {
  'loading.title': 'Connecting',
  'loading.subtitle': 'Setting up a secure connection...',
  'qr.scanHint': 'Scan with any MMQR banking app',
  'qr.poweredBy': 'Payment powered by MyanMyanPay',
  'qr.orderId': 'Order ID',
  'qr.refNo': 'MMQR Ref No',
  'qr.download': 'Download QR Code',
  'qr.waiting': 'Waiting for payment',
  'qr.reconnecting': 'Reconnecting...',
  'qr.loadFailed': 'The QR code could not be displayed.',
  'qr.retry': 'Try again',
  'cancel.title': 'Cancel Transaction?',
  'cancel.body': 'If you haven\'t paid yet, you can safely cancel this process.',
  'cancel.confirm': 'Stop Process',
  'cancel.back': 'Go Back',
  'status.SUCCESS': 'Success',
  'status.CANCELLED': 'Cancelled',
  'status.EXPIRED': 'Expired',
  'status.FAILED': 'Failed',
  'message.SUCCESS': 'Payment successful.',
  'message.CANCELLED': 'Payment cancelled.',
  'message.EXPIRED': 'Payment expired.',
  'message.FAILED': 'Payment failed.',
  'message.TIMEOUT': 'Time expired.',
  'message.ERROR': 'Something went wrong while starting the payment.',
  'message.ref': 'Ref: {ref}',
  'action.close': 'Close',
  'action.language': 'Language'
};

const mm: Dictionary = {
  'loading.title': 'ချိတ်ဆက်နေပါသည်',
  'loading.subtitle': 'လုံခြုံရေး စနစ်ဖြင့် ချိတ်ဆက်နေပါသည်...',
  'qr.poweredBy': 'MyanMyanPay ဖြင့် ပေးချေပါ',
  'qr.orderId': 'အော်ဒါနံပါတ်',
  'qr.refNo': 'ရည်ညွှန်းနံပါတ်',
  'qr.download': 'QR ဒေါင်းလုဒ်လုပ်မည်',
  'cancel.title': 'လုပ်ငန်းစဉ်ကို ပယ်ဖျက်မည်လား?',
  'cancel.body': 'ငွေမပေးချေရသေးပါက လုပ်ငန်းစဉ်ကို ဘေးကင်းစွာ ပယ်ဖျက်နိုင်ပါသည်။',
  'cancel.confirm': 'ရပ်တန့်မည်',
  'cancel.back': 'နောက်သို့',
  'status.SUCCESS': 'အောင်မြင်ပါသည်',
  'status.CANCELLED': 'ပယ်ဖျက်လိုက်ပါသည်',
  'status.EXPIRED': 'သက်တမ်းကုန်သွားပါပြီ',
  'status.FAILED': 'မအောင်မြင်ပါ',
  'message.SUCCESS': 'ငွေပေးချေမှု အောင်မြင်ပါပြီ။',
  'message.CANCELLED': 'ငွေပေးချေမှုကို ပယ်ဖျက်လိုက်ပါသည်။',
  'message.EXPIRED': 'ငွေပေးချေမှု သက်တမ်းကုန်သွားပါပြီ။',
  'message.FAILED': 'ငွေပေးချေမှု မအောင်မြင်ပါ။',
  'message.TIMEOUT': 'သတ်မှတ်ချိန်ကုန်သွားပါပြီ။',
  'message.ERROR': 'ငွေပေးချေမှု စတင်စဉ် အမှားအယွင်း ဖြစ်ပွားသည်။',
  'message.ref': 'ရည်ညွှန်းနံပါတ်: {ref}',
  'action.close': 'ပိတ်မည်',
  'action.language': 'ဘာသာစကား',

  // Added in 1.3.0 for the new screens. Everything above was already shipped.
  'qr.scanHint': 'MMQR လက်ခံသော မည်သည့်ဘဏ်အက်ပ်ဖြင့်မဆို စကင်ဖတ်ပါ',
  'qr.waiting': 'ငွေပေးချေမှုကို စောင့်ဆိုင်းနေပါသည်',
  'qr.reconnecting': 'ပြန်လည်ချိတ်ဆက်နေပါသည်...',
  'qr.loadFailed': 'QR ကုဒ်ကို ပြသ၍မရပါ။',
  'qr.retry': 'ထပ်မံကြိုးစားမည်'
};

const dictionaries: Record<MMPayLanguage, Dictionary> = {en, mm};

export function normalizeLanguage(value: unknown): MMPayLanguage | null {
  if (typeof value !== 'string') return null;
  const code = value.toLowerCase();
  if (code === 'mm' || code === 'my' || code.indexOf('my-') === 0) return 'mm';
  if (code === 'en' || code.indexOf('en-') === 0) return 'en';
  return null;
}

/**
 * A missing translation falls back to English so a screen can never render
 * blank text, whichever language is selected.
 */
export function translate(language: MMPayLanguage, key: string, params?: Record<string, string>): string {
  let text = dictionaries[language][key] || en[key] || key;
  if (params) {
    Object.keys(params).forEach(name => {
      text = text.split('{' + name + '}').join(params[name]);
    });
  }
  return text;
}

/**
 * The shopper's own choice wins, then the merchant's configured language, then
 * the browser language.
 */
export function resolveInitialLanguage(preferred?: string): MMPayLanguage {
  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  } catch (e) { }
  const browser = typeof navigator !== 'undefined' ? navigator.language : undefined;
  return normalizeLanguage(stored) || normalizeLanguage(preferred) || normalizeLanguage(browser) || 'en';
}

export function rememberLanguage(language: MMPayLanguage): void {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch (e) { }
}
