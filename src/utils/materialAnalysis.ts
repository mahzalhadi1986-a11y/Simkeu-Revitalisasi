import { Transaction, TransactionItem } from '../types';

export type PrimaryCostCategory = 'MATERIAL' | 'UPAH' | 'JASA' | 'SEWA_ALAT' | 'LAINNYA';

export type MaterialGroupId =
  | 'semen'
  | 'pasir_batu'
  | 'bata'
  | 'besi_atap'
  | 'kusen_pintu'
  | 'keramik_sanitasi'
  | 'cat'
  | 'listrik_apd'
  | 'material_lainnya'
  | 'upah_borongan'
  | 'sewa_alat'
  | 'jasa_konsultansi'
  | 'lainnya';

export interface MaterialGroupMeta {
  id: MaterialGroupId;
  label: string;
  shortLabel: string;
  primaryCategory: PrimaryCostCategory;
  description: string;
  accentColor: string;
  badgeClass: string;
}

export const MATERIAL_GROUP_META: Record<MaterialGroupId, MaterialGroupMeta> = {
  semen: {
    id: 'semen',
    label: 'Semen & Bahan Perekat',
    shortLabel: 'Semen & Perekat',
    primaryCategory: 'MATERIAL',
    description: 'Semen Portland, mortar instan, acian, nat keramik, dan bahan perekat',
    accentColor: 'emerald',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  pasir_batu: {
    id: 'pasir_batu',
    label: 'Pasir, Batu, Urugan & Agregat',
    shortLabel: 'Pasir & Batu',
    primaryCategory: 'MATERIAL',
    description: 'Pasir pasang/cor/uruk, batu kali, koral/split, kerikil, dan material MBLB',
    accentColor: 'amber',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  bata: {
    id: 'bata',
    label: 'Bata Merah, Batako & Dinding',
    shortLabel: 'Bata & Dinding',
    primaryCategory: 'MATERIAL',
    description: 'Bata merah, batako, bata ringan (hebel), dan pekerjaan pasangan dinding',
    accentColor: 'orange',
    badgeClass: 'bg-orange-100 text-orange-900 border-orange-300',
  },
  besi_atap: {
    id: 'besi_atap',
    label: 'Besi, Baja Ringan, Atap & Plafon',
    shortLabel: 'Baja, Atap & Plafon',
    primaryCategory: 'MATERIAL',
    description: 'Besi beton, reng/canal baja ringan, galvalum, spandek, plafon PVC/gypsum',
    accentColor: 'sky',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  kusen_pintu: {
    id: 'kusen_pintu',
    label: 'Kusen, Pintu, Jendela & Kaca',
    shortLabel: 'Kusen & Pintu',
    primaryCategory: 'MATERIAL',
    description: 'Kusen aluminium/kayu, daun pintu, ram jendela, kaca, engsel, kunci, triplek',
    accentColor: 'indigo',
    badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  },
  keramik_sanitasi: {
    id: 'keramik_sanitasi',
    label: 'Keramik, Lantai & Sanitasi/Pipa',
    shortLabel: 'Keramik & Sanitasi',
    primaryCategory: 'MATERIAL',
    description: 'Lantai keramik/granit, kloset, wastafel, pipa PVC/paralon, kran, tandon air',
    accentColor: 'teal',
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-300',
  },
  cat: {
    id: 'cat',
    label: 'Cat, Plamir & Pelapis Finishing',
    shortLabel: 'Cat & Finishing',
    primaryCategory: 'MATERIAL',
    description: 'Cat tembok/kayu/besi, plamir, thinner, kuas, amplas, pelapis anti bocor',
    accentColor: 'purple',
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300',
  },
  listrik_apd: {
    id: 'listrik_apd',
    label: 'Listrik, APD & Persiapan Proyek',
    shortLabel: 'Listrik & APD',
    primaryCategory: 'MATERIAL',
    description: 'Instalasi kabel/lampu/saklar, APD K3, papan informasi, kotak P3K, rambu',
    accentColor: 'cyan',
    badgeClass: 'bg-cyan-100 text-cyan-900 border-cyan-300',
  },
  material_lainnya: {
    id: 'material_lainnya',
    label: 'Material Bangunan Lainnya',
    shortLabel: 'Material Lainnya',
    primaryCategory: 'MATERIAL',
    description: 'Bahan bangunan dan perlengkapan fisik konstruksi lainnya',
    accentColor: 'slate',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
  },
  upah_borongan: {
    id: 'upah_borongan',
    label: 'Upah Tenaga Kerja & Borongan',
    shortLabel: 'Upah & Borongan',
    primaryCategory: 'UPAH',
    description: 'Upah harian (HOK) tukang/pekerja dan upah borongan paket pekerjaan',
    accentColor: 'rose',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
  },
  sewa_alat: {
    id: 'sewa_alat',
    label: 'Sewa Alat Kerja Konstruksi',
    shortLabel: 'Sewa Alat',
    primaryCategory: 'SEWA_ALAT',
    description: 'Sewa molen cor, scaffolding, stamper, dan peralatan kerja lapangan',
    accentColor: 'violet',
    badgeClass: 'bg-violet-100 text-violet-900 border-violet-300',
  },
  jasa_konsultansi: {
    id: 'jasa_konsultansi',
    label: 'Jasa Konsultansi & Teknis',
    shortLabel: 'Jasa Teknis',
    primaryCategory: 'JASA',
    description: 'Konsultan perencana (DED/RAB), pengawas teknis lapangan, dan jasa lainnya',
    accentColor: 'blue',
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-300',
  },
  lainnya: {
    id: 'lainnya',
    label: 'Transportasi, Admin & Lainnya',
    shortLabel: 'Admin & Lainnya',
    primaryCategory: 'LAINNYA',
    description: 'Biaya transportasi, ATK administrasi SPJ, dan pengeluaran pendukung lainnya',
    accentColor: 'slate',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
  },
};

export interface BkuItemAnalysisRecord {
  id: string;
  transactionId: string;
  nomorBukti: string;
  nomorTransaksi: string;
  tanggal: string;
  vendorId: string;
  namaVendor: string;
  kegiatanId: string;
  namaKegiatan: string;
  jenisBelanjaId: string;
  namaJenisBelanja: string;
  uraianTransaksi: string;
  itemUraian: string;
  volume: number;
  satuan: string;
  hargaSatuan: number;
  nilaiBruto: number;
  nilaiPajakProp: number;
  nilaiNettoProp: number;
  metodePembayaran: 'TRANSFER' | 'TUNAI';
  primaryCategory: PrimaryCostCategory;
  materialGroupId: MaterialGroupId;
  isBorongan: boolean;
}

export interface VolumeUnitSummary {
  satuan: string;
  totalVolume: number;
}

export interface MaterialGroupAggregation {
  meta: MaterialGroupMeta;
  itemCount: number;
  transactionCount: number;
  totalBruto: number;
  totalPajak: number;
  totalNetto: number;
  sharePct: number;
  volumeByUnit: VolumeUnitSummary[];
  vendors: string[];
  records: BkuItemAnalysisRecord[];
}

export interface ItemRollupAggregation {
  key: string;
  itemUraian: string;
  satuan: string;
  materialGroupId: MaterialGroupId;
  primaryCategory: PrimaryCostCategory;
  totalVolume: number;
  totalBruto: number;
  totalPajak: number;
  totalNetto: number;
  avgHargaSatuan: number;
  minHargaSatuan: number;
  maxHargaSatuan: number;
  occurrenceCount: number;
  transactionCount: number;
  vendors: string[];
  records: BkuItemAnalysisRecord[];
}

export interface LaborWorkSummary {
  key: string;
  uraianPekerjaan: string;
  namaKegiatan: string;
  satuan: string;
  isBorongan: boolean;
  totalVolume: number;
  hargaSatuanRata: number;
  totalBruto: number;
  totalPajak: number;
  totalNetto: number;
  transactionCount: number;
  mandorList: string[];
  records: BkuItemAnalysisRecord[];
}

export interface ProjectActivityCostMatrix {
  kegiatanId: string;
  namaKegiatan: string;
  transactionCount: number;
  itemCount: number;
  totalMaterialBruto: number;
  totalUpahBruto: number;
  totalAlatJasaBruto: number;
  totalLainnyaBruto: number;
  totalBruto: number;
  totalPajak: number;
  totalNetto: number;
  materialPct: number;
  upahPct: number;
  otherPct: number;
  topMaterials: { label: string; amount: number }[];
  laborVolumes: VolumeUnitSummary[];
  records: BkuItemAnalysisRecord[];
}

function detectTransactionPrimaryCategory(trx: Transaction): PrimaryCostCategory {
  const jenis = (trx.namaJenisBelanja || '').toLowerCase();
  const uraian = (trx.uraianBelanja || '').toLowerCase();

  if (trx.jenisBelanjaId === 'exp-2' || /upah|tenaga kerja|tukang/.test(jenis)) {
    return 'UPAH';
  }
  if (trx.jenisBelanjaId === 'exp-4' || /jasa|konsultansi/.test(jenis)) {
    return 'JASA';
  }
  if (trx.jenisBelanjaId === 'exp-3' || /sewa alat/.test(jenis)) {
    return 'SEWA_ALAT';
  }
  if (trx.jenisBelanjaId === 'exp-1' || /material|bahan bangunan|persiapan/.test(jenis)) {
    return 'MATERIAL';
  }
  if (/upah|borongan|tukang|pekerja/.test(uraian) && !/material|bahan/.test(jenis)) {
    return 'UPAH';
  }
  if (trx.jenisBelanjaId === 'exp-5' || trx.jenisBelanjaId === 'exp-6' || /transport|admin/.test(jenis)) {
    return 'LAINNYA';
  }
  return 'LAINNYA';
}

function detectMaterialGroup(
  itemUraian: string,
  trxUraian: string,
  primaryCat: PrimaryCostCategory
): MaterialGroupId {
  if (primaryCat === 'UPAH') return 'upah_borongan';
  if (primaryCat === 'JASA') return 'jasa_konsultansi';
  if (primaryCat === 'SEWA_ALAT') return 'sewa_alat';
  if (primaryCat === 'LAINNYA') {
    const combined = `${itemUraian} ${trxUraian}`.toLowerCase();
    if (/apd|papan informasi|rambu|p3k|bendera|persiapan/.test(combined)) {
      return 'listrik_apd';
    }
    return 'lainnya';
  }

  // Primary category is MATERIAL — check item text first, then fallback to transaction text
  const checkText = (text: string): MaterialGroupId | null => {
    const q = text.toLowerCase();
    if (/\bsemen\b|portland|mortar|acian|\bnat\b|perekat|semen putih/.test(q)) {
      return 'semen';
    }
    if (/\bpasir\b|\bbatu\b|koral|kerikil|split|sirtu|uruk|urugan|tanah urug/.test(q)) {
      return 'pasir_batu';
    }
    if (/\bbata\b|batako|hebel|bata ringan|dinding bata/.test(q)) {
      return 'bata';
    }
    if (
      /\bbesi\b|\bbaja\b|galvalum|\breng\b|canal|hollow|spandek|genteng|\batap\b|plafon|plafond|palfond|gypsum|kawat|\bpaku\b|baut|sekrup/.test(
        q
      )
    ) {
      return 'besi_atap';
    }
    if (
      /\bkusen\b|\bpintu\b|\bjendela\b|aluminium|alumunium|\bkaca\b|\bram\b|engsel|\bkunci\b|grendel|handle|\bkayu\b|triplek|plywood|multiplek/.test(
        q
      )
    ) {
      return 'kusen_pintu';
    }
    if (
      /\bkeramik\b|\bgranit\b|\bubin\b|kloset|closet|\bpipa\b|paralon|\bkran\b|wastafel|tandon|septictank|sanitasi|floor drain/.test(
        q
      )
    ) {
      return 'keramik_sanitasi';
    }
    if (/\bcat\b|thinner|plamir|kuas|roller|amplas|waterproof|aquaproof|nodrop|no drop|pelapis|meni/.test(q)) {
      return 'cat';
    }
    if (/\bkabel\b|\blampu\b|saklar|stop kontak|mcb|\bapd\b|pelindung diri|helm|rompi|sepatu|papan informasi|rambu|p3k|bendera|persiapan/.test(q)) {
      return 'listrik_apd';
    }
    return null;
  };

  return checkText(itemUraian) || checkText(trxUraian) || 'material_lainnya';
}

export function extractBkuAnalysisRecords(transactions: Transaction[]): BkuItemAnalysisRecord[] {
  const records: BkuItemAnalysisRecord[] = [];

  transactions.forEach((trx) => {
    const trxCat = detectTransactionPrimaryCategory(trx);
    const trxBruto = Number(trx.totalBruto) || 0;
    const trxPajak = Number(trx.totalPajak) || 0;
    const trxNetto = Number(trx.totalNetto) || 0;
    const uraianBelanja = trx.uraianBelanja || '';
    const namaJenisBelanja = trx.namaJenisBelanja || 'Belanja';
    const items: TransactionItem[] =
      Array.isArray(trx.items) && trx.items.length > 0
        ? trx.items
        : [
            {
              id: `fallback-${trx.id}`,
              uraian: uraianBelanja || namaJenisBelanja,
              volume: 1,
              satuan: 'paket',
              hargaSatuan: trxBruto,
              jumlah: trxBruto,
            },
          ];

    const itemSum = items.reduce((acc, it) => acc + (Number(it.jumlah) || 0), 0);
    const denom = itemSum > 0 ? itemSum : trxBruto || 1;

    items.forEach((it, idx) => {
      const nilaiBruto = Number(it.jumlah) || 0;
      const ratio = nilaiBruto / denom;
      const nilaiPajakProp = Math.round(trxPajak * ratio);
      const nilaiNettoProp = Math.round(trxNetto * ratio);

      const lowerItem = (it.uraian || '').toLowerCase();
      let itemCat: PrimaryCostCategory = trxCat;
      if (
        trxCat !== 'UPAH' &&
        /^\s*(upah|ongkos\s+tukang|borongan)\b|\bupah\s+(tukang|pekerja|borongan|harian)\b|\bhok\b/.test(lowerItem)
      ) {
        itemCat = 'UPAH';
      }

      const materialGroupId = detectMaterialGroup(it.uraian || '', uraianBelanja, itemCat);
      const isBorongan =
        itemCat === 'UPAH' &&
        (/borong|paket|ls|borongan|pembongkaran|pembangunan|rehab/i.test(
          `${it.uraian || ''} ${uraianBelanja} ${it.satuan || ''}`
        ) ||
          !/hok|hari|orang/i.test(it.satuan || ''));

      records.push({
        id: `${trx.id}__${it.id || idx}`,
        transactionId: trx.id,
        nomorBukti: trx.nomorBukti || trx.nomorKwitansi || '-',
        nomorTransaksi: trx.nomorTransaksi || '-',
        tanggal: trx.tanggalTransaksi || '2026-01-01',
        vendorId: trx.vendorId || '',
        namaVendor: trx.namaVendor || '-',
        kegiatanId: trx.kegiatanId || 'umum',
        namaKegiatan: trx.namaKegiatan || 'Revitalisasi Umum',
        jenisBelanjaId: trx.jenisBelanjaId || '',
        namaJenisBelanja,
        uraianTransaksi: uraianBelanja,
        itemUraian: it.uraian || uraianBelanja,
        volume: Number(it.volume) || 0,
        satuan: (it.satuan || 'unit').trim(),
        hargaSatuan: Number(it.hargaSatuan) || 0,
        nilaiBruto,
        nilaiPajakProp,
        nilaiNettoProp,
        metodePembayaran: trx.metodePembayaran || 'TRANSFER',
        primaryCategory: itemCat,
        materialGroupId,
        isBorongan,
      });
    });
  });

  return records.sort((a, b) => (a.tanggal || '').localeCompare(b.tanggal || ''));
}

export function formatVolumeSummaryList(volumeByUnit: VolumeUnitSummary[]): string {
  if (!volumeByUnit || volumeByUnit.length === 0) return '-';
  return volumeByUnit
    .map((v) => {
      const num = Number.isInteger(v.totalVolume)
        ? v.totalVolume.toLocaleString('id-ID')
        : v.totalVolume.toLocaleString('id-ID', { maximumFractionDigits: 2 });
      return `${num} ${v.satuan}`;
    })
    .join(' · ');
}

function aggregateVolumesByUnit(records: BkuItemAnalysisRecord[]): VolumeUnitSummary[] {
  const unitMap: Record<string, { label: string; total: number }> = {};
  records.forEach((r) => {
    const rawUnit = (r.satuan || 'unit').trim();
    const key = rawUnit.toLowerCase();
    if (!unitMap[key]) {
      unitMap[key] = { label: rawUnit, total: 0 };
    }
    unitMap[key].total += r.volume;
  });
  return Object.values(unitMap)
    .map((u) => ({ satuan: u.label, totalVolume: u.total }))
    .sort((a, b) => b.totalVolume - a.totalVolume);
}

export function aggregateByMaterialGroup(
  records: BkuItemAnalysisRecord[],
  onlyMaterialCategory: boolean = true
): MaterialGroupAggregation[] {
  const scoped = onlyMaterialCategory
    ? records.filter((r) => r.primaryCategory === 'MATERIAL')
    : records;

  const grandTotal = scoped.reduce((acc, r) => acc + r.nilaiBruto, 0) || 1;
  const groups: Record<MaterialGroupId, BkuItemAnalysisRecord[]> = {} as any;

  scoped.forEach((r) => {
    if (!groups[r.materialGroupId]) groups[r.materialGroupId] = [];
    groups[r.materialGroupId].push(r);
  });

  return Object.entries(groups)
    .map(([groupId, recs]) => {
      const meta = MATERIAL_GROUP_META[groupId as MaterialGroupId] || MATERIAL_GROUP_META.material_lainnya;
      const totalBruto = recs.reduce((acc, r) => acc + r.nilaiBruto, 0);
      const totalPajak = recs.reduce((acc, r) => acc + r.nilaiPajakProp, 0);
      const totalNetto = recs.reduce((acc, r) => acc + r.nilaiNettoProp, 0);
      const trxSet = new Set(recs.map((r) => r.transactionId));
      const vendorSet = new Set(recs.map((r) => r.namaVendor));

      return {
        meta,
        itemCount: recs.length,
        transactionCount: trxSet.size,
        totalBruto,
        totalPajak,
        totalNetto,
        sharePct: Math.round((totalBruto / grandTotal) * 1000) / 10,
        volumeByUnit: aggregateVolumesByUnit(recs),
        vendors: Array.from(vendorSet),
        records: recs,
      };
    })
    .sort((a, b) => b.totalBruto - a.totalBruto);
}

function normalizeItemKey(uraian: string, satuan: string): string {
  const cleanName = uraian
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  const cleanUnit = satuan.toLowerCase().trim();
  return `${cleanName}__${cleanUnit}`;
}

export function aggregateBySpecificItem(records: BkuItemAnalysisRecord[]): ItemRollupAggregation[] {
  const map: Record<string, BkuItemAnalysisRecord[]> = {};

  records.forEach((r) => {
    const key = normalizeItemKey(r.itemUraian, r.satuan);
    if (!map[key]) map[key] = [];
    map[key].push(r);
  });

  return Object.entries(map)
    .map(([key, recs]) => {
      const first = recs[0];
      const totalVolume = recs.reduce((acc, r) => acc + r.volume, 0);
      const totalBruto = recs.reduce((acc, r) => acc + r.nilaiBruto, 0);
      const totalPajak = recs.reduce((acc, r) => acc + r.nilaiPajakProp, 0);
      const totalNetto = recs.reduce((acc, r) => acc + r.nilaiNettoProp, 0);
      const unitPrices = recs.map((r) => r.hargaSatuan).filter((p) => p > 0);
      const minHargaSatuan = unitPrices.length > 0 ? Math.min(...unitPrices) : 0;
      const maxHargaSatuan = unitPrices.length > 0 ? Math.max(...unitPrices) : 0;
      const avgHargaSatuan = totalVolume > 0 ? Math.round(totalBruto / totalVolume) : first.hargaSatuan;

      return {
        key,
        itemUraian: first.itemUraian,
        satuan: first.satuan,
        materialGroupId: first.materialGroupId,
        primaryCategory: first.primaryCategory,
        totalVolume,
        totalBruto,
        totalPajak,
        totalNetto,
        avgHargaSatuan,
        minHargaSatuan,
        maxHargaSatuan,
        occurrenceCount: recs.length,
        transactionCount: new Set(recs.map((r) => r.transactionId)).size,
        vendors: Array.from(new Set(recs.map((r) => r.namaVendor))),
        records: recs,
      };
    })
    .sort((a, b) => b.totalBruto - a.totalBruto);
}

export function aggregateLaborAndBorongan(records: BkuItemAnalysisRecord[]): LaborWorkSummary[] {
  const laborRecords = records.filter((r) => r.primaryCategory === 'UPAH');
  const map: Record<string, BkuItemAnalysisRecord[]> = {};

  laborRecords.forEach((r) => {
    const key = `${r.itemUraian.toLowerCase().trim()}__${r.satuan.toLowerCase().trim()}__${r.namaKegiatan.toLowerCase().trim()}`;
    if (!map[key]) map[key] = [];
    map[key].push(r);
  });

  return Object.entries(map)
    .map(([key, recs]) => {
      const first = recs[0];
      const totalVolume = recs.reduce((acc, r) => acc + r.volume, 0);
      const totalBruto = recs.reduce((acc, r) => acc + r.nilaiBruto, 0);
      const totalPajak = recs.reduce((acc, r) => acc + r.nilaiPajakProp, 0);
      const totalNetto = recs.reduce((acc, r) => acc + r.nilaiNettoProp, 0);
      const hargaSatuanRata = totalVolume > 0 ? Math.round(totalBruto / totalVolume) : first.hargaSatuan;

      return {
        key,
        uraianPekerjaan: first.itemUraian,
        namaKegiatan: first.namaKegiatan,
        satuan: first.satuan,
        isBorongan: recs.some((r) => r.isBorongan),
        totalVolume,
        hargaSatuanRata,
        totalBruto,
        totalPajak,
        totalNetto,
        transactionCount: new Set(recs.map((r) => r.transactionId)).size,
        mandorList: Array.from(new Set(recs.map((r) => r.namaVendor))),
        records: recs,
      };
    })
    .sort((a, b) => b.totalBruto - a.totalBruto);
}

export function aggregateProjectActivityMatrix(records: BkuItemAnalysisRecord[]): ProjectActivityCostMatrix[] {
  const map: Record<string, BkuItemAnalysisRecord[]> = {};

  records.forEach((r) => {
    const key = r.namaKegiatan || 'Revitalisasi Umum';
    if (!map[key]) map[key] = [];
    map[key].push(r);
  });

  return Object.entries(map)
    .map(([namaKegiatan, recs]) => {
      const first = recs[0];
      let totalMaterialBruto = 0;
      let totalUpahBruto = 0;
      let totalAlatJasaBruto = 0;
      let totalLainnyaBruto = 0;
      let totalPajak = 0;
      let totalNetto = 0;

      const matSubMap: Record<string, number> = {};
      const laborRecs: BkuItemAnalysisRecord[] = [];

      recs.forEach((r) => {
        totalPajak += r.nilaiPajakProp;
        totalNetto += r.nilaiNettoProp;
        if (r.primaryCategory === 'MATERIAL') {
          totalMaterialBruto += r.nilaiBruto;
          const groupLabel = MATERIAL_GROUP_META[r.materialGroupId]?.shortLabel || 'Material';
          matSubMap[groupLabel] = (matSubMap[groupLabel] || 0) + r.nilaiBruto;
        } else if (r.primaryCategory === 'UPAH') {
          totalUpahBruto += r.nilaiBruto;
          laborRecs.push(r);
        } else if (r.primaryCategory === 'JASA' || r.primaryCategory === 'SEWA_ALAT') {
          totalAlatJasaBruto += r.nilaiBruto;
        } else {
          totalLainnyaBruto += r.nilaiBruto;
        }
      });

      const totalBruto = totalMaterialBruto + totalUpahBruto + totalAlatJasaBruto + totalLainnyaBruto;
      const denom = totalBruto || 1;
      const materialPct = Math.round((totalMaterialBruto / denom) * 100);
      const upahPct = Math.round((totalUpahBruto / denom) * 100);
      const otherPct = Math.max(0, 100 - materialPct - upahPct);

      const topMaterials = Object.entries(matSubMap)
        .map(([label, amount]) => ({ label, amount }))
        .sort((a, b) => b.amount - a.amount);

      return {
        kegiatanId: first.kegiatanId,
        namaKegiatan,
        transactionCount: new Set(recs.map((r) => r.transactionId)).size,
        itemCount: recs.length,
        totalMaterialBruto,
        totalUpahBruto,
        totalAlatJasaBruto,
        totalLainnyaBruto,
        totalBruto,
        totalPajak,
        totalNetto,
        materialPct,
        upahPct,
        otherPct,
        topMaterials,
        laborVolumes: aggregateVolumesByUnit(laborRecs),
        records: recs,
      };
    })
    .sort((a, b) => b.totalBruto - a.totalBruto);
}

export function matchKeywordRecords(records: BkuItemAnalysisRecord[], keyword: string): BkuItemAnalysisRecord[] {
  const q = keyword.trim().toLowerCase();
  if (!q) return records;
  return records.filter(
    (r) =>
      r.itemUraian.toLowerCase().includes(q) ||
      r.uraianTransaksi.toLowerCase().includes(q) ||
      r.namaJenisBelanja.toLowerCase().includes(q) ||
      r.namaKegiatan.toLowerCase().includes(q) ||
      r.namaVendor.toLowerCase().includes(q) ||
      r.nomorBukti.toLowerCase().includes(q) ||
      MATERIAL_GROUP_META[r.materialGroupId].label.toLowerCase().includes(q)
  );
}
