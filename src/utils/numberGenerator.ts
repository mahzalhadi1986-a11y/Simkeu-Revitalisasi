import {
  ActivityProject,
  MonthFormatStyle,
  NumberingConfig,
  NumberingMode,
  Transaction,
} from '../types';

const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export interface NumberingPresetOption {
  mode: NumberingMode;
  label: string;
  description: string;
  kwitansiTemplate: string;
  bastTemplate: string;
}

export const NUMBERING_MODE_PRESETS: NumberingPresetOption[] = [
  {
    mode: 'BY_MONTH',
    label: 'Berdasarkan Bulan',
    description: 'Menyertakan kode bulan transaksi (contoh: VIII atau 08) untuk pelacakan SPJ bulanan.',
    kwitansiTemplate: '{PREFIX}/{SEQ}/{UNIT}/{BULAN}/{TAHUN}',
    bastTemplate: '{PREFIX}/{SEQ}/{UNIT}/{BULAN}/{TAHUN}',
  },
  {
    mode: 'BY_ACTIVITY',
    label: 'Berdasarkan Kode Kegiatan',
    description: 'Menyertakan kode kegiatan/pekerjaan (contoh: RKB-01, TOILET-02) di nomor dokumen.',
    kwitansiTemplate: '{PREFIX}/{SEQ}/{KEGIATAN}/{UNIT}/{TAHUN}',
    bastTemplate: '{PREFIX}/{SEQ}/{KEGIATAN}/{UNIT}/{TAHUN}',
  },
  {
    mode: 'BY_MONTH_ACTIVITY',
    label: 'Kombinasi Kegiatan & Bulan',
    description: 'Menggabungkan kode kegiatan dan bulan sekaligus untuk pelacakan SPJ paling detail.',
    kwitansiTemplate: '{PREFIX}/{SEQ}/{KEGIATAN}/{BULAN}/{TAHUN}',
    bastTemplate: '{PREFIX}/{SEQ}/{KEGIATAN}/{BULAN}/{TAHUN}',
  },
  {
    mode: 'SEQUENTIAL',
    label: 'Urut Standar (Tahunan)',
    description: 'Format klasik berurutan per tahun anggaran tanpa kode bulan atau kegiatan.',
    kwitansiTemplate: '{PREFIX}/{SEQ}/{UNIT}/{TAHUN}',
    bastTemplate: '{PREFIX}/{SEQ}/{UNIT}/{TAHUN}',
  },
];

export const TEMPLATE_TOKENS: Array<{ token: string; label: string; example: string }> = [
  { token: '{PREFIX}', label: 'Prefix', example: 'KW / 027/BAST' },
  { token: '{SEQ}', label: 'No. Urut', example: '001' },
  { token: '{KEGIATAN}', label: 'Kode Kegiatan', example: 'RKB-01' },
  { token: '{BULAN}', label: 'Bulan (Sesuai Pilihan)', example: 'VIII / 08' },
  { token: '{BLN_ROMAWI}', label: 'Bulan Romawi', example: 'VIII' },
  { token: '{BLN}', label: 'Bulan Angka', example: '08' },
  { token: '{UNIT}', label: 'Kode Unit', example: 'REV-SDN1MEDAS' },
  { token: '{TAHUN}', label: 'Tahun', example: '2026' },
];

export function toRomanMonth(monthOneBased: number): string {
  if (monthOneBased >= 1 && monthOneBased <= 12) {
    return ROMAN_MONTHS[monthOneBased - 1];
  }
  return 'I';
}

export function extractDateParts(dateStr?: string, fallbackYear: string = '2026') {
  const clean = (dateStr || '').trim();
  const match = clean.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const year = match[1];
    const monthNum = parseInt(match[2], 10) || 1;
    const monthTwoDigits = String(monthNum).padStart(2, '0');
    const monthRoman = toRomanMonth(monthNum);
    return {
      year,
      yearMonth: `${year}-${monthTwoDigits}`,
      monthNum,
      monthTwoDigits,
      monthRoman,
    };
  }
  const now = new Date();
  const monthNum = now.getMonth() + 1;
  const year = fallbackYear || String(now.getFullYear());
  const monthTwoDigits = String(monthNum).padStart(2, '0');
  return {
    year,
    yearMonth: `${year}-${monthTwoDigits}`,
    monthNum,
    monthTwoDigits,
    monthRoman: toRomanMonth(monthNum),
  };
}

export function resolveActivityCode(
  kegiatanId: string | undefined,
  activities: ActivityProject[] = [],
  fallbackName?: string
): string {
  if (kegiatanId) {
    const found = activities.find((a) => a.id === kegiatanId);
    if (found?.kode?.trim()) {
      return found.kode.trim().toUpperCase().replace(/\s+/g, '-');
    }
  }
  if (fallbackName) {
    const clean = fallbackName
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 10);
    if (clean) return clean;
  }
  return 'UMUM';
}

export function formatDocFromTemplate(params: {
  template: string;
  prefix: string;
  seq: number;
  seqDigits?: number;
  tanggalTransaksi?: string;
  activityCode?: string;
  unitCode?: string;
  fallbackYear?: string;
  monthFormat?: MonthFormatStyle;
}): string {
  const {
    template,
    prefix,
    seq,
    seqDigits = 3,
    tanggalTransaksi,
    activityCode = 'UMUM',
    unitCode = 'REV-SDN1MEDAS',
    fallbackYear = '2026',
    monthFormat = 'ROMAN',
  } = params;

  const digits = Math.min(6, Math.max(2, seqDigits || 3));
  const paddedSeq = String(Math.max(1, seq)).padStart(digits, '0');
  const dateParts = extractDateParts(tanggalTransaksi, fallbackYear);
  const year = fallbackYear || dateParts.year;
  const dynamicMonth = monthFormat === 'NUMERIC' ? dateParts.monthTwoDigits : dateParts.monthRoman;

  const raw = (template || '{PREFIX}/{SEQ}/{UNIT}/{TAHUN}')
    .replace(/\{PREFIX\}/gi, (prefix || '').trim())
    .replace(/\{SEQ\}/gi, paddedSeq)
    .replace(/\{KEGIATAN\}/gi, (activityCode || 'UMUM').trim())
    .replace(/\{UNIT\}/gi, (unitCode || 'REV-SDN1MEDAS').trim())
    .replace(/\{BULAN\}/gi, dynamicMonth)
    .replace(/\{BLN_ROMAWI\}/gi, dateParts.monthRoman)
    .replace(/\{BLN\}/gi, dateParts.monthTwoDigits)
    .replace(/\{TAHUN\}/gi, year);

  return raw
    .replace(/\/{2,}/g, '/')
    .replace(/^\/+|\/+$/g, '');
}

export function getPresetTemplateForMode(
  docType: 'KWITANSI' | 'BAST',
  mode: NumberingMode
): string {
  const preset = NUMBERING_MODE_PRESETS.find((p) => p.mode === mode) || NUMBERING_MODE_PRESETS[0];
  return docType === 'KWITANSI' ? preset.kwitansiTemplate : preset.bastTemplate;
}

export function computeScopedSequence(params: {
  docType: 'KWITANSI' | 'BAST';
  config: NumberingConfig;
  transactions?: Transaction[];
  tanggalTransaksi?: string;
  kegiatanId?: string;
  excludeTrxId?: string;
}): number {
  const {
    docType,
    config,
    transactions = [],
    tanggalTransaksi,
    kegiatanId,
    excludeTrxId,
  } = params;

  const byMonth = Boolean(config.resetSeqPerBulan);
  const byActivity = Boolean(config.resetSeqPerKegiatan);

  if (!byMonth && !byActivity) {
    if (docType === 'BAST' && !config.syncBastWithKwitansi) {
      return Math.max(1, config.nextNumberBast ?? config.nextNumberKwitansi ?? 1);
    }
    return Math.max(1, config.nextNumberKwitansi ?? 1);
  }

  const targetYm = extractDateParts(tanggalTransaksi, config.tahun).yearMonth;
  const matching = transactions.filter((t) => {
    if (excludeTrxId && t.id === excludeTrxId) return false;
    if (byMonth) {
      const trxYm = extractDateParts(t.tanggalTransaksi, config.tahun).yearMonth;
      if (trxYm !== targetYm) return false;
    }
    if (byActivity && kegiatanId) {
      if (t.kegiatanId !== kegiatanId) return false;
    }
    return true;
  });

  // Return count + 1 or max extracted sequence + 1 within scope to prevent collisions
  let maxSeq = matching.length;
  matching.forEach((t) => {
    const rawNum = docType === 'BAST' ? (t.nomorBast || t.nomorKwitansi || '') : (t.nomorKwitansi || '');
    const seqMatch = rawNum.match(/\/(\d{2,5})(?:\/|$)/);
    if (seqMatch) {
      const parsed = parseInt(seqMatch[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxSeq && parsed < 9000) {
        maxSeq = parsed;
      }
    }
  });

  return Math.max(1, maxSeq + 1);
}

export function generateKwitansiNumber(
  config: NumberingConfig,
  options: {
    tanggalTransaksi?: string;
    kegiatanId?: string;
    activities?: ActivityProject[];
    transactions?: Transaction[];
    customSeq?: number;
    excludeTrxId?: string;
  } = {}
): string {
  const mode: NumberingMode = config.kwitansiMode || 'BY_MONTH';
  const template = config.kwitansiTemplate?.trim() || getPresetTemplateForMode('KWITANSI', mode);
  const seq =
    options.customSeq !== undefined
      ? options.customSeq
      : computeScopedSequence({
          docType: 'KWITANSI',
          config,
          transactions: options.transactions,
          tanggalTransaksi: options.tanggalTransaksi,
          kegiatanId: options.kegiatanId,
          excludeTrxId: options.excludeTrxId,
        });

  const activityCode = resolveActivityCode(options.kegiatanId, options.activities || []);

  return formatDocFromTemplate({
    template,
    prefix: config.prefixKwitansi || 'KW',
    seq,
    seqDigits: config.seqDigits || 3,
    tanggalTransaksi: options.tanggalTransaksi,
    activityCode,
    unitCode: config.kodeUnit || 'REV-SDN1MEDAS',
    fallbackYear: config.tahun || '2026',
    monthFormat: config.monthFormat || 'ROMAN',
  });
}

export function generateBastNumber(
  config: NumberingConfig,
  options: {
    tanggalTransaksi?: string;
    kegiatanId?: string;
    activities?: ActivityProject[];
    transactions?: Transaction[];
    customSeq?: number;
    excludeTrxId?: string;
    fallbackActivityName?: string;
  } = {}
): string {
  const mode: NumberingMode = config.bastMode || 'BY_MONTH_ACTIVITY';
  const template = config.bastTemplate?.trim() || getPresetTemplateForMode('BAST', mode);

  let seq: number;
  if (options.customSeq !== undefined) {
    seq = options.customSeq;
  } else if (config.syncBastWithKwitansi !== false) {
    seq = computeScopedSequence({
      docType: 'KWITANSI',
      config,
      transactions: options.transactions,
      tanggalTransaksi: options.tanggalTransaksi,
      kegiatanId: options.kegiatanId,
      excludeTrxId: options.excludeTrxId,
    });
  } else {
    seq = computeScopedSequence({
      docType: 'BAST',
      config,
      transactions: options.transactions,
      tanggalTransaksi: options.tanggalTransaksi,
      kegiatanId: options.kegiatanId,
      excludeTrxId: options.excludeTrxId,
    });
  }

  const activityCode = resolveActivityCode(
    options.kegiatanId,
    options.activities || [],
    options.fallbackActivityName
  );

  return formatDocFromTemplate({
    template,
    prefix: config.prefixBast || '027/BAST',
    seq,
    seqDigits: config.seqDigits || 3,
    tanggalTransaksi: options.tanggalTransaksi,
    activityCode,
    unitCode: config.kodeUnit || 'REV-SDN1MEDAS',
    fallbackYear: config.tahun || '2026',
    monthFormat: config.monthFormat || 'ROMAN',
  });
}

export function resolveTransactionBastNumber(
  trx: Transaction | null | undefined,
  config: NumberingConfig,
  activities: ActivityProject[] = [],
  transactions: Transaction[] = []
): string {
  if (!trx) {
    return generateBastNumber(config, { activities, customSeq: 1 });
  }
  if (trx.nomorBast && trx.nomorBast.trim()) {
    return trx.nomorBast.trim();
  }

  // Fallback: derive deterministic sequence from chronological position or Kwitansi number
  let derivedSeq = 1;
  const kwMatch = (trx.nomorKwitansi || '').match(/\/(\d{2,5})(?:\/|$)/);
  if (kwMatch) {
    const parsed = parseInt(kwMatch[1], 10);
    if (!Number.isNaN(parsed) && parsed > 0) {
      derivedSeq = parsed;
    }
  } else if (transactions.length > 0) {
    const sorted = [...transactions].sort((a, b) => a.tanggalTransaksi.localeCompare(b.tanggalTransaksi));
    const idx = sorted.findIndex((t) => t.id === trx.id);
    if (idx >= 0) derivedSeq = idx + 1;
  }

  return generateBastNumber(config, {
    tanggalTransaksi: trx.tanggalTransaksi,
    kegiatanId: trx.kegiatanId,
    activities,
    customSeq: derivedSeq,
    fallbackActivityName: trx.namaKegiatan,
  });
}

export function reapplyNumberingToAllTransactions(
  transactions: Transaction[],
  config: NumberingConfig,
  activities: ActivityProject[] = []
): {
  updatedTransactions: Transaction[];
  nextNumberKwitansi: number;
  nextNumberBast: number;
} {
  // Sort chronologically (oldest first) so sequence 001..N follows real dates
  const chronological = [...transactions].sort((a, b) => {
    const dateCmp = a.tanggalTransaksi.localeCompare(b.tanggalTransaksi);
    if (dateCmp !== 0) return dateCmp;
    return (a.createdAt || '').localeCompare(b.createdAt || '');
  });

  const byMonth = Boolean(config.resetSeqPerBulan);
  const byActivity = Boolean(config.resetSeqPerKegiatan);
  const scopeCounters: Record<string, number> = {};
  const bastScopeCounters: Record<string, number> = {};
  let globalCounter = 0;

  const updatedMap: Record<string, Transaction> = {};

  chronological.forEach((trx) => {
    globalCounter += 1;
    const ym = extractDateParts(trx.tanggalTransaksi, config.tahun).yearMonth;
    const actKey = trx.kegiatanId || 'umum';
    const scopeKey = `${byMonth ? ym : 'ALL'}__${byActivity ? actKey : 'ALL'}`;

    const kwSeq = byMonth || byActivity ? (scopeCounters[scopeKey] = (scopeCounters[scopeKey] || 0) + 1) : globalCounter;
    const bastSeq =
      config.syncBastWithKwitansi !== false
        ? kwSeq
        : byMonth || byActivity
          ? (bastScopeCounters[scopeKey] = (bastScopeCounters[scopeKey] || 0) + 1)
          : globalCounter;

    const newKw = generateKwitansiNumber(config, {
      tanggalTransaksi: trx.tanggalTransaksi,
      kegiatanId: trx.kegiatanId,
      activities,
      customSeq: kwSeq,
    });

    const newBast = generateBastNumber(config, {
      tanggalTransaksi: trx.tanggalTransaksi,
      kegiatanId: trx.kegiatanId,
      activities,
      customSeq: bastSeq,
      fallbackActivityName: trx.namaKegiatan,
    });

    updatedMap[trx.id] = {
      ...trx,
      nomorKwitansi: newKw,
      nomorBast: newBast,
      updatedAt: new Date().toISOString(),
    };
  });

  // Preserve original array ordering
  const updatedTransactions = transactions.map((t) => updatedMap[t.id] || t);
  return {
    updatedTransactions,
    nextNumberKwitansi: globalCounter + 1,
    nextNumberBast: globalCounter + 1,
  };
}

export function generateDocNumber(
  type: 'TRX' | 'KWITANSI' | 'BAST' | 'PAJAK' | 'LAPORAN',
  config: NumberingConfig,
  customSeq?: number,
  options?: {
    tanggalTransaksi?: string;
    kegiatanId?: string;
    activities?: ActivityProject[];
    transactions?: Transaction[];
  }
): string {
  if (type === 'KWITANSI') {
    return generateKwitansiNumber(config, {
      tanggalTransaksi: options?.tanggalTransaksi,
      kegiatanId: options?.kegiatanId,
      activities: options?.activities,
      transactions: options?.transactions,
      customSeq,
    });
  }
  if (type === 'BAST') {
    return generateBastNumber(config, {
      tanggalTransaksi: options?.tanggalTransaksi,
      kegiatanId: options?.kegiatanId,
      activities: options?.activities,
      transactions: options?.transactions,
      customSeq,
    });
  }

  let seq = 1;
  switch (type) {
    case 'TRX':
      seq = customSeq !== undefined ? customSeq : config.nextNumberTrx;
      break;
    case 'PAJAK':
      seq = customSeq !== undefined ? customSeq : config.nextNumberPajak;
      break;
    case 'LAPORAN':
      seq = customSeq !== undefined ? customSeq : 1;
      break;
  }

  const paddedSeq = String(seq).padStart(config.seqDigits || 3, '0');
  const unit = config.kodeUnit || 'REV-SDN1MEDAS';
  const year = config.tahun || '2026';

  return `${paddedSeq}/${unit}/${year}`;
}
