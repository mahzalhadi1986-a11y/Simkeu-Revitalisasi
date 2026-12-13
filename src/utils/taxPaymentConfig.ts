import { TaxPaymentSourceMode } from '../types';

export const TAX_PAYMENT_SOURCE_STORAGE_KEY = 'simkeu_sdn1medas_tax_payment_source_v2';
export const DEFAULT_TAX_PAYMENT_SOURCE: TaxPaymentSourceMode = 'BANK';

export function normalizeTaxPaymentSource(val: unknown): TaxPaymentSourceMode {
  if (val === 'TUNAI' || val === 'BANK' || val === 'AUTO_TUNAI') {
    return val;
  }
  return DEFAULT_TAX_PAYMENT_SOURCE;
}

export function getStoredTaxPaymentSource(): TaxPaymentSourceMode {
  try {
    if (typeof localStorage === 'undefined') return DEFAULT_TAX_PAYMENT_SOURCE;
    const raw = localStorage.getItem(TAX_PAYMENT_SOURCE_STORAGE_KEY);
    if (!raw) return DEFAULT_TAX_PAYMENT_SOURCE;
    return normalizeTaxPaymentSource(raw.replace(/"/g, '').trim());
  } catch {
    return DEFAULT_TAX_PAYMENT_SOURCE;
  }
}

export function saveStoredTaxPaymentSource(mode: TaxPaymentSourceMode): TaxPaymentSourceMode {
  const normalized = normalizeTaxPaymentSource(mode);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(TAX_PAYMENT_SOURCE_STORAGE_KEY, normalized);
    }
  } catch {
    // Ignore storage quota errors cleanly
  }
  return normalized;
}
