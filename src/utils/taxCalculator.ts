import { TaxSetting, TransactionTaxItem } from '../types';

export interface CalculatedTaxResult {
  taxItems: TransactionTaxItem[];
  totalPajak: number;
  totalPotongan: number;
  totalNetto: number;
}

export function calculateSingleTax(
  taxSetting: TaxSetting,
  bruto: number,
  customDpp?: number
): { dpp: number; nilaiPajak: number } {
  let dpp = bruto;

  if (customDpp !== undefined && customDpp > 0) {
    dpp = customDpp;
  } else {
    switch (taxSetting.dasarPengenaan) {
      case 'DPP_100_111':
        dpp = Math.round((100 / 111) * bruto);
        break;
      case 'DPP_100_112':
        dpp = Math.round((100 / 112) * bruto);
        break;
      case 'BRUTO':
      default:
        dpp = bruto;
        break;
    }
  }

  const nilaiPajak = Math.round(dpp * (taxSetting.tarifPersen / 100));

  return { dpp, nilaiPajak };
}

export function calculateTransactionTaxes(
  taxSettings: TaxSetting[],
  selectedTaxIds: string[],
  bruto: number,
  customDpps?: Record<string, number>
): CalculatedTaxResult {
  const taxItems: TransactionTaxItem[] = [];
  let totalPajak = 0;
  let totalPotongan = 0;

  selectedTaxIds.forEach((taxId) => {
    const setting = taxSettings.find((t) => t.id === taxId);
    if (!setting) return;

    const customDpp = customDpps ? customDpps[taxId] : undefined;
    const { dpp, nilaiPajak } = calculateSingleTax(setting, bruto, customDpp);

    taxItems.push({
      id: `tax_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      taxSettingId: setting.id,
      kodePajak: setting.kodePajak,
      namaPajak: setting.namaPajak,
      dasarPengenaanType: setting.dasarPengenaan,
      dasarPengenaanNilai: dpp,
      tarifPersen: setting.tarifPersen,
      nilaiPajak: nilaiPajak,
      sifatPajak: setting.sifatPajak,
      statusSetor: 'BELUM_SETOR',
    });

    totalPajak += nilaiPajak;
    if (setting.sifatPajak !== 'TIDAK_DIPOTONG') {
      totalPotongan += nilaiPajak;
    }
  });

  const totalNetto = Math.max(0, bruto - totalPotongan);

  return {
    taxItems,
    totalPajak,
    totalPotongan,
    totalNetto,
  };
}
