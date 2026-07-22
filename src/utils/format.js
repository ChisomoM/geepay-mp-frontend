import { DEFAULT_CURRENCY, DEFAULT_LOCALE } from './locale';

export function formatCurrency(amount, currency = DEFAULT_CURRENCY) {
  const num = parseFloat(amount) || 0;
  return `${currency} ${num.toLocaleString(DEFAULT_LOCALE, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function sanitizeText(text) {
  if (typeof text !== 'string') return '';
  return text.replace(/[<>&"']/g, (c) => {
    const map = { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' };
    return map[c];
  });
}

export function getStoreTheme(store) {
  const primary = store?.brand_color ?? store?.primary_color ?? '#059669';
  return { primary };
}
