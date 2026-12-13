import { BudgetBalanceConfig, KasMovement, Transaction } from '../types';
import {
  extractBkuAnalysisRecords,
  aggregateProjectActivityMatrix,
} from './materialAnalysis';
import { formatRupiah } from './formatters';

export type BudgetBalanceStatus = 'SEIMBANG' | 'WASPADA' | 'MELEBIHI_BATAS';

export interface ActivityBalanceStatus {
  kegiatanId: string;
  namaKegiatan: string;
  totalMaterialBruto: number;
  totalUpahBruto: number;
  totalLainnyaBruto: number;
  totalBruto: number;
  rasioMaterialPct: number; // proporsi material terhadap (material + upah)
  rasioUpahPct: number; // proporsi upah terhadap (material + upah)
  upahTerhadapKegiatanPct: number; // proporsi upah terhadap total kegiatan
  isUpahMelebihiBatas: boolean;
}

export interface BudgetBalanceReport {
  config: BudgetBalanceConfig;
  totalAnggaran: number;
  anggaranSourceLabel: string;
  totalPenerimaanDana: number;
  totalKasMasukSemua: number;

  maxUpahPct: number; // default 35
  targetMaterialPct: number; // default 65
  batasMaksUpahRp: number; // 35% dari totalAnggaran
  targetMaterialRp: number; // 65% dari totalAnggaran

  realisasiMaterialBruto: number;
  realisasiMaterialNetto: number;
  materialTrxCount: number;

  realisasiUpahBruto: number;
  realisasiUpahNetto: number;
  upahTrxCount: number;

  realisasiLainnyaBruto: number;
  realisasiLainnyaNetto: number;

  totalRealisasiBruto: number;
  sisaAnggaranRp: number;

  // Persentase terhadap seluruh anggaran
  materialTerhadapAnggaranPct: number;
  upahTerhadapAnggaranPct: number;
  lainnyaTerhadapAnggaranPct: number;
  serapanAnggaranPct: number;

  // Proporsi langsung antara Material vs Upah (kombinasi keduanya = 100%)
  kombinasiMaterialUpahBruto: number;
  rasioMaterialVsUpahPct: number;
  rasioUpahVsMaterialPct: number;

  // Selisih plafon & ruang gerak anggaran
  sisaPlafonUpahRp: number; // batasMaksUpahRp - realisasiUpahBruto (negatif jika lewat)
  kelebihanUpahRp: number; // max(0, realisasiUpahBruto - batasMaksUpahRp)
  sisaTargetMaterialRp: number; // max(0, targetMaterialRp - realisasiMaterialBruto)
  materialIdealUntukUpahSaatIniRp: number; // upah * (65 / 35)
  materialDefisitKeseimbanganRp: number; // kekurangan belanja material agar seimbang 65:35 dengan upah saat ini

  isMelebihiBatasUpah: boolean; // Upah > 35% seluruh anggaran
  isMendekatiBatasUpah: boolean; // Upah >= 80% dari batas 35% (misal >= 28% anggaran)
  isRasioTidakSeimbang: boolean; // Rasio langsung Upah > 35% terhadap Material+Upah
  status: BudgetBalanceStatus;
  statusLabel: string;
  recommendation: string;

  activityBalances: ActivityBalanceStatus[];
}

export interface DraftBalanceProjection {
  baseReport: BudgetBalanceReport;
  projectedReport: BudgetBalanceReport;
  draftMaterialBruto: number;
  draftUpahBruto: number;
  draftLainnyaBruto: number;
  exceedsUpahCap: boolean; // projected upah > batasMaksUpahRp
  increasesUpahOverCap: boolean; // draft adds upah AND projected upah > batasMaksUpahRp AND > base upah
  excessUpahRp: number;
  remainingUpahAllowanceBeforeDraftRp: number;
  remainingUpahAllowanceAfterDraftRp: number;
  shouldBlockSave: boolean;
  blockReason: string;
  warningMessage: string;
}

export const DEFAULT_BUDGET_BALANCE_CONFIG: BudgetBalanceConfig = {
  paguAnggaranMode: 'AUTO_PENERIMAAN',
  customPaguAnggaran: 0,
  maxUpahPct: 35,
  targetMaterialPct: 65,
  strictBlockOnExceed: true,
};

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function evaluateBudgetBalance(
  transactions: Transaction[],
  kasMovements: KasMovement[],
  rawConfig?: Partial<BudgetBalanceConfig>
): BudgetBalanceReport {
  const maxUpahPct = Math.min(100, Math.max(1, Number(rawConfig?.maxUpahPct ?? 35)));
  const targetMaterialPct = Math.min(100, Math.max(0, Number(rawConfig?.targetMaterialPct ?? 100 - maxUpahPct)));
  const config: BudgetBalanceConfig = {
    paguAnggaranMode: rawConfig?.paguAnggaranMode === 'CUSTOM_PAGU' ? 'CUSTOM_PAGU' : 'AUTO_PENERIMAAN',
    customPaguAnggaran: Math.max(0, Number(rawConfig?.customPaguAnggaran ?? 0)),
    maxUpahPct,
    targetMaterialPct,
    strictBlockOnExceed: rawConfig?.strictBlockOnExceed ?? true,
  };

  // Hitung penerimaan dana
  let totalPenerimaanDana = 0;
  let totalKasMasukSemua = 0;
  kasMovements.forEach((m) => {
    if (m.tipe === 'PENERIMAAN_DANA') {
      totalPenerimaanDana += m.nominal;
      totalKasMasukSemua += m.nominal;
    } else if (m.tipe === 'BUNGA_BANK' || m.tipe === 'LAINNYA') {
      totalKasMasukSemua += m.nominal;
    }
  });

  // Hitung realisasi berdasarkan kategori item BKU
  const records = extractBkuAnalysisRecords(transactions);
  let realisasiMaterialBruto = 0;
  let realisasiMaterialNetto = 0;
  let realisasiUpahBruto = 0;
  let realisasiUpahNetto = 0;
  let realisasiLainnyaBruto = 0;
  let realisasiLainnyaNetto = 0;

  const materialTrxIds = new Set<string>();
  const upahTrxIds = new Set<string>();

  records.forEach((r) => {
    if (r.primaryCategory === 'MATERIAL') {
      realisasiMaterialBruto += r.nilaiBruto;
      realisasiMaterialNetto += r.nilaiNettoProp;
      materialTrxIds.add(r.transactionId);
    } else if (r.primaryCategory === 'UPAH') {
      realisasiUpahBruto += r.nilaiBruto;
      realisasiUpahNetto += r.nilaiNettoProp;
      upahTrxIds.add(r.transactionId);
    } else {
      realisasiLainnyaBruto += r.nilaiBruto;
      realisasiLainnyaNetto += r.nilaiNettoProp;
    }
  });

  const totalRealisasiBruto = realisasiMaterialBruto + realisasiUpahBruto + realisasiLainnyaBruto;

  // Tentukan basis seluruh anggaran
  let totalAnggaran = 0;
  let anggaranSourceLabel = 'Total Penerimaan Dana Masuk';
  if (config.paguAnggaranMode === 'CUSTOM_PAGU' && config.customPaguAnggaran > 0) {
    totalAnggaran = config.customPaguAnggaran;
    anggaranSourceLabel = 'Pagu Anggaran Total (RAB Ditetapkan)';
  } else if (totalPenerimaanDana > 0) {
    totalAnggaran = totalPenerimaanDana;
    anggaranSourceLabel = 'Total Penerimaan Dana Bantuan (BKU)';
  } else if (totalKasMasukSemua > 0) {
    totalAnggaran = totalKasMasukSemua;
    anggaranSourceLabel = 'Total Kas Masuk (BKU)';
  } else {
    totalAnggaran = totalRealisasiBruto;
    anggaranSourceLabel = 'Total Realisasi Belanja Tercatat';
  }

  const batasMaksUpahRp = Math.round((totalAnggaran * maxUpahPct) / 100);
  const targetMaterialRp = Math.round((totalAnggaran * targetMaterialPct) / 100);
  const sisaAnggaranRp = Math.max(0, totalAnggaran - totalRealisasiBruto);

  const denomAnggaran = totalAnggaran > 0 ? totalAnggaran : 1;
  const materialTerhadapAnggaranPct = totalAnggaran > 0 ? round1((realisasiMaterialBruto / denomAnggaran) * 100) : 0;
  const upahTerhadapAnggaranPct = totalAnggaran > 0 ? round1((realisasiUpahBruto / denomAnggaran) * 100) : 0;
  const lainnyaTerhadapAnggaranPct = totalAnggaran > 0 ? round1((realisasiLainnyaBruto / denomAnggaran) * 100) : 0;
  const serapanAnggaranPct = totalAnggaran > 0 ? round1((totalRealisasiBruto / denomAnggaran) * 100) : 0;

  // Rasio langsung Material vs Upah
  const kombinasiMaterialUpahBruto = realisasiMaterialBruto + realisasiUpahBruto;
  const rasioMaterialVsUpahPct =
    kombinasiMaterialUpahBruto > 0 ? round1((realisasiMaterialBruto / kombinasiMaterialUpahBruto) * 100) : 0;
  const rasioUpahVsMaterialPct =
    kombinasiMaterialUpahBruto > 0 ? round1((realisasiUpahBruto / kombinasiMaterialUpahBruto) * 100) : 0;

  const sisaPlafonUpahRp = batasMaksUpahRp - realisasiUpahBruto;
  const kelebihanUpahRp = Math.max(0, realisasiUpahBruto - batasMaksUpahRp);
  const sisaTargetMaterialRp = Math.max(0, targetMaterialRp - realisasiMaterialBruto);

  // Untuk menjaga proporsi 65:35 dari realisasi saat ini
  const materialIdealUntukUpahSaatIniRp =
    maxUpahPct > 0 ? Math.round((realisasiUpahBruto * targetMaterialPct) / maxUpahPct) : 0;
  const materialDefisitKeseimbanganRp = Math.max(0, materialIdealUntukUpahSaatIniRp - realisasiMaterialBruto);

  const isMelebihiBatasUpah = totalAnggaran > 0 && realisasiUpahBruto > batasMaksUpahRp;
  const isMendekatiBatasUpah =
    totalAnggaran > 0 && !isMelebihiBatasUpah && upahTerhadapAnggaranPct >= maxUpahPct * 0.8;
  const isRasioTidakSeimbang =
    kombinasiMaterialUpahBruto > 0 && realisasiUpahBruto > 0 && rasioUpahVsMaterialPct > maxUpahPct;

  let status: BudgetBalanceStatus = 'SEIMBANG';
  let statusLabel = 'SEIMBANG & TERKENDALI';
  let recommendation = '';

  if (totalAnggaran <= 0) {
    status = 'SEIMBANG';
    statusLabel = 'MENUNGGU DATA ANGGARAN';
    recommendation =
      `Catat penerimaan dana masuk atau tetapkan Pagu Anggaran Total (RAB) untuk mengaktifkan perhitungan batas maksimal upah ${maxUpahPct}% dan alokasi material ${targetMaterialPct}%.`;
  } else if (isMelebihiBatasUpah) {
    status = 'MELEBIHI_BATAS';
    statusLabel = `MELEBIHI BATAS UPAH > ${maxUpahPct}%`;
    recommendation = `Total upah tukang (${formatRupiah(realisasiUpahBruto)} / ${upahTerhadapAnggaranPct}%) telah melampaui batas maksimal ${maxUpahPct}% dari seluruh anggaran (${formatRupiah(batasMaksUpahRp)}) sebesar ${formatRupiah(kelebihanUpahRp)}. Hentikan penambahan upah baru dan alokasikan sisa anggaran untuk belanja material.`;
  } else if (isMendekatiBatasUpah || isRasioTidakSeimbang) {
    status = 'WASPADA';
    if (isMendekatiBatasUpah) {
      statusLabel = `MENDEKATI BATAS ${maxUpahPct}%`;
      recommendation = `Serapan upah tukang sudah mencapai ${upahTerhadapAnggaranPct}% dari anggaran. Sisa plafon upah tukang yang tersedia tinggal ${formatRupiah(sisaPlafonUpahRp)} sebelum menyentuh batas maksimal ${maxUpahPct}%.`;
    } else {
      statusLabel = 'RASIO CONDONG KE UPAH';
      recommendation = `Rasio realisasi berjalan saat ini ${rasioMaterialVsUpahPct}% Material : ${rasioUpahVsMaterialPct}% Upah (ideal ${targetMaterialPct}:${maxUpahPct}). Meskipun masih di bawah plafon ${maxUpahPct}% anggaran total (sisa plafon upah ${formatRupiah(sisaPlafonUpahRp)}), prioritaskan belanja material minimal ${formatRupiah(materialDefisitKeseimbanganRp)} agar proporsi tetap seimbang.`;
    }
  } else {
    status = 'SEIMBANG';
    statusLabel = `SEIMBANG (AMAN ≤ ${maxUpahPct}% UPAH)`;
    recommendation = `Keseimbangan terjaga baik. Sisa plafon upah tukang yang masih boleh dibayarkan sebesar ${formatRupiah(sisaPlafonUpahRp)} (batas maks. ${maxUpahPct}% = ${formatRupiah(batasMaksUpahRp)}), dengan sisa target belanja material ${formatRupiah(sisaTargetMaterialRp)} (${targetMaterialPct}% = ${formatRupiah(targetMaterialRp)}).`;
  }

  // Breakdown per kegiatan/pekerjaan
  const matrix = aggregateProjectActivityMatrix(records);
  const activityBalances: ActivityBalanceStatus[] = matrix.map((m) => {
    const matUpahSum = m.totalMaterialBruto + m.totalUpahBruto;
    const rMat = matUpahSum > 0 ? round1((m.totalMaterialBruto / matUpahSum) * 100) : 0;
    const rUpah = matUpahSum > 0 ? round1((m.totalUpahBruto / matUpahSum) * 100) : 0;
    const upahActivityPct = m.totalBruto > 0 ? round1((m.totalUpahBruto / m.totalBruto) * 100) : 0;
    return {
      kegiatanId: m.kegiatanId,
      namaKegiatan: m.namaKegiatan,
      totalMaterialBruto: m.totalMaterialBruto,
      totalUpahBruto: m.totalUpahBruto,
      totalLainnyaBruto: m.totalAlatJasaBruto + m.totalLainnyaBruto,
      totalBruto: m.totalBruto,
      rasioMaterialPct: rMat,
      rasioUpahPct: rUpah,
      upahTerhadapKegiatanPct: upahActivityPct,
      isUpahMelebihiBatas: matUpahSum > 0 && rUpah > maxUpahPct,
    };
  });

  return {
    config,
    totalAnggaran,
    anggaranSourceLabel,
    totalPenerimaanDana,
    totalKasMasukSemua,
    maxUpahPct,
    targetMaterialPct,
    batasMaksUpahRp,
    targetMaterialRp,
    realisasiMaterialBruto,
    realisasiMaterialNetto,
    materialTrxCount: materialTrxIds.size,
    realisasiUpahBruto,
    realisasiUpahNetto,
    upahTrxCount: upahTrxIds.size,
    realisasiLainnyaBruto,
    realisasiLainnyaNetto,
    totalRealisasiBruto,
    sisaAnggaranRp,
    materialTerhadapAnggaranPct,
    upahTerhadapAnggaranPct,
    lainnyaTerhadapAnggaranPct,
    serapanAnggaranPct,
    kombinasiMaterialUpahBruto,
    rasioMaterialVsUpahPct,
    rasioUpahVsMaterialPct,
    sisaPlafonUpahRp,
    kelebihanUpahRp,
    sisaTargetMaterialRp,
    materialIdealUntukUpahSaatIniRp,
    materialDefisitKeseimbanganRp,
    isMelebihiBatasUpah,
    isMendekatiBatasUpah,
    isRasioTidakSeimbang,
    status,
    statusLabel,
    recommendation,
    activityBalances,
  };
}

export function evaluateDraftTransactionBalance(
  otherTransactions: Transaction[],
  draftTransaction: Transaction,
  kasMovements: KasMovement[],
  rawConfig?: Partial<BudgetBalanceConfig>
): DraftBalanceProjection {
  const baseReport = evaluateBudgetBalance(otherTransactions, kasMovements, rawConfig);
  const projectedReport = evaluateBudgetBalance([...otherTransactions, draftTransaction], kasMovements, rawConfig);

  const draftRecords = extractBkuAnalysisRecords([draftTransaction]);
  let draftMaterialBruto = 0;
  let draftUpahBruto = 0;
  let draftLainnyaBruto = 0;

  draftRecords.forEach((r) => {
    if (r.primaryCategory === 'MATERIAL') draftMaterialBruto += r.nilaiBruto;
    else if (r.primaryCategory === 'UPAH') draftUpahBruto += r.nilaiBruto;
    else draftLainnyaBruto += r.nilaiBruto;
  });

  const exceedsUpahCap =
    projectedReport.totalAnggaran > 0 && projectedReport.realisasiUpahBruto > projectedReport.batasMaksUpahRp;
  const increasesUpahOverCap = draftUpahBruto > 0 && exceedsUpahCap;
  const excessUpahRp = Math.max(0, projectedReport.realisasiUpahBruto - projectedReport.batasMaksUpahRp);

  const remainingUpahAllowanceBeforeDraftRp = baseReport.batasMaksUpahRp - baseReport.realisasiUpahBruto;
  const remainingUpahAllowanceAfterDraftRp = projectedReport.batasMaksUpahRp - projectedReport.realisasiUpahBruto;

  const shouldBlockSave = Boolean(projectedReport.config.strictBlockOnExceed && increasesUpahOverCap);

  let blockReason = '';
  let warningMessage = '';

  if (increasesUpahOverCap) {
    const baseMsg = `Total Upah Tukang setelah transaksi ini menjadi ${formatRupiah(projectedReport.realisasiUpahBruto)} (${projectedReport.upahTerhadapAnggaranPct}% dari anggaran), melebihi batas maksimal ${projectedReport.maxUpahPct}% (${formatRupiah(projectedReport.batasMaksUpahRp)}) sebesar ${formatRupiah(excessUpahRp)}.`;
    if (shouldBlockSave) {
      blockReason = `${baseMsg} Kurangi nominal upah maksimal menjadi ${formatRupiah(Math.max(0, remainingUpahAllowanceBeforeDraftRp))} atau sesuaikan Pagu Anggaran Total.`;
    } else {
      warningMessage = `${baseMsg} (Mode Peringatan aktif — penyimpanan tetap diperbolehkan).`;
    }
  } else if (draftUpahBruto > 0 && projectedReport.isMendekatiBatasUpah) {
    warningMessage = `Perhatian: Serapan upah tukang mendekati batas ${projectedReport.maxUpahPct}% (${projectedReport.upahTerhadapAnggaranPct}% terpakai, sisa plafon ${formatRupiah(Math.max(0, remainingUpahAllowanceAfterDraftRp))}).`;
  }

  return {
    baseReport,
    projectedReport,
    draftMaterialBruto,
    draftUpahBruto,
    draftLainnyaBruto,
    exceedsUpahCap,
    increasesUpahOverCap,
    excessUpahRp,
    remainingUpahAllowanceBeforeDraftRp,
    remainingUpahAllowanceAfterDraftRp,
    shouldBlockSave,
    blockReason,
    warningMessage,
  };
}
