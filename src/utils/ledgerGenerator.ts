import { Transaction, KasMovement, LedgerEntry, TaxPaymentSourceMode } from '../types';
import { formatRupiah, formatDateShort } from './formatters';
import { getStoredTaxPaymentSource } from './taxPaymentConfig';

export interface KasReconciliationSummary {
  totalPenerimaan: number;
  totalPengeluaran: number;
  saldoBku: number;
  saldoBank: number;
  saldoTunai: number;
  isBalance: boolean;
  selisih: number;
}

export interface BkuValidationIssue {
  id: string;
  type: 'NEGATIVE_CASH' | 'NEGATIVE_BANK' | 'NEGATIVE_BKU' | 'RECONCILIATION_MISMATCH' | 'CHRONOLOGY_DEFICIT';
  severity: 'ERROR' | 'WARNING';
  title: string;
  message: string;
  nominal?: number;
  tanggal?: string;
  referensi?: string;
  suggestion: string;
}

export interface BkuValidationResult {
  isValid: boolean;
  hasNegativeCash: boolean;
  hasNegativeBank: boolean;
  hasNegativeBku: boolean;
  hasMismatch: boolean;
  saldoTunai: number;
  saldoBank: number;
  saldoBku: number;
  selisih: number;
  totalPenerimaan: number;
  totalPengeluaran: number;
  isBalance: boolean;
  issues: BkuValidationIssue[];
  negativeCashAtDate?: string;
  negativeBankAtDate?: string;
  negativeBkuAtDate?: string;
  negativeCashAmount?: number;
  negativeBankAmount?: number;
  negativeBkuAmount?: number;
}

/**
 * Menghasilkan Buku Kas Umum (BKU) komprehensif
 * Menggabungkan seluruh penerimaan dana, mutasi, belanja riil, dan penyetoran pajak
 */
interface RawBkuItem extends Omit<LedgerEntry, 'saldo'> {
  _deltaBank: number;
  _deltaTunai: number;
  _sortPriority?: number;
  _groupKey?: string;
  _subOrder?: number;
  _taxItemKey?: string;
  _taxSetorModeOverride?: 'AUTO' | 'TUNAI' | 'BANK';
}

function buildTaxSetorKey(trxId: string, taxId: string, taxIdx: number): string {
  return `${trxId}::${taxId}::${taxIdx}`;
}

function resolveTaxSetorAccount(
  overrideMode: 'AUTO' | 'TUNAI' | 'BANK' | undefined,
  globalMode: TaxPaymentSourceMode,
  availableTunai: number,
  taxAmount: number
): 'BANK' | 'TUNAI' {
  if (overrideMode === 'TUNAI') return 'TUNAI';
  if (overrideMode === 'BANK') return 'BANK';
  if (globalMode === 'TUNAI') return 'TUNAI';
  if (globalMode === 'BANK') return 'BANK';
  // AUTO_TUNAI: Gunakan Kas Tunai Bendahara yang tersedia jika mencukupi, jika belum mencukupi gunakan Kas Bank
  return availableTunai >= taxAmount ? 'TUNAI' : 'BANK';
}

function computeBkuEntriesAndTaxAccountMap(
  transactions: Transaction[],
  movements: KasMovement[],
  taxPaymentSource?: TaxPaymentSourceMode
): { entries: LedgerEntry[]; taxAccountMap: Record<string, 'BANK' | 'TUNAI'> } {
  const effectiveTaxMode: TaxPaymentSourceMode = taxPaymentSource ?? getStoredTaxPaymentSource();
  const rawList: RawBkuItem[] = [];

  // 1. Mutasi Kas / Penerimaan Dana / Tarik Tunai / Setor Tunai / Bunga / Biaya Bank
  movements.forEach((m) => {
    if (m.tipe === 'PENERIMAAN_DANA' || m.tipe === 'BUNGA_BANK' || m.tipe === 'LAINNYA') {
      const isBank = m.keAkun === 'BANK';
      rawList.push({
        id: `mov-${m.id}`,
        tanggal: m.tanggal,
        nomorBukti: m.nomorBukti,
        uraian: m.uraian,
        kategori: 'PENERIMAAN',
        akunKas: isBank ? 'BANK' : 'TUNAI',
        penerimaan: m.nominal,
        pengeluaran: 0,
        referensiId: m.id,
        _deltaBank: isBank ? m.nominal : 0,
        _deltaTunai: !isBank ? m.nominal : 0,
        _sortPriority: 1,
        _groupKey: `1-${m.nomorBukti}-${m.id}`,
        _subOrder: 0,
      });
    } else if (m.tipe === 'TARIK_TUNAI') {
      // Penarikan tunai dari bank dicatat 2 baris kronologis berurutan (sesuai format BKU resmi):
      // Baris 1: Pengeluaran dari rekening bank
      // Baris 2: Penerimaan kas tunai dari penarikan rekening bank
      const groupKey = `2-${m.nomorBukti}-${m.id}`;
      rawList.push({
        id: `mov-${m.id}-out`,
        tanggal: m.tanggal,
        nomorBukti: m.nomorBukti,
        uraian: m.uraian
          ? `Penarikan tunai dari rekening bank (${m.uraian})`
          : 'Penarikan tunai dari rekening bank',
        kategori: 'TARIK_TUNAI',
        akunKas: 'BANK',
        penerimaan: 0,
        pengeluaran: m.nominal,
        referensiId: m.id,
        _deltaBank: -m.nominal,
        _deltaTunai: 0,
        _sortPriority: 2,
        _groupKey: groupKey,
        _subOrder: 1,
      });
      rawList.push({
        id: `mov-${m.id}-in`,
        tanggal: m.tanggal,
        nomorBukti: m.nomorBukti,
        uraian: m.uraian
          ? `Penerimaan kas tunai dari penarikan rekening bank (${m.uraian})`
          : 'Penerimaan kas tunai dari penarikan rekening bank',
        kategori: 'TARIK_TUNAI',
        akunKas: 'TUNAI',
        penerimaan: m.nominal,
        pengeluaran: 0,
        referensiId: m.id,
        _deltaBank: 0,
        _deltaTunai: m.nominal,
        _sortPriority: 2,
        _groupKey: groupKey,
        _subOrder: 2,
      });
    } else if (m.tipe === 'SETOR_TUNAI') {
      // Penyetoran kas tunai ke rekening bank dicatat 2 baris berurutan:
      // Baris 1: Pengeluaran dari kas tunai
      // Baris 2: Penerimaan ke rekening bank
      const groupKey = `3-${m.nomorBukti}-${m.id}`;
      rawList.push({
        id: `mov-${m.id}-out`,
        tanggal: m.tanggal,
        nomorBukti: m.nomorBukti,
        uraian: m.uraian
          ? `Penyetoran kas tunai ke rekening bank (${m.uraian})`
          : 'Penyetoran kas tunai ke rekening bank',
        kategori: 'SETOR_TUNAI',
        akunKas: 'TUNAI',
        penerimaan: 0,
        pengeluaran: m.nominal,
        referensiId: m.id,
        _deltaBank: 0,
        _deltaTunai: -m.nominal,
        _sortPriority: 3,
        _groupKey: groupKey,
        _subOrder: 1,
      });
      rawList.push({
        id: `mov-${m.id}-in`,
        tanggal: m.tanggal,
        nomorBukti: m.nomorBukti,
        uraian: m.uraian
          ? `Penerimaan setoran kas tunai ke rekening bank (${m.uraian})`
          : 'Penerimaan setoran kas tunai ke rekening bank',
        kategori: 'SETOR_TUNAI',
        akunKas: 'BANK',
        penerimaan: m.nominal,
        pengeluaran: 0,
        referensiId: m.id,
        _deltaBank: m.nominal,
        _deltaTunai: 0,
        _sortPriority: 3,
        _groupKey: groupKey,
        _subOrder: 2,
      });
    } else if (m.tipe === 'BIAYA_ADMIN_BANK') {
      rawList.push({
        id: `mov-${m.id}`,
        tanggal: m.tanggal,
        nomorBukti: m.nomorBukti,
        uraian: m.uraian,
        kategori: 'BIAYA_BANK',
        akunKas: 'BANK',
        penerimaan: 0,
        pengeluaran: m.nominal,
        referensiId: m.id,
        _deltaBank: -m.nominal,
        _deltaTunai: 0,
        _sortPriority: 6,
        _groupKey: `6-${m.nomorBukti}-${m.id}`,
        _subOrder: 0,
      });
    }
  });

  // 2. Transaksi Belanja (Bruto sebagai Pengeluaran + Potongan/Pungutan Pajak sebagai Penerimaan)
  transactions.forEach((t) => {
    const isBank = t.metodePembayaran === 'TRANSFER';
    const uraianBelanja = t.uraianBelanja || 'Belanja Revitalisasi';
    const namaVendor = t.namaVendor || '';
    const trxGroupKey = `4-${t.nomorBukti || t.nomorKwitansi || t.id}-${t.id}`;
    const buktiBelanja = (t.nomorBukti || t.nomorKwitansi || '-').trim();
    const vendorSuffix =
      namaVendor && !uraianBelanja.toLowerCase().includes(namaVendor.toLowerCase())
        ? ` (${namaVendor})`
        : '';

    const pajakList = Array.isArray(t.pajakList) ? t.pajakList : [];
    const totalBruto = Number(t.totalBruto) || 0;
    const totalNetto = Number(t.totalNetto) || 0;

    // Catat seluruh pajak yang dipotong/dipungut (non-exempt) sebagai Penerimaan Pajak otomatis di BKU
    const withheldFromVendor = Math.max(0, totalBruto - totalNetto);
    const nonExemptTaxes = pajakList.filter(
      (p) => p.sifatPajak !== 'TIDAK_DIPOTONG' && Number(p.nilaiPajak) > 0
    );

    const taxesToEmit = nonExemptTaxes;
    const sumEmitted = taxesToEmit.reduce((s, p) => s + (Number(p.nilaiPajak) || 0), 0);
    // Pastikan selisih kas = 0 (Pengeluaran Bruto - Penerimaan Pajak === Total Netto yang dibayarkan ke penyedia)
    const expenseBrutoForBku =
      sumEmitted === withheldFromVendor ? totalBruto : totalNetto + sumEmitted;

    rawList.push({
      id: `trx-${t.id}`,
      tanggal: t.tanggalTransaksi || '2026-01-01',
      nomorBukti: buktiBelanja,
      nomorTransaksi: t.nomorTransaksi,
      uraian: `${uraianBelanja}${vendorSuffix}`,
      kategori: 'BELANJA',
      akunKas: isBank ? 'BANK' : 'TUNAI',
      penerimaan: 0,
      pengeluaran: expenseBrutoForBku,
      referensiId: t.id,
      vendorName: t.namaVendor,
      _deltaBank: isBank ? -expenseBrutoForBku : 0,
      _deltaTunai: !isBank ? -expenseBrutoForBku : 0,
      _sortPriority: 4,
      _groupKey: trxGroupKey,
      _subOrder: 0,
    });

    // Baris Penerimaan Pajak (Potongan / Pungutan) otomatis mengikuti tepat di bawah transaksi belanjanya
    taxesToEmit.forEach((p, taxIdx) => {
      const isPungutan =
        p.sifatPajak === 'PUNGUTAN' ||
        /ppn|pph\s*(ps\.?|pasal)?\s*22/i.test(`${p.kodePajak} ${p.namaPajak}`);
      const verb = isPungutan ? 'Pungutan' : 'Potongan';
      const normalizedTaxName = formatReadableTaxLabel(
        normalizeJenisPajakBukuPajak(p.kodePajak, p.namaPajak),
        p.namaPajak
      );
      const nilaiPajak = Number(p.nilaiPajak) || 0;
      rawList.push({
        id: `tax-potong-${t.id}-${p.id}-${taxIdx}`,
        tanggal: t.tanggalTransaksi || '2026-01-01',
        nomorBukti: buktiBelanja,
        nomorTransaksi: t.nomorTransaksi,
        uraian: `${verb} ${normalizedTaxName} (${Number(p.tarifPersen) || 0}%) atas ${uraianBelanja}${vendorSuffix}`,
        kategori: 'POTONGAN_PAJAK',
        akunKas: isBank ? 'BANK' : 'TUNAI',
        penerimaan: nilaiPajak,
        pengeluaran: 0,
        referensiId: t.id,
        vendorName: namaVendor,
        isTax: true,
        _deltaBank: isBank ? nilaiPajak : 0,
        _deltaTunai: !isBank ? nilaiPajak : 0,
        _sortPriority: 4,
        _groupKey: trxGroupKey,
        _subOrder: 1 + taxIdx,
      });
    });

    // Baris Pengeluaran Setor Pajak otomatis (saat pajak berstatus SUDAH_SETOR ke Kas Negara/Daerah)
    pajakList.forEach((p, taxIdx) => {
      const nilaiPajak = Number(p.nilaiPajak) || 0;
      if (p.sifatPajak !== 'TIDAK_DIPOTONG' && p.statusSetor === 'SUDAH_SETOR' && nilaiPajak > 0) {
        const normalizedTaxName = formatReadableTaxLabel(
          normalizeJenisPajakBukuPajak(p.kodePajak || '', p.namaPajak || ''),
          p.namaPajak || ''
        );
        const ntpnClean = (p.nomorBuktiSetor || '').trim();
        const setorBukti =
          (p.nomorBuktiTransaksiSetor || '').trim() ||
          ntpnClean ||
          (buktiBelanja !== '-' ? `BPN-${buktiBelanja}` : 'BPN-PAJAK');
        const ntpnSuffix = ntpnClean ? ` (NTPN/NTPD: ${ntpnClean})` : '';
        rawList.push({
          id: `tax-setor-${t.id}-${p.id}-${taxIdx}`,
          tanggal: p.tanggalSetor || t.tanggalTransaksi || '2026-01-01',
          nomorBukti: setorBukti,
          nomorTransaksi: t.nomorTransaksi,
          uraian: `Setor ${normalizedTaxName} atas ${uraianBelanja}${vendorSuffix}${ntpnSuffix}`,
          kategori: 'SETOR_PAJAK',
          akunKas: 'TUNAI',
          penerimaan: 0,
          pengeluaran: nilaiPajak,
          referensiId: t.id,
          vendorName: namaVendor,
          isTax: true,
          _deltaBank: 0,
          _deltaTunai: 0,
          _sortPriority: 5,
          _groupKey: `5-${setorBukti}-${t.id}-${p.id}`,
          _subOrder: taxIdx,
          _taxItemKey: buildTaxSetorKey(t.id, p.id, taxIdx),
          _taxSetorModeOverride: p.metodeSetor || 'AUTO',
        });
      }
    });
  });

  // Sort chronological keeping double-entry groups together
  rawList.sort((a, b) => {
    if (a.tanggal !== b.tanggal) {
      return a.tanggal.localeCompare(b.tanggal);
    }
    const prioA = a._sortPriority ?? 4;
    const prioB = b._sortPriority ?? 4;
    if (prioA !== prioB) {
      return prioA - prioB;
    }
    const groupA = a._groupKey || a.id;
    const groupB = b._groupKey || b.id;
    if (groupA !== groupB) {
      return groupA.localeCompare(groupB);
    }
    const subA = a._subOrder ?? 0;
    const subB = b._subOrder ?? 0;
    if (subA !== subB) {
      return subA - subB;
    }
    return a.id.localeCompare(b.id);
  });

  // Compute running balance for BKU, Bank, and Tunai while resolving SETOR_PAJAK kas source
  let runningBku = 0;
  let runningBank = 0;
  let runningTunai = 0;
  const taxAccountMap: Record<string, 'BANK' | 'TUNAI'> = {};

  const entries: LedgerEntry[] = rawList.map((item) => {
    let deltaBank = item._deltaBank || 0;
    let deltaTunai = item._deltaTunai || 0;
    let resolvedAkunKas = item.akunKas;

    if (item.kategori === 'SETOR_PAJAK' && item._taxItemKey) {
      const resolvedAccount = resolveTaxSetorAccount(
        item._taxSetorModeOverride,
        effectiveTaxMode,
        runningTunai,
        item.pengeluaran
      );
      resolvedAkunKas = resolvedAccount;
      deltaBank = resolvedAccount === 'BANK' ? -item.pengeluaran : 0;
      deltaTunai = resolvedAccount === 'TUNAI' ? -item.pengeluaran : 0;
      taxAccountMap[item._taxItemKey] = resolvedAccount;
    }

    runningBku = runningBku + item.penerimaan - item.pengeluaran;
    runningBank = runningBank + deltaBank;
    runningTunai = runningTunai + deltaTunai;

    let hasNegativeBalance = false;
    let deficitAccount: 'BANK' | 'TUNAI' | 'BKU' | 'NONE' = 'NONE';
    let validationAlert = '';

    if (runningTunai < 0) {
      hasNegativeBalance = true;
      deficitAccount = 'TUNAI';
      validationAlert = `Saldo Kas Tunai Defisit (${formatRupiah(runningTunai)}). Penarikan tunai dari bank belum memadai pada tanggal ini.`;
    } else if (runningBank < 0) {
      hasNegativeBalance = true;
      deficitAccount = 'BANK';
      validationAlert = `Saldo Rekening Bank Defisit (${formatRupiah(runningBank)}). Penerimaan dana perbankan belum memadai pada tanggal ini.`;
    } else if (runningBku < 0) {
      hasNegativeBalance = true;
      deficitAccount = 'BKU';
      validationAlert = `Saldo Kumulatif BKU Defisit (${formatRupiah(runningBku)}). Pengeluaran melebihi total kas masuk.`;
    }

    const {
      _deltaBank,
      _deltaTunai,
      _groupKey,
      _subOrder,
      _taxItemKey,
      _taxSetorModeOverride,
      ...rest
    } = item;

    return {
      ...rest,
      akunKas: resolvedAkunKas,
      saldo: runningBku,
      saldoTampilan: runningBku,
      saldoBankKumulatif: runningBank,
      saldoTunaiKumulatif: runningTunai,
      hasNegativeBalance,
      deficitAccount,
      validationAlert,
    };
  });

  return { entries, taxAccountMap };
}

export function getTaxSetorAccountMap(
  transactions: Transaction[],
  movements: KasMovement[],
  taxPaymentSource?: TaxPaymentSourceMode
): Record<string, 'BANK' | 'TUNAI'> {
  return computeBkuEntriesAndTaxAccountMap(transactions, movements, taxPaymentSource).taxAccountMap;
}

export function generateBkuEntries(
  transactions: Transaction[],
  movements: KasMovement[],
  taxPaymentSource?: TaxPaymentSourceMode
): LedgerEntry[] {
  return computeBkuEntriesAndTaxAccountMap(transactions, movements, taxPaymentSource).entries;
}

/**
 * Menghasilkan Buku Pembantu Bank
 * Mencatat seluruh mutasi yang melalui rekening perbankan sekolah, termasuk:
 * - Penerimaan Dana Bantuan, Jasa Giro/Bunga Bank, & Setoran Tunai
 * - Penerimaan BKU atas Potongan / Pungutan Pajak pada transaksi Transfer Bank
 * - Penarikan Tunai, Biaya Admin Bank, Belanja Transfer (Bruto), & Setor Pajak via Bank
 * Net efek belanja transfer (-Bruto + Potongan Pajak = -Netto) menjaga saldo bank riil dan selisih rekonsiliasi = 0.
 */
export function generateBankEntries(
  transactions: Transaction[],
  movements: KasMovement[],
  taxPaymentSource?: TaxPaymentSourceMode
): LedgerEntry[] {
  const { entries } = computeBkuEntriesAndTaxAccountMap(transactions, movements, taxPaymentSource);
  let currentSaldo = 0;

  return entries
    .filter((entry) => entry.akunKas === 'BANK')
    .map((entry) => {
      currentSaldo = currentSaldo + entry.penerimaan - entry.pengeluaran;
      return {
        ...entry,
        saldo: currentSaldo,
        saldoTampilan: currentSaldo,
      };
    });
}

/**
 * Menghasilkan Buku Kas Tunai (Buku Pembantu Kas Tunai)
 * Mencatat seluruh mutasi uang fisik di brankas bendahara termasuk:
 * - Penerimaan Penarikan Tunai dari Bank & Penerimaan Tunai lainnya
 * - Belanja Tunai, Potongan Pajak atas transaksi Tunai, & Penyetoran Pajak dari Kas Tunai Bendahara
 */
export function generateCashEntries(
  transactions: Transaction[],
  movements: KasMovement[],
  taxPaymentSource?: TaxPaymentSourceMode
): LedgerEntry[] {
  const { entries } = computeBkuEntriesAndTaxAccountMap(transactions, movements, taxPaymentSource);
  let currentSaldo = 0;

  return entries
    .filter((entry) => entry.akunKas === 'TUNAI')
    .map((entry) => {
      currentSaldo = currentSaldo + entry.penerimaan - entry.pengeluaran;
      return {
        ...entry,
        saldo: currentSaldo,
        saldoTampilan: currentSaldo,
      };
    });
}

/**
 * Ringkasan Rekonsiliasi Kas (Berita Acara Keadaan Kas)
 */
export function getKasReconciliationSummary(
  transactions: Transaction[],
  movements: KasMovement[],
  taxPaymentSource?: TaxPaymentSourceMode
): KasReconciliationSummary {
  const bku = generateBkuEntries(transactions, movements, taxPaymentSource);
  const bank = generateBankEntries(transactions, movements, taxPaymentSource);
  const cash = generateCashEntries(transactions, movements, taxPaymentSource);

  const totalPenerimaan = bku.reduce((sum, item) => sum + item.penerimaan, 0);
  const totalPengeluaran = bku.reduce((sum, item) => sum + item.pengeluaran, 0);
  const saldoBku = bku.length > 0 ? bku[bku.length - 1].saldo : 0;
  const saldoBank = bank.length > 0 ? bank[bank.length - 1].saldo : 0;
  const saldoTunai = cash.length > 0 ? cash[cash.length - 1].saldo : 0;

  const totalKomponen = saldoBank + saldoTunai;
  const selisih = Math.abs(saldoBku - totalKomponen);
  const isBalance = selisih === 0;

  return {
    totalPenerimaan,
    totalPengeluaran,
    saldoBku,
    saldoBank,
    saldoTunai,
    isBalance,
    selisih,
  };
}

/**
 * Validasi Otomatis Buku Kas Umum (BKU)
 * Memeriksa:
 * 1. Saldo Kas Tunai Negatif (pada akhir periode maupun pada titik tanggal transaksi tertentu)
 * 2. Saldo Rekening Bank Negatif (overdrawn / defisit)
 * 3. Saldo BKU Negatif (pengeluaran > kas masuk)
 * 4. Ketidaksesuaian perhitungan kumulatif (Penerimaan - Pengeluaran !== Saldo Akhir)
 * 5. Ketidaksesuaian rekonsiliasi (Saldo BKU !== Saldo Bank + Saldo Tunai)
 */
export interface BkuValidationResult {
  isValid: boolean;
  hasNegativeCash: boolean;
  hasNegativeBank: boolean;
  hasNegativeBku: boolean;
  hasMismatch: boolean;
  saldoTunai: number;
  saldoBank: number;
  saldoBku: number;
  selisih: number;
  totalPenerimaan: number;
  totalPengeluaran: number;
  isBalance: boolean;
  issues: BkuValidationIssue[];
  negativeCashAtDate?: string;
  negativeBankAtDate?: string;
  negativeBkuAtDate?: string;
  negativeCashAmount?: number;
  negativeBankAmount?: number;
  negativeBkuAmount?: number;
  negativeCashCount: number;
  negativeBankCount: number;
  monthSummary?: {
    month: string;
    saldoAwal: number;
    penerimaan: number;
    pengeluaran: number;
    saldoAkhir: number;
    isMonthValid: boolean;
  };
}

/**
 * Validasi Otomatis Buku Kas Umum (BKU)
 * Memeriksa:
 * 1. Saldo Kas Tunai Negatif (pada akhir periode maupun pada titik tanggal transaksi tertentu)
 * 2. Saldo Rekening Bank Negatif (overdrawn / defisit)
 * 3. Saldo BKU Negatif (pengeluaran > kas masuk)
 * 4. Ketidaksesuaian perhitungan kumulatif (Penerimaan - Pengeluaran !== Saldo Akhir)
 * 5. Ketidaksesuaian rekonsiliasi (Saldo BKU !== Saldo Bank + Saldo Tunai)
 * 6. Validasi konsistensi periode bulan terpilih
 */
export function validateBkuLedger(
  transactions: Transaction[],
  movements: KasMovement[],
  selectedMonth?: string,
  tahunAnggaran?: string | number,
  taxPaymentSource?: TaxPaymentSourceMode
): BkuValidationResult {
  const bku = generateBkuEntries(transactions, movements, taxPaymentSource);
  const bank = generateBankEntries(transactions, movements, taxPaymentSource);
  const cash = generateCashEntries(transactions, movements, taxPaymentSource);

  const totalPenerimaan = bku.reduce((sum, item) => sum + item.penerimaan, 0);
  const totalPengeluaran = bku.reduce((sum, item) => sum + item.pengeluaran, 0);
  const saldoBku = bku.length > 0 ? bku[bku.length - 1].saldo : 0;
  const saldoBank = bank.length > 0 ? bank[bank.length - 1].saldo : 0;
  const saldoTunai = cash.length > 0 ? cash[cash.length - 1].saldo : 0;

  const totalKomponen = saldoBank + saldoTunai;
  const selisih = Math.abs(saldoBku - totalKomponen);
  const isBalance = selisih === 0;

  const issues: BkuValidationIssue[] = [];

  // Count negative episodes across transactions
  const negativeCashEntries = cash.filter((e) => e.saldo < 0);
  const negativeBankEntries = bank.filter((e) => e.saldo < 0);
  const negativeBkuEntries = bku.filter((e) => e.saldo < 0);

  // 1. Validasi Saldo Kas Tunai Negatif
  const firstNegativeCash = negativeCashEntries[0];
  const hasNegativeCash = saldoTunai < 0 || negativeCashEntries.length > 0;
  if (hasNegativeCash) {
    const minCashSaldo = Math.min(saldoTunai, ...cash.map((c) => c.saldo));
    const badDate = firstNegativeCash?.tanggal || 'akhir periode';
    issues.push({
      id: 'ERR_CASH_NEGATIVE',
      type: 'NEGATIVE_CASH',
      severity: 'ERROR',
      title: 'Saldo Kas Tunai Defisit (Negatif)',
      message: `Kas Tunai bendahara mengalami defisit sebesar ${formatRupiah(Math.abs(minCashSaldo))} (tercatat minus pertama kali pada ${badDate !== 'akhir periode' ? formatDateShort(badDate) : 'akhir pembukuan'}). Saldo kas fisik tidak boleh bernilai negatif dalam laporan SPJ.`,
      nominal: Math.abs(minCashSaldo),
      tanggal: firstNegativeCash?.tanggal,
      referensi: firstNegativeCash?.nomorBukti,
      suggestion: 'Catat mutasi penarikan uang tunai dari rekening bank (Tarik Tunai) dengan tanggal mendahului atau sama dengan transaksi belanja tunai.',
    });
  }

  // 2. Validasi Saldo Bank Negatif
  const firstNegativeBank = negativeBankEntries[0];
  const hasNegativeBank = saldoBank < 0 || negativeBankEntries.length > 0;
  if (hasNegativeBank) {
    const minBankSaldo = Math.min(saldoBank, ...bank.map((b) => b.saldo));
    const badDate = firstNegativeBank?.tanggal || 'akhir periode';
    issues.push({
      id: 'ERR_BANK_NEGATIVE',
      type: 'NEGATIVE_BANK',
      severity: 'ERROR',
      title: 'Saldo Rekening Bank Defisit (Negatif)',
      message: `Rekening Bank sekolah mengalami saldo negatif sebesar ${formatRupiah(Math.abs(minBankSaldo))} (tercatat minus pada ${badDate !== 'akhir periode' ? formatDateShort(badDate) : 'akhir pembukuan'}). Rekening bank penampung bantuan pemerintah tidak dapat bersaldo negatif.`,
      nominal: Math.abs(minBankSaldo),
      tanggal: firstNegativeBank?.tanggal,
      referensi: firstNegativeBank?.nomorBukti,
      suggestion: 'Pastikan pencairan dana bantuan (Tahap I 70% atau Tahap II 30%) telah dicatat lengkap sesuai buku tabungan/rekening koran bank.',
    });
  }

  // 3. Validasi Saldo BKU Negatif
  const firstNegativeBku = negativeBkuEntries[0];
  const hasNegativeBku = saldoBku < 0 || negativeBkuEntries.length > 0;
  if (hasNegativeBku) {
    const minBkuSaldo = Math.min(saldoBku, ...bku.map((b) => b.saldo));
    issues.push({
      id: 'ERR_BKU_NEGATIVE',
      type: 'NEGATIVE_BKU',
      severity: 'ERROR',
      title: 'Saldo Buku Kas Umum (BKU) Negatif',
      message: `Pengeluaran kumulatif BKU melebihi total kas masuk sebesar ${formatRupiah(Math.abs(minBkuSaldo))} pada tanggal ${formatDateShort(firstNegativeBku?.tanggal)}.`,
      nominal: Math.abs(minBkuSaldo),
      tanggal: firstNegativeBku?.tanggal,
      referensi: firstNegativeBku?.nomorBukti,
      suggestion: 'Periksa kembali nilai transaksi belanja dan pastikan seluruh sumber dana masuk bantuan pemerintah telah tercatat.',
    });
  }

  // 4. Validasi Perhitungan Kumulatif Transaksi (Penerimaan - Pengeluaran === Saldo BKU)
  const hitunganKumulatif = totalPenerimaan - totalPengeluaran;
  const selisihHitungan = Math.abs(saldoBku - hitunganKumulatif);
  if (selisihHitungan > 0) {
    issues.push({
      id: 'ERR_CALC_MISMATCH',
      type: 'RECONCILIATION_MISMATCH',
      severity: 'ERROR',
      title: 'Perhitungan Kumulatif Transaksi Tidak Cocok',
      message: `Total Penerimaan (${formatRupiah(totalPenerimaan)}) dikurangi Total Pengeluaran (${formatRupiah(totalPengeluaran)}) menghasilkan ${formatRupiah(hitunganKumulatif)}, namun Saldo Akhir BKU tercatat ${formatRupiah(saldoBku)}. Selisih perhitungan: ${formatRupiah(selisihHitungan)}.`,
      nominal: selisihHitungan,
      suggestion: 'Muat ulang data transaksi atau periksa apakah terdapat nilai transaksi belanja atau mutasi kas yang tidak valid.',
    });
  }

  // 5. Validasi Rekonsiliasi Kas (Saldo BKU === Bank + Tunai)
  if (selisih > 0) {
    issues.push({
      id: 'ERR_RECON_MISMATCH',
      type: 'RECONCILIATION_MISMATCH',
      severity: 'ERROR',
      title: 'Selisih Rekonsiliasi Kas (Posisi Buku vs Riil)',
      message: `Saldo Buku Kas Umum (${formatRupiah(saldoBku)}) tidak seimbang dengan penjumlahan Saldo Bank (${formatRupiah(saldoBank)}) + Kas Tunai (${formatRupiah(saldoTunai)}). Terdeteksi selisih rekonsiliasi kas sebesar ${formatRupiah(selisih)}.`,
      nominal: selisih,
      suggestion: 'Periksa kesesuaian jalur kas (Bank vs Tunai) pada transaksi belanja dan pastikan penarikan tunai tercatat pada kedua buku pembantu.',
    });
  }

  // 6. Validasi Khusus Bulan Terpilih (jika ada)
  let monthSummary: BkuValidationResult['monthSummary'];
  if (selectedMonth && selectedMonth !== 'ALL') {
    const year = tahunAnggaran ? String(tahunAnggaran) : '2026';
    const startOfMonth = `${year}-${selectedMonth}-01`;
    const priorEntries = bku.filter((e) => e.tanggal < startOfMonth);
    const saldoAwal = priorEntries.length > 0 ? priorEntries[priorEntries.length - 1].saldo : 0;
    
    const monthEntries = bku.filter((e) => {
      const d = new Date(e.tanggal);
      return String(d.getMonth() + 1).padStart(2, '0') === selectedMonth;
    });

    const penerimaan = monthEntries.reduce((s, e) => s + e.penerimaan, 0);
    const pengeluaran = monthEntries.reduce((s, e) => s + e.pengeluaran, 0);
    const saldoAkhirHitungan = saldoAwal + penerimaan - pengeluaran;
    const saldoAkhirAktual = monthEntries.length > 0 ? monthEntries[monthEntries.length - 1].saldo : saldoAwal;
    const selisihBulan = Math.abs(saldoAkhirHitungan - saldoAkhirAktual);

    const isMonthValid = selisihBulan === 0 && saldoAkhirAktual >= 0;

    monthSummary = {
      month: selectedMonth,
      saldoAwal,
      penerimaan,
      pengeluaran,
      saldoAkhir: saldoAkhirAktual,
      isMonthValid,
    };

    if (selisihBulan > 0) {
      issues.push({
        id: `ERR_MONTH_${selectedMonth}_MISMATCH`,
        type: 'RECONCILIATION_MISMATCH',
        severity: 'ERROR',
        title: `Perhitungan Kumulatif Bulan ${selectedMonth} Tidak Cocok`,
        message: `Saldo Awal (${formatRupiah(saldoAwal)}) + Penerimaan (${formatRupiah(penerimaan)}) - Pengeluaran (${formatRupiah(pengeluaran)}) = ${formatRupiah(saldoAkhirHitungan)}, namun saldo akhir aktual bulan adalah ${formatRupiah(saldoAkhirAktual)}.`,
        nominal: selisihBulan,
        suggestion: 'Periksa kontinuitas pembukuan dari bulan sebelumnya ke bulan ini.',
      });
    }
  }

  const isValid = issues.length === 0;

  return {
    isValid,
    hasNegativeCash,
    hasNegativeBank,
    hasNegativeBku,
    hasMismatch: !isBalance || selisihHitungan > 0,
    saldoTunai,
    saldoBank,
    saldoBku,
    selisih: selisih || selisihHitungan,
    totalPenerimaan,
    totalPengeluaran,
    isBalance,
    issues,
    negativeCashAtDate: firstNegativeCash?.tanggal,
    negativeBankAtDate: firstNegativeBank?.tanggal,
    negativeBkuAtDate: firstNegativeBku?.tanggal,
    negativeCashAmount: firstNegativeCash ? Math.abs(firstNegativeCash.saldo) : undefined,
    negativeBankAmount: firstNegativeBank ? Math.abs(firstNegativeBank.saldo) : undefined,
    negativeBkuAmount: firstNegativeBku ? Math.abs(firstNegativeBku.saldo) : undefined,
    negativeCashCount: negativeCashEntries.length,
    negativeBankCount: negativeBankEntries.length,
    monthSummary,
  };
}

export type JenisBuktiPajakOption = 'NTPN' | 'Faktur Pajak' | 'Bukti Potong' | 'Bukti Pungut' | 'NTPD';
export type JenisPajakKode = 'PPN' | 'PPH 4' | 'PPH 21' | 'PPH 22' | 'PPH 23' | 'Pajak Daerah';

export interface TaxBookEntry {
  id: string;
  trxId: string;
  taxItemId: string;
  rowType: 'PUNGUT_POTONG' | 'SETOR';
  tanggal: string;
  uraianTransaksi: string;
  noBuktiTransaksi: string;
  jenisBuktiPajak: string;
  nomorBuktiPajak: string;
  jenisPajak: string;
  penerimaan: number;
  pengeluaran: number;
  saldo: number;
  // Metadata konteks untuk filter & edit modal
  namaVendor: string;
  npwpNik: string;
  dasarPengenaan: number;
  tarifPersen: number;
  nilaiPajak: number;
  sifatPajak: string;
  statusSetor: 'BELUM_SETOR' | 'SUDAH_SETOR';
  metodeSetor?: 'AUTO' | 'TUNAI' | 'BANK';
  tanggalSetor: string;
  nomorBuktiSetor: string;
  jenisBuktiPajakPotong: string;
  nomorBuktiPajakPotong: string;
  nomorBuktiTransaksiSetor: string;
  keteranganSetor: string;
  rawJenisPajakNama: string;
}

/**
 * Normalisasi nama/kode pajak sesuai daftar referensi resmi Buku Pembantu Pajak:
 * PPN | PPH 4 | PPH 21 | PPH 22 | PPH 23 | Pajak Daerah
 */
export function normalizeJenisPajakBukuPajak(kodePajak: string, namaPajak: string): string {
  const combined = `${kodePajak || ''} ${namaPajak || ''}`.toLowerCase();
  if (/retribusi|mblb|galian|daerah/.test(combined)) return 'Pajak Daerah';
  if (/ppn/.test(combined)) return 'PPN';
  if (/pph\s*(ps\.?|pasal)?\s*21/.test(combined)) return 'PPH 21';
  if (/pph\s*(ps\.?|pasal)?\s*22/.test(combined)) return 'PPH 22';
  if (/pph\s*(ps\.?|pasal)?\s*23/.test(combined)) return 'PPH 23';
  if (/pph\s*(ps\.?|pasal)?\s*4|perencana|pengawas|final|konstruksi/.test(combined)) return 'PPH 4';
  return (kodePajak || namaPajak || 'LAINNYA').toUpperCase();
}

export function deriveJenisBuktiPotongPungut(
  jenisPajakKode: string,
  sifatPajak: string,
  customJenis?: string
): string {
  if (customJenis && customJenis.trim()) return customJenis.trim();
  if (jenisPajakKode === 'PPN') return 'Faktur Pajak';
  if (sifatPajak === 'PUNGUTAN') return 'Bukti Pungut';
  return 'Bukti Potong';
}

function formatReadableTaxLabel(jenisPajakKode: string, rawNama: string): string {
  switch (jenisPajakKode) {
    case 'PPN':
      return 'PPN';
    case 'PPH 21':
      return 'PPh 21';
    case 'PPH 22':
      return 'PPh 22';
    case 'PPH 23':
      return 'PPh 23';
    case 'PPH 4':
      if (/perencana/i.test(rawNama)) return 'PPh 4 ayat (2) Perencana';
      if (/pengawas/i.test(rawNama)) return 'PPh 4 ayat (2) Pengawas';
      return 'PPh 4 ayat (2)';
    case 'Pajak Daerah':
      return 'Pajak Daerah (Retribusi MBLB)';
    default:
      return rawNama || jenisPajakKode;
  }
}

/**
 * Menghasilkan entri Buku Pembantu Pajak kronologis sesuai format resmi:
 * - Baris 1 (Penerimaan): saat pajak dipotong/dipungut pada tanggal transaksi
 * - Baris 2 (Pengeluaran): saat pajak disetor ke kas negara/daerah pada tanggal setor (NTPN/NTPD)
 * - Kolom Saldo berjalan (Penerimaan - Pengeluaran)
 */
export function generateTaxBookEntries(transactions: Transaction[]): TaxBookEntry[] {
  interface RawTaxRow extends Omit<TaxBookEntry, 'saldo'> {
    _sortPriority: number;
  }

  const rawRows: RawTaxRow[] = [];

  transactions.forEach((t) => {
    const list = Array.isArray(t.pajakList) ? t.pajakList : [];
    list.forEach((p, idx) => {
      if (p.sifatPajak === 'TIDAK_DIPOTONG' || Number(p.nilaiPajak) <= 0) return;
      const normalizedJenis = normalizeJenisPajakBukuPajak(p.kodePajak || '', p.namaPajak || '');
      const taxLabel = formatReadableTaxLabel(normalizedJenis, p.namaPajak || '');
      const jenisBuktiPotong = deriveJenisBuktiPotongPungut(
        normalizedJenis,
        p.sifatPajak,
        p.jenisBuktiPajak
      );
      const nomorBuktiPotong = (p.nomorBuktiPajak || '').trim() || t.nomorFakturNota || '-';
      const actionVerb = p.sifatPajak === 'PUNGUTAN' ? 'Pungutan' : 'Potongan';
      const dppFormatted = formatRupiah(p.dasarPengenaanNilai, false);

      // Baris Penerimaan (Potongan / Pungutan Pajak)
      rawRows.push({
        id: `tax-in-${t.id}-${p.id}-${idx}`,
        trxId: t.id,
        taxItemId: p.id,
        rowType: 'PUNGUT_POTONG',
        tanggal: t.tanggalTransaksi,
        uraianTransaksi: `${actionVerb} ${taxLabel} ${p.tarifPersen}% x Rp${dppFormatted} atas ${t.uraianBelanja} (${t.namaVendor})`,
        noBuktiTransaksi: t.nomorKwitansi || t.nomorBukti || '-',
        jenisBuktiPajak: jenisBuktiPotong,
        nomorBuktiPajak: nomorBuktiPotong,
        jenisPajak: normalizedJenis,
        penerimaan: p.nilaiPajak,
        pengeluaran: 0,
        namaVendor: t.namaVendor,
        npwpNik: t.npwpNikVendor || '-',
        dasarPengenaan: p.dasarPengenaanNilai,
        tarifPersen: p.tarifPersen,
        nilaiPajak: p.nilaiPajak,
        sifatPajak: p.sifatPajak,
        statusSetor: p.statusSetor || 'BELUM_SETOR',
        metodeSetor: p.metodeSetor || 'AUTO',
        tanggalSetor: p.tanggalSetor || '',
        nomorBuktiSetor: p.nomorBuktiSetor || '',
        jenisBuktiPajakPotong: jenisBuktiPotong,
        nomorBuktiPajakPotong: p.nomorBuktiPajak || '',
        nomorBuktiTransaksiSetor: p.nomorBuktiTransaksiSetor || '',
        keteranganSetor: p.keteranganSetor || '',
        rawJenisPajakNama: p.namaPajak,
        _sortPriority: 1,
      });

      // Baris Pengeluaran (Setoran Pajak ke Kas Negara / Kas Daerah)
      if (p.statusSetor === 'SUDAH_SETOR' && Number(p.nilaiPajak) > 0) {
        const jenisBuktiSetor = normalizedJenis === 'Pajak Daerah' ? 'NTPD' : 'NTPN';
        const ntpnClean = (p.nomorBuktiSetor || '').trim();
        const setorTrxNo =
          (p.nomorBuktiTransaksiSetor || '').trim() ||
          ntpnClean ||
          t.nomorBukti ||
          '-';
        rawRows.push({
          id: `tax-out-${t.id}-${p.id}-${idx}`,
          trxId: t.id,
          taxItemId: p.id,
          rowType: 'SETOR',
          tanggal: p.tanggalSetor || t.tanggalTransaksi,
          uraianTransaksi: `Setor ${taxLabel} atas ${t.uraianBelanja} (${t.namaVendor})`,
          noBuktiTransaksi: setorTrxNo,
          jenisBuktiPajak: jenisBuktiSetor,
          nomorBuktiPajak: ntpnClean || setorTrxNo,
          jenisPajak: normalizedJenis,
          penerimaan: 0,
          pengeluaran: p.nilaiPajak,
          namaVendor: t.namaVendor,
          npwpNik: t.npwpNikVendor || '-',
          dasarPengenaan: p.dasarPengenaanNilai,
          tarifPersen: p.tarifPersen,
          nilaiPajak: p.nilaiPajak,
          sifatPajak: p.sifatPajak,
          statusSetor: 'SUDAH_SETOR',
          metodeSetor: p.metodeSetor || 'AUTO',
          tanggalSetor: p.tanggalSetor || t.tanggalTransaksi,
          nomorBuktiSetor: ntpnClean,
          jenisBuktiPajakPotong: jenisBuktiPotong,
          nomorBuktiPajakPotong: p.nomorBuktiPajak || '',
          nomorBuktiTransaksiSetor: p.nomorBuktiTransaksiSetor || '',
          keteranganSetor: p.keteranganSetor || '',
          rawJenisPajakNama: p.namaPajak,
          _sortPriority: 2,
        });
      }
    });
  });

  rawRows.sort((a, b) => {
    if (a.tanggal !== b.tanggal) return a.tanggal.localeCompare(b.tanggal);
    if (a._sortPriority !== b._sortPriority) return a._sortPriority - b._sortPriority;
    return a.id.localeCompare(b.id);
  });

  let runningSaldo = 0;
  return rawRows.map(({ _sortPriority, ...row }) => {
    runningSaldo = runningSaldo + row.penerimaan - row.pengeluaran;
    return {
      ...row,
      saldo: runningSaldo,
    };
  });
}

export interface BkuTaxReconciliationSummary {
  saldoAwalPajak: number;
  pajakDipungut: number;
  pajakDisetor: number;
  pajakBelumDisetor: number;
}

export function getBkuTaxReconciliationSummary(
  transactions: Transaction[],
  options?: {
    selectedMonth?: string;
    startDate?: string;
    endDate?: string;
    tahunAnggaran?: string | number;
  }
): BkuTaxReconciliationSummary {
  const allTaxEntries = generateTaxBookEntries(transactions);
  const selectedMonth = options?.selectedMonth || 'ALL';
  const startDate = options?.startDate || '';
  const endDate = options?.endDate || '';
  const year = options?.tahunAnggaran ? String(options.tahunAnggaran) : '2026';
  const hasCustomDateRange = Boolean(startDate || endDate);

  if (!hasCustomDateRange && (selectedMonth === 'ALL' || selectedMonth === 'CUSTOM')) {
    const pajakDipungut = allTaxEntries.reduce((s, e) => s + e.penerimaan, 0);
    const pajakDisetor = allTaxEntries.reduce((s, e) => s + e.pengeluaran, 0);
    return {
      saldoAwalPajak: 0,
      pajakDipungut,
      pajakDisetor,
      pajakBelumDisetor: pajakDipungut - pajakDisetor,
    };
  }

  const refStart =
    startDate ||
    (selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM' ? `${year}-${selectedMonth}-01` : '');

  const saldoAwalPajak = refStart
    ? allTaxEntries
        .filter((e) => e.tanggal < refStart)
        .reduce((s, e) => s + e.penerimaan - e.pengeluaran, 0)
    : 0;

  const periodEntries = allTaxEntries.filter((e) => {
    if (hasCustomDateRange) {
      if (startDate && e.tanggal < startDate) return false;
      if (endDate && e.tanggal > endDate) return false;
      return true;
    }
    const d = new Date(e.tanggal);
    return String(d.getMonth() + 1).padStart(2, '0') === selectedMonth;
  });

  const periodIn = periodEntries.reduce((s, e) => s + e.penerimaan, 0);
  const periodOut = periodEntries.reduce((s, e) => s + e.pengeluaran, 0);

  const pajakDipungut = (saldoAwalPajak > 0 ? saldoAwalPajak : 0) + periodIn;
  const pajakDisetor = (saldoAwalPajak < 0 ? Math.abs(saldoAwalPajak) : 0) + periodOut;
  const pajakBelumDisetor = saldoAwalPajak + periodIn - periodOut;

  return {
    saldoAwalPajak,
    pajakDipungut,
    pajakDisetor,
    pajakBelumDisetor,
  };
}


