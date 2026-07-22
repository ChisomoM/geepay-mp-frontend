import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { DEFAULT_CURRENCY, DEFAULT_LOCALE } from './locale';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: unknown, currency: string = DEFAULT_CURRENCY) {
  const num = parseFloat(amount as string) || 0;
  return `${currency} ${num.toLocaleString(DEFAULT_LOCALE, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function sanitizeText(text: unknown) {
  if (typeof text !== 'string') return '';
  return text.replace(/[<>&"']/g, (c) => {
    const map: Record<string, string> = { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' };
    return map[c];
  });
}

export function getStoreTheme(store: any) {
  const primary = store?.brand_color ?? store?.primary_color ?? '#059669';
  return { primary };
}
