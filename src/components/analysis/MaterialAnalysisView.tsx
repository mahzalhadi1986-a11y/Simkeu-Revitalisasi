import React, { useMemo, useState } from 'react';
import {
  Boxes,
  Search,
  Hammer,
  Package,
  Printer,
  FileSpreadsheet,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Layers,
  TrendingUp,
  Briefcase,
  CheckCircle2,
  X,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useApp } from '../../context/AppContext';
import { SpjBookNavbar } from '../common/SpjBookNavbar';
import { KopSurat } from '../common/KopSurat';
import { BudgetBalanceControlPanel } from '../common/BudgetBalanceControlPanel';
import { formatRupiah, formatDateShort, formatDateIndo } from '../../utils/formatters';
import {
  extractBkuAnalysisRecords,
  aggregateByMaterialGroup,
  aggregateBySpecificItem,
  aggregateLaborAndBorongan,
  aggregateProjectActivityMatrix,
  matchKeywordRecords,
  formatVolumeSummaryList,
  MATERIAL_GROUP_META,
  MaterialGroupId,
} from '../../utils/materialAnalysis';

type AnalysisTab = 'MATERIAL_GROUPS' | 'ITEM_ROLLUP' | 'LABOR_BORONGAN' | 'PROJECT_MATRIX';

const QUICK_KEYWORDS: { label: string; query: string }[] = [
  { label: 'Semua', query: '' },
  { label: 'Semen', query: 'semen' },
  { label: 'Pasir', query: 'pasir' },
  { label: 'Batu / Koral', query: 'batu' },
  { label: 'Bata Merah', query: 'bata' },
  { label: 'Keramik', query: 'keramik' },
  { label: 'Baja Ringan / Galvalum', query: 'galvalum' },
  { label: 'Plafon', query: 'plafon' },
  { label: 'Kusen / Pintu', query: 'kusen' },
  { label: 'Cat', query: 'cat' },
  { label: 'Upah', query: 'upah' },
  { label: 'Borongan', query: 'borong' },
];

export const MaterialAnalysisView: React.FC = () => {
  const { transactions, activities, vendors, schoolProfile, budgetBalanceReport, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<AnalysisTab>('MATERIAL_GROUPS');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('ALL');
  const [selectedActivity, setSelectedActivity] = useState('ALL');
  const [selectedVendor, setSelectedVendor] = useState('ALL');
  const [selectedGroupId, setSelectedGroupId] = useState<MaterialGroupId | 'ALL'>('ALL');
  const [expandedItemKeys, setExpandedItemKeys] = useState<Record<string, boolean>>({});
  const [expandedLaborKeys, setExpandedLaborKeys] = useState<Record<string, boolean>>({});

  const months = [
    { val: 'ALL', label: 'Semua Bulan TA 2026' },
    { val: '01', label: 'Januari 2026' },
    { val: '02', label: 'Februari 2026' },
    { val: '03', label: 'Maret 2026' },
    { val: '04', label: 'April 2026' },
    { val: '05', label: 'Mei 2026' },
    { val: '06', label: 'Juni 2026' },
    { val: '07', label: 'Juli 2026' },
    { val: '08', label: 'Agustus 2026' },
    { val: '09', label: 'September 2026' },
    { val: '10', label: 'Oktober 2026' },
    { val: '11', label: 'November 2026' },
    { val: '12', label: 'Desember 2026' },
  ];

  // Filter base transactions by period, activity, vendor
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (selectedMonth !== 'ALL') {
        const d = new Date(t.tanggalTransaksi);
        const m = String(d.getMonth() + 1).padStart(2, '0');
        if (m !== selectedMonth) return false;
      }
      if (selectedActivity !== 'ALL' && t.kegiatanId !== selectedActivity) {
        return false;
      }
      if (selectedVendor !== 'ALL' && t.vendorId !== selectedVendor) {
        return false;
      }
      return true;
    });
  }, [transactions, selectedMonth, selectedActivity, selectedVendor]);

  // All extracted BKU line items from filtered transactions
  const baseRecords = useMemo(() => {
    return extractBkuAnalysisRecords(filteredTransactions);
  }, [filteredTransactions]);

  // Apply keyword search & selected material group
  const activeRecords = useMemo(() => {
    let list = baseRecords;
    if (selectedGroupId !== 'ALL') {
      list = list.filter((r) => r.materialGroupId === selectedGroupId);
    }
    if (searchQuery.trim()) {
      list = matchKeywordRecords(list, searchQuery);
    }
    return list;
  }, [baseRecords, selectedGroupId, searchQuery]);

  // Material groups summary (always computed from baseRecords matching searchQuery so all group cards stay clickable)
  const recordsAfterKeywordOnly = useMemo(() => {
    return searchQuery.trim() ? matchKeywordRecords(baseRecords, searchQuery) : baseRecords;
  }, [baseRecords, searchQuery]);

  const materialGroups = useMemo(() => {
    return aggregateByMaterialGroup(recordsAfterKeywordOnly, true);
  }, [recordsAfterKeywordOnly]);

  // Specific item rollups
  const itemRollups = useMemo(() => {
    return aggregateBySpecificItem(activeRecords);
  }, [activeRecords]);

  // Labor & Borongan summary
  const laborSummaries = useMemo(() => {
    return aggregateLaborAndBorongan(activeRecords);
  }, [activeRecords]);

  // Project/Activity cost matrix
  const projectMatrix = useMemo(() => {
    return aggregateProjectActivityMatrix(activeRecords);
  }, [activeRecords]);

  // Global KPI stats (for current period/activity/vendor filter)
  const globalStats = useMemo(() => {
    let totalMaterialBruto = 0;
    let totalMaterialNetto = 0;
    let totalUpahBruto = 0;
    let totalUpahNetto = 0;
    let totalJasaAlatBruto = 0;
    let totalBrutoAll = 0;
    let totalNettoAll = 0;

    const materialTrxSet = new Set<string>();
    const laborTrxSet = new Set<string>();
    const laborVolumeByUnit: Record<string, { satuan: string; totalVolume: number }> = {};

    baseRecords.forEach((r) => {
      totalBrutoAll += r.nilaiBruto;
      totalNettoAll += r.nilaiNettoProp;
      if (r.primaryCategory === 'MATERIAL') {
        totalMaterialBruto += r.nilaiBruto;
        totalMaterialNetto += r.nilaiNettoProp;
        materialTrxSet.add(r.transactionId);
      } else if (r.primaryCategory === 'UPAH') {
        totalUpahBruto += r.nilaiBruto;
        totalUpahNetto += r.nilaiNettoProp;
        laborTrxSet.add(r.transactionId);
        const unitKey = (r.satuan || 'unit').toLowerCase();
        if (!laborVolumeByUnit[unitKey]) {
          laborVolumeByUnit[unitKey] = { satuan: r.satuan || 'unit', totalVolume: 0 };
        }
        laborVolumeByUnit[unitKey].totalVolume += r.volume;
      } else {
        totalJasaAlatBruto += r.nilaiBruto;
      }
    });

    const denom = totalBrutoAll || 1;
    return {
      totalMaterialBruto,
      totalMaterialNetto,
      materialPct: Math.round((totalMaterialBruto / denom) * 1000) / 10,
      materialTrxCount: materialTrxSet.size,
      totalUpahBruto,
      totalUpahNetto,
      upahPct: Math.round((totalUpahBruto / denom) * 1000) / 10,
      laborTrxCount: laborTrxSet.size,
      laborVolumes: Object.values(laborVolumeByUnit),
      totalJasaAlatBruto,
      jasaAlatPct: Math.round((totalJasaAlatBruto / denom) * 1000) / 10,
      totalBrutoAll,
      totalNettoAll,
      totalTrxAll: filteredTransactions.length,
    };
  }, [baseRecords, filteredTransactions.length]);

  // Keyword / Selected Group Accumulation Banner Stats
  const focusedAccumulation = useMemo(() => {
    const hasFilter = searchQuery.trim().length > 0 || selectedGroupId !== 'ALL';
    if (!hasFilter) return null;

    const totalBruto = activeRecords.reduce((acc, r) => acc + r.nilaiBruto, 0);
    const totalPajak = activeRecords.reduce((acc, r) => acc + r.nilaiPajakProp, 0);
    const totalNetto = activeRecords.reduce((acc, r) => acc + r.nilaiNettoProp, 0);
    const trxCount = new Set(activeRecords.map((r) => r.transactionId)).size;
    const vendorList = Array.from(new Set(activeRecords.map((r) => r.namaVendor)));

    const unitMap: Record<string, { satuan: string; totalVolume: number }> = {};
    activeRecords.forEach((r) => {
      const k = r.satuan.toLowerCase();
      if (!unitMap[k]) unitMap[k] = { satuan: r.satuan, totalVolume: 0 };
      unitMap[k].totalVolume += r.volume;
    });
    const volumes = Object.values(unitMap);
    const singleUnit = volumes.length === 1 ? volumes[0] : null;
    const avgPrice =
      singleUnit && singleUnit.totalVolume > 0 ? Math.round(totalBruto / singleUnit.totalVolume) : 0;

    const labelParts: string[] = [];
    if (selectedGroupId !== 'ALL') {
      labelParts.push(MATERIAL_GROUP_META[selectedGroupId].label);
    }
    if (searchQuery.trim()) {
      labelParts.push(`"${searchQuery.trim()}"`);
    }

    return {
      title: labelParts.join(' · '),
      totalBruto,
      totalPajak,
      totalNetto,
      itemCount: activeRecords.length,
      trxCount,
      vendorList,
      volumes,
      avgPrice,
      singleUnitSatuan: singleUnit?.satuan || '',
    };
  }, [activeRecords, searchQuery, selectedGroupId]);

  const toggleItemExpand = (key: string) => {
    setExpandedItemKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleLaborExpand = (key: string) => {
    setExpandedLaborKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedMonth('ALL');
    setSelectedActivity('ALL');
    setSelectedVendor('ALL');
    setSelectedGroupId('ALL');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const schoolClean = schoolProfile.namaSekolah.replace(/[^a-zA-Z0-9]/g, '_');

    // Sheet 1: Ringkasan Jenis Belanja Bahan
    const sheet1Data = materialGroups.map((g, idx) => ({
      No: idx + 1,
      'Kelompok Jenis Bahan': g.meta.label,
      'Jumlah Item': g.itemCount,
      'Jumlah Nota BKU': g.transactionCount,
      'Akumulasi Volume': formatVolumeSummaryList(g.volumeByUnit),
      'Akumulasi Nilai Bruto (Rp)': g.totalBruto,
      'Porsi Material (%)': `${g.sharePct}%`,
      'Estimasi Netto BKU (Rp)': g.totalNetto,
      'Daftar Penyedia': g.vendors.join('; '),
    }));
    const ws1 = XLSX.utils.json_to_sheet(sheet1Data);
    ws1['!cols'] = [
      { wch: 5 },
      { wch: 32 },
      { wch: 12 },
      { wch: 15 },
      { wch: 24 },
      { wch: 22 },
      { wch: 15 },
      { wch: 22 },
      { wch: 36 },
    ];
    XLSX.utils.book_append_sheet(wb, ws1, 'Jenis Bahan Material');

    // Sheet 2: Akumulasi Per Item Bahan (Grouped by Item & Satuan)
    const sheet2Data = itemRollups.map((it, idx) => ({
      No: idx + 1,
      'Nama Bahan / Uraian Item': it.itemUraian,
      'Kategori Bahan': MATERIAL_GROUP_META[it.materialGroupId]?.shortLabel || 'Material',
      'Total Volume': it.totalVolume,
      Satuan: it.satuan,
      'Harga Rata-Rata (Rp)': it.avgHargaSatuan,
      'Total Nilai Bruto (Rp)': it.totalBruto,
      'Estimasi Netto BKU (Rp)': it.totalNetto,
      'Jml Transaksi BKU': it.transactionCount,
      Penyedia: it.vendors.join('; '),
    }));
    const ws2 = XLSX.utils.json_to_sheet(sheet2Data);
    ws2['!cols'] = [
      { wch: 5 },
      { wch: 42 },
      { wch: 22 },
      { wch: 14 },
      { wch: 12 },
      { wch: 18 },
      { wch: 20 },
      { wch: 20 },
      { wch: 15 },
      { wch: 34 },
    ];
    XLSX.utils.book_append_sheet(wb, ws2, 'Akumulasi Item BKU');

    // Sheet 3: Analisis Upah Tenaga Kerja & Borongan Pekerjaan
    const sheet3Data = laborSummaries.map((lb, idx) => ({
      No: idx + 1,
      'Jenis Upah': lb.isBorongan ? 'Upah Borongan / Paket' : 'Upah Harian / HOK',
      'Uraian Pekerjaan / Upah': lb.uraianPekerjaan,
      'Kegiatan / Proyek': lb.namaKegiatan,
      'Volume Tercatat BKU': lb.totalVolume,
      Satuan: lb.satuan,
      'Tarif Rata-Rata (Rp)': lb.hargaSatuanRata,
      'Akumulasi Nilai Upah (Rp)': lb.totalBruto,
      'No. Bukti BKU': lb.records.map((r) => r.nomorBukti).join(', '),
      'Mandor / Kelompok Kerja': lb.mandorList.join('; '),
    }));
    const ws3 = XLSX.utils.json_to_sheet(sheet3Data);
    ws3['!cols'] = [
      { wch: 5 },
      { wch: 22 },
      { wch: 42 },
      { wch: 32 },
      { wch: 18 },
      { wch: 12 },
      { wch: 18 },
      { wch: 22 },
      { wch: 26 },
      { wch: 30 },
    ];
    XLSX.utils.book_append_sheet(wb, ws3, 'Upah & Borongan BKU');

    // Sheet 4: Matriks Material vs Upah per Kegiatan Pekerjaan
    const sheet4Data = projectMatrix.map((pm, idx) => ({
      No: idx + 1,
      'Kegiatan / Borongan Pekerjaan': pm.namaKegiatan,
      'Jml Transaksi': pm.transactionCount,
      'Belanja Material (Rp)': pm.totalMaterialBruto,
      'Porsi Material (%)': `${pm.materialPct}%`,
      'Upah & Borongan (Rp)': pm.totalUpahBruto,
      'Porsi Upah (%)': `${pm.upahPct}%`,
      'Volume Upah Tercatat': formatVolumeSummaryList(pm.laborVolumes),
      'Jasa & Lainnya (Rp)': pm.totalAlatJasaBruto + pm.totalLainnyaBruto,
      'Total Realisasi Bruto (Rp)': pm.totalBruto,
      'Total Netto BKU (Rp)': pm.totalNetto,
    }));
    const ws4 = XLSX.utils.json_to_sheet(sheet4Data);
    ws4['!cols'] = [
      { wch: 5 },
      { wch: 38 },
      { wch: 13 },
      { wch: 20 },
      { wch: 15 },
      { wch: 20 },
      { wch: 14 },
      { wch: 22 },
      { wch: 20 },
      { wch: 22 },
      { wch: 22 },
    ];
    XLSX.utils.book_append_sheet(wb, ws4, 'Matriks Per Pekerjaan');

    // Sheet 5: Kontrol Keseimbangan Anggaran (Material 65% : Upah Maks 35%)
    const b = budgetBalanceReport;
    const sheet5Data = [
      {
        Komponen: 'Seluruh Anggaran (Basis Pagu)',
        'Nilai (Rp)': b.totalAnggaran,
        'Porsi Aktual (%)': '100%',
        'Ketentuan Batas / Target (%)': '100%',
        'Sisa / Selisih Plafon (Rp)': b.sisaAnggaranRp,
        Status: b.anggaranSourceLabel,
      },
      {
        Komponen: `Belanja Bahan Material (Target ${b.targetMaterialPct}%)`,
        'Nilai (Rp)': b.realisasiMaterialBruto,
        'Porsi Aktual (%)': `${b.materialTerhadapAnggaranPct}%`,
        'Ketentuan Batas / Target (%)': `Target ${b.targetMaterialPct}% (${formatRupiah(b.targetMaterialRp, false)})`,
        'Sisa / Selisih Plafon (Rp)': b.sisaTargetMaterialRp,
        Status:
          b.materialTerhadapAnggaranPct >= b.targetMaterialPct
            ? 'Target Tercapai'
            : `Sisa alokasi material ${formatRupiah(b.sisaTargetMaterialRp, false)}`,
      },
      {
        Komponen: `Upah Tukang & Borongan (Maks. ${b.maxUpahPct}%)`,
        'Nilai (Rp)': b.realisasiUpahBruto,
        'Porsi Aktual (%)': `${b.upahTerhadapAnggaranPct}%`,
        'Ketentuan Batas / Target (%)': `Maksimal ${b.maxUpahPct}% (${formatRupiah(b.batasMaksUpahRp, false)})`,
        'Sisa / Selisih Plafon (Rp)': b.sisaPlafonUpahRp,
        Status: b.statusLabel,
      },
      {
        Komponen: 'Jasa Teknis, Sewa Alat & Admin',
        'Nilai (Rp)': b.realisasiLainnyaBruto,
        'Porsi Aktual (%)': `${b.lainnyaTerhadapAnggaranPct}%`,
        'Ketentuan Batas / Target (%)': 'Pendukung',
        'Sisa / Selisih Plafon (Rp)': 0,
        Status: '-',
      },
    ];
    const ws5 = XLSX.utils.json_to_sheet(sheet5Data);
    ws5['!cols'] = [{ wch: 38 }, { wch: 20 }, { wch: 16 }, { wch: 32 }, { wch: 24 }, { wch: 34 }];
    XLSX.utils.book_append_sheet(wb, ws5, `Kontrol Keseimbangan ${b.targetMaterialPct}-${b.maxUpahPct}`);

    XLSX.writeFile(wb, `Analisis_Material_Upah_BKU_${schoolClean}_2026.xlsx`);
    showToast(`Dokumen Excel Analisis Material, Upah & Kontrol ${b.targetMaterialPct}:${b.maxUpahPct} (5 Sheet) berhasil diunduh`);
  };

  const activePeriodLabel = months.find((m) => m.val === selectedMonth)?.label || 'Semua Bulan TA 2026';

  return (
    <div className="space-y-6 pb-12 print:space-y-0 print:pb-0">
      {/* Screen Controls */}
      <div className="print:hidden space-y-5">
        <SpjBookNavbar activeTab="analysis" />

        {/* Header */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Boxes className="w-5 h-5 text-emerald-700" />
              <span>Analisis Pembelanjaan Material & Upah Borongan (BKU)</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Akumulasi otomatis belanja bahan bangunan (seperti semen, pasir, keramik, baja ringan) dan upah tenaga
              kerja/borongan sesuai volume yang tercatat di BKU.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold transition-all shadow-2xs"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span>Unduh Excel Analisis</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-black text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              <span>Cetak Laporan (A4)</span>
            </button>
          </div>
        </div>

        {/* 4 Global KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-800">
              <span>AKUMULASI BELANJA MATERIAL</span>
              <Package className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-black text-slate-900 mt-1.5 font-mono">
              {formatRupiah(globalStats.totalMaterialBruto)}
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-600">
              <span>{globalStats.materialTrxCount} nota BKU · Porsi {globalStats.materialPct}%</span>
              <span className="font-semibold text-emerald-700">Netto {formatRupiah(globalStats.totalMaterialNetto, false)}</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-amber-200 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-amber-800">
              <span>UPAH TENAGA & BORONGAN</span>
              <Hammer className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-xl font-black text-slate-900 mt-1.5 font-mono">
              {formatRupiah(globalStats.totalUpahBruto)}
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-600">
              <span>{globalStats.laborTrxCount} nota BKU · Porsi {globalStats.upahPct}%</span>
              <span className="font-semibold text-amber-800 truncate max-w-[140px]" title={formatVolumeSummaryList(globalStats.laborVolumes)}>
                Vol: {formatVolumeSummaryList(globalStats.laborVolumes)}
              </span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-blue-200 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-blue-800">
              <span>JASA TEKNIS, ALAT & ADMIN</span>
              <Briefcase className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-xl font-black text-slate-900 mt-1.5 font-mono">
              {formatRupiah(globalStats.totalJasaAlatBruto)}
            </div>
            <div className="mt-1.5 text-[11px] text-slate-600">
              Porsi {globalStats.jasaAlatPct}% (Perencana, Pengawas, Sewa Alat, dll.)
            </div>
          </div>

          <div className="bg-slate-900 text-white p-4 rounded-xl border border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-300">
              <span>TOTAL REALISASI BKU</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl font-black text-white mt-1.5 font-mono">
              {formatRupiah(globalStats.totalBrutoAll)}
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-300">
              <span>{globalStats.totalTrxAll} Transaksi Tercatat</span>
              <span className="font-mono text-emerald-300">Netto {formatRupiah(globalStats.totalNettoAll, false)}</span>
            </div>
          </div>
        </div>

        {/* Kontrol Keseimbangan Anggaran (Material 65% vs Upah Maks. 35%) */}
        <BudgetBalanceControlPanel />

        {/* Search, Quick Keyword Chips & Dropdown Filters */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 text-xs">
            {/* Keyword Search */}
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari bahan atau pekerjaan (contoh: semen, pasir, keramik, upah, borongan)..."
                className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
                  title="Hapus kata kunci"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Month Filter */}
            <div className="md:col-span-2">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                {months.map((m) => (
                  <option key={m.val} value={m.val}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Activity / Work Package Filter */}
            <div className="md:col-span-3">
              <select
                value={selectedActivity}
                onChange={(e) => setSelectedActivity(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="ALL">Semua Pekerjaan / Kegiatan</option>
                {activities.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nama}
                  </option>
                ))}
              </select>
            </div>

            {/* Vendor Filter */}
            <div className="md:col-span-2">
              <select
                value={selectedVendor}
                onChange={(e) => setSelectedVendor(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="ALL">Semua Penyedia</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.namaToko}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Keyword Chips */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-bold text-slate-500 mr-1">Filter Cepat Bahan / Upah:</span>
            {QUICK_KEYWORDS.map((chip) => {
              const isSelected = searchQuery.toLowerCase() === chip.query.toLowerCase() && (chip.query !== '' || selectedGroupId === 'ALL');
              return (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => {
                    setSearchQuery(chip.query);
                    if (chip.query === '') setSelectedGroupId('ALL');
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-all ${
                    isSelected
                      ? 'bg-emerald-700 text-white border-emerald-800 shadow-2xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-900'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
            {(searchQuery || selectedGroupId !== 'ALL' || selectedMonth !== 'ALL' || selectedActivity !== 'ALL' || selectedVendor !== 'ALL') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>
        </div>

        {/* Focused Keyword / Category Accumulation Banner */}
        {focusedAccumulation && (
          <div className="bg-emerald-950 text-white rounded-xl p-4 sm:p-5 border border-emerald-700 shadow-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Hasil Akumulasi Belanja BKU untuk: {focusedAccumulation.title}</span>
                </div>
                <div className="mt-1 text-2xl sm:text-3xl font-black font-mono text-white">
                  {formatRupiah(focusedAccumulation.totalBruto)}
                </div>
                <div className="text-xs text-emerald-200 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>
                    Estimasi Netto BKU: <strong className="text-white font-mono">{formatRupiah(focusedAccumulation.totalNetto)}</strong>
                  </span>
                  <span>
                    Porsi Pajak: <strong className="text-amber-300 font-mono">{formatRupiah(focusedAccumulation.totalPajak)}</strong>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-emerald-900/60 p-3 rounded-lg border border-emerald-700/70">
                <div>
                  <div className="text-[10px] uppercase text-emerald-300 font-semibold">Total Volume BKU</div>
                  <div className="font-bold text-white text-sm mt-0.5">
                    {formatVolumeSummaryList(focusedAccumulation.volumes)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-emerald-300 font-semibold">Transaksi / Item</div>
                  <div className="font-bold text-white text-sm mt-0.5">
                    {focusedAccumulation.trxCount} Nota · {focusedAccumulation.itemCount} Item
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <div className="text-[10px] uppercase text-emerald-300 font-semibold">
                    {focusedAccumulation.avgPrice > 0 ? 'Harga Rata-Rata' : 'Penyedia Terlibat'}
                  </div>
                  <div className="font-bold text-emerald-200 text-sm mt-0.5 truncate" title={focusedAccumulation.vendorList.join(', ')}>
                    {focusedAccumulation.avgPrice > 0
                      ? `${formatRupiah(focusedAccumulation.avgPrice)} / ${focusedAccumulation.singleUnitSatuan}`
                      : `${focusedAccumulation.vendorList.length} Rekanan`}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Analysis Mode Tabs */}
        <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('MATERIAL_GROUPS')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-semibold transition-all ${
              activeTab === 'MATERIAL_GROUPS'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4 text-emerald-500" />
            <span>1. Per Jenis Belanja Bahan</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-800/10 text-[10px] font-mono">
              {materialGroups.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ITEM_ROLLUP')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-semibold transition-all ${
              activeTab === 'ITEM_ROLLUP'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Package className="w-4 h-4 text-sky-500" />
            <span>2. Akumulasi Item & Volume BKU</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-800/10 text-[10px] font-mono">
              {itemRollups.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('LABOR_BORONGAN')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-semibold transition-all ${
              activeTab === 'LABOR_BORONGAN'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Hammer className="w-4 h-4 text-amber-500" />
            <span>3. Upah & Borongan Pekerjaan</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-800/10 text-[10px] font-mono">
              {laborSummaries.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('PROJECT_MATRIX')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-semibold transition-all ${
              activeTab === 'PROJECT_MATRIX'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-4 h-4 text-indigo-500" />
            <span>4. Material vs Upah per Pekerjaan</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-800/10 text-[10px] font-mono">
              {projectMatrix.length}
            </span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          PRINTABLE / MAIN ANALYSIS SHEET
         ===================================================================== */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 print:border-none print:shadow-none print:p-0 space-y-6">
        {/* Kop Surat + Ringkasan Kontrol 65:35 hanya muncul saat cetak agar layar tetap ringkas */}
        <div className="hidden print:block space-y-3">
          <KopSurat
            schoolProfile={schoolProfile}
            documentTitle="ANALISIS PEMBELANJAAN MATERIAL, BAHAN & UPAH BORONGAN"
            documentSubtitle={`Sumber Data: Buku Kas Umum (BKU) · Periode: ${activePeriodLabel}`}
          />
          <div className="border border-slate-900 p-2.5 text-[10px]">
            <div className="font-bold uppercase mb-1">
              Kontrol Keseimbangan Anggaran (Target Material {budgetBalanceReport.targetMaterialPct}% : Batas Maks. Upah Tukang {budgetBalanceReport.maxUpahPct}%)
            </div>
            <div className="grid grid-cols-4 gap-2">
              <div>
                <div>Seluruh Anggaran:</div>
                <div className="font-bold font-mono">{formatRupiah(budgetBalanceReport.totalAnggaran)}</div>
              </div>
              <div>
                <div>Material ({budgetBalanceReport.materialTerhadapAnggaranPct}% / {budgetBalanceReport.targetMaterialPct}%):</div>
                <div className="font-bold font-mono">{formatRupiah(budgetBalanceReport.realisasiMaterialBruto)}</div>
              </div>
              <div>
                <div>Upah Tukang ({budgetBalanceReport.upahTerhadapAnggaranPct}% / Maks {budgetBalanceReport.maxUpahPct}%):</div>
                <div className="font-bold font-mono">{formatRupiah(budgetBalanceReport.realisasiUpahBruto)}</div>
              </div>
              <div>
                <div>Status Keseimbangan:</div>
                <div className="font-bold">{budgetBalanceReport.statusLabel}</div>
              </div>
            </div>
          </div>
        </div>

        {/* TAB 1: ANALISIS PER JENIS BELANJA BAHAN */}
        {activeTab === 'MATERIAL_GROUPS' && (
          <div className="space-y-6">
            {/* Clickable Material Group Cards (Screen only) */}
            <div className="print:hidden">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900">
                  Klik Kelompok Bahan untuk Melihat Rincian Item & Transaksi BKU:
                </h2>
                {selectedGroupId !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => setSelectedGroupId('ALL')}
                    className="text-xs font-bold text-emerald-700 hover:underline"
                  >
                    Tampilkan Semua Kelompok Bahan
                  </button>
                )}
              </div>

              {materialGroups.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-300 rounded-xl">
                  Tidak ada data pembelanjaan material yang cocok dengan filter saat ini.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {materialGroups.map((g) => {
                    const isSelected = selectedGroupId === g.meta.id;
                    return (
                      <button
                        key={g.meta.id}
                        type="button"
                        onClick={() => setSelectedGroupId(isSelected ? 'ALL' : g.meta.id)}
                        className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-500/30 shadow-sm'
                            : 'bg-white border-slate-200 hover:border-emerald-400 hover:bg-slate-50/70'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${g.meta.badgeClass}`}>
                              {g.meta.shortLabel}
                            </span>
                            <span className="text-[11px] font-mono font-bold text-slate-500">
                              {g.sharePct}%
                            </span>
                          </div>
                          <div className="text-lg font-black text-slate-950 font-mono mt-2">
                            {formatRupiah(g.totalBruto)}
                          </div>
                          <div className="text-[11px] text-slate-600 mt-0.5">
                            Vol: <strong className="text-slate-900">{formatVolumeSummaryList(g.volumeByUnit)}</strong>
                          </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-100">
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mb-1.5">
                            <div
                              className="bg-emerald-600 h-full rounded-full"
                              style={{ width: `${Math.min(100, Math.max(4, g.sharePct))}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-slate-500">
                            <span>{g.transactionCount} Nota BKU · {g.itemCount} Item</span>
                            <span className="truncate max-w-[140px]">{g.vendors[0]}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Tabel Rekapitulasi Jenis Belanja Bahan (Printable + Screen) */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">
                Tabel Akumulasi Belanja per Jenis Bahan Bangunan
              </h3>
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border border-slate-300 print:border-slate-900 border-collapse">
                  <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-300 print:border-slate-900">
                    <tr>
                      <th className="py-2 px-2 text-center w-9 border-r border-slate-300 print:border-slate-900">No</th>
                      <th className="py-2 px-2.5 border-r border-slate-300 print:border-slate-900">Jenis Belanja Bahan</th>
                      <th className="py-2 px-2 text-center border-r border-slate-300 print:border-slate-900">Nota / Item</th>
                      <th className="py-2 px-2.5 border-r border-slate-300 print:border-slate-900">Akumulasi Volume BKU</th>
                      <th className="py-2 px-2.5 text-right border-r border-slate-300 print:border-slate-900">Nilai Bruto (Rp)</th>
                      <th className="py-2 px-2 text-center border-r border-slate-300 print:border-slate-900">Porsi (%)</th>
                      <th className="py-2 px-2.5 text-right">Estimasi Netto BKU (Rp)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 print:divide-slate-900">
                    {materialGroups.map((g, idx) => (
                      <tr
                        key={g.meta.id}
                        className={`hover:bg-slate-50 ${selectedGroupId === g.meta.id ? 'bg-emerald-50/70' : ''}`}
                      >
                        <td className="py-2 px-2 text-center border-r border-slate-200 print:border-slate-900">{idx + 1}</td>
                        <td className="py-2 px-2.5 border-r border-slate-200 print:border-slate-900">
                          <div className="font-bold text-slate-900">{g.meta.label}</div>
                          <div className="text-[10px] text-slate-500">{g.vendors.join(', ')}</div>
                        </td>
                        <td className="py-2 px-2 text-center border-r border-slate-200 print:border-slate-900">
                          {g.transactionCount} BKU / {g.itemCount} item
                        </td>
                        <td className="py-2 px-2.5 font-medium text-slate-800 border-r border-slate-200 print:border-slate-900">
                          {formatVolumeSummaryList(g.volumeByUnit)}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono font-bold text-slate-900 border-r border-slate-200 print:border-slate-900">
                          {formatRupiah(g.totalBruto, false)}
                        </td>
                        <td className="py-2 px-2 text-center font-mono border-r border-slate-200 print:border-slate-900">
                          {g.sharePct}%
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono font-semibold text-emerald-800">
                          {formatRupiah(g.totalNetto, false)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  {materialGroups.length > 0 && (
                    <tfoot className="bg-slate-100 font-bold text-slate-950 border-t-2 border-slate-400 print:border-slate-900">
                      <tr>
                        <td colSpan={4} className="py-2 px-2.5 text-right uppercase border-r border-slate-300 print:border-slate-900">
                          Total Pembelanjaan Material & Bahan:
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono border-r border-slate-300 print:border-slate-900">
                          {formatRupiah(materialGroups.reduce((a, g) => a + g.totalBruto, 0), false)}
                        </td>
                        <td className="py-2 px-2 text-center font-mono border-r border-slate-300 print:border-slate-900">100%</td>
                        <td className="py-2 px-2.5 text-right font-mono text-emerald-800">
                          {formatRupiah(materialGroups.reduce((a, g) => a + g.totalNetto, 0), false)}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>

            {/* Detail Item BKU per Filter Saat Ini */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">
                Rincian Item Belanja Bahan Tercatat di BKU ({activeRecords.length} Baris Item)
              </h3>
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border border-slate-300 print:border-slate-900 border-collapse">
                  <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-300 print:border-slate-900">
                    <tr>
                      <th className="py-2 px-2 text-center w-8 border-r border-slate-300 print:border-slate-900">No</th>
                      <th className="py-2 px-2 whitespace-nowrap border-r border-slate-300 print:border-slate-900">No. Bukti & Tgl BKU</th>
                      <th className="py-2 px-2.5 border-r border-slate-300 print:border-slate-900">Nama Bahan / Uraian Item</th>
                      <th className="py-2 px-2 border-r border-slate-300 print:border-slate-900">Penyedia & Pekerjaan</th>
                      <th className="py-2 px-2 text-right border-r border-slate-300 print:border-slate-900">Volume</th>
                      <th className="py-2 px-2 text-right border-r border-slate-300 print:border-slate-900">Harga Satuan</th>
                      <th className="py-2 px-2.5 text-right">Jumlah Nilai (Rp)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 print:divide-slate-900">
                    {activeRecords.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-400">
                          Tidak ada item transaksi yang cocok.
                        </td>
                      </tr>
                    ) : (
                      activeRecords.map((r, idx) => (
                        <tr key={r.id} className="hover:bg-slate-50">
                          <td className="py-1.5 px-2 text-center border-r border-slate-200 print:border-slate-900">{idx + 1}</td>
                          <td className="py-1.5 px-2 whitespace-nowrap border-r border-slate-200 print:border-slate-900">
                            <div className="font-mono font-bold text-slate-900">{r.nomorBukti}</div>
                            <div className="text-[10px] text-slate-500">{formatDateShort(r.tanggal)}</div>
                          </td>
                          <td className="py-1.5 px-2.5 border-r border-slate-200 print:border-slate-900">
                            <div className="font-semibold text-slate-900">{r.itemUraian}</div>
                            <span
                              className={`inline-block mt-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold border ${
                                MATERIAL_GROUP_META[r.materialGroupId].badgeClass
                              }`}
                            >
                              {MATERIAL_GROUP_META[r.materialGroupId].shortLabel}
                            </span>
                          </td>
                          <td className="py-1.5 px-2 border-r border-slate-200 print:border-slate-900">
                            <div className="font-medium text-slate-800">{r.namaVendor}</div>
                            <div className="text-[10px] text-slate-500 truncate max-w-[200px]" title={r.namaKegiatan}>
                              {r.namaKegiatan}
                            </div>
                          </td>
                          <td className="py-1.5 px-2 text-right font-mono font-bold text-slate-900 border-r border-slate-200 print:border-slate-900 whitespace-nowrap">
                            {r.volume.toLocaleString('id-ID')} {r.satuan}
                          </td>
                          <td className="py-1.5 px-2 text-right font-mono text-slate-700 border-r border-slate-200 print:border-slate-900 whitespace-nowrap">
                            {formatRupiah(r.hargaSatuan, false)}
                          </td>
                          <td className="py-1.5 px-2.5 text-right font-mono font-bold text-slate-950 whitespace-nowrap">
                            {formatRupiah(r.nilaiBruto, false)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {activeRecords.length > 0 && (
                    <tfoot className="bg-slate-100 font-bold text-slate-950 border-t-2 border-slate-400 print:border-slate-900">
                      <tr>
                        <td colSpan={6} className="py-2 px-2.5 text-right uppercase border-r border-slate-300 print:border-slate-900">
                          Akumulasi Total ({activeRecords.length} Item):
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono text-emerald-900">
                          {formatRupiah(activeRecords.reduce((a, r) => a + r.nilaiBruto, 0))}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AKUMULASI ITEM & VOLUME BKU */}
        {activeTab === 'ITEM_ROLLUP' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Akumulasi Total per Nama Barang / Bahan & Volume (Digabung dari Seluruh Transaksi BKU)
              </h2>
              <p className="text-xs text-slate-500">
                Item dengan nama dan satuan yang sama (misalnya Semen Portland dari beberapa nota pembelian) digabungkan
                otomatis untuk menampilkan total volume dan akumulasi nilai belanjanya. Klik baris untuk melihat rincian bukti BKU.
              </p>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border border-slate-300 print:border-slate-900 border-collapse">
                <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-300 print:border-slate-900">
                  <tr>
                    <th className="py-2 px-2 text-center w-9 border-r border-slate-300 print:border-slate-900">No</th>
                    <th className="py-2 px-2.5 border-r border-slate-300 print:border-slate-900">Uraian Bahan / Pekerjaan</th>
                    <th className="py-2 px-2 border-r border-slate-300 print:border-slate-900">Kelompok</th>
                    <th className="py-2 px-2 text-right border-r border-slate-300 print:border-slate-900">Total Volume</th>
                    <th className="py-2 px-2 text-right border-r border-slate-300 print:border-slate-900">Harga Rata-Rata</th>
                    <th className="py-2 px-2 text-center border-r border-slate-300 print:border-slate-900">Frekuensi BKU</th>
                    <th className="py-2 px-2.5 text-right">Akumulasi Nilai (Rp)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 print:divide-slate-900">
                  {itemRollups.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        Tidak ada data item pada filter ini.
                      </td>
                    </tr>
                  ) : (
                    itemRollups.map((item, idx) => {
                      const isExpanded = !!expandedItemKeys[item.key];
                      const groupMeta = MATERIAL_GROUP_META[item.materialGroupId];
                      return (
                        <React.Fragment key={item.key}>
                          <tr
                            onClick={() => toggleItemExpand(item.key)}
                            className="hover:bg-emerald-50/40 cursor-pointer transition-colors"
                          >
                            <td className="py-2 px-2 text-center border-r border-slate-200 print:border-slate-900">
                              <span className="inline-flex items-center gap-1">
                                <span className="print:hidden text-slate-400">
                                  {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                </span>
                                {idx + 1}
                              </span>
                            </td>
                            <td className="py-2 px-2.5 border-r border-slate-200 print:border-slate-900">
                              <div className="font-bold text-slate-900">{item.itemUraian}</div>
                              <div className="text-[10px] text-slate-500">{item.vendors.join(', ')}</div>
                            </td>
                            <td className="py-2 px-2 border-r border-slate-200 print:border-slate-900">
                              <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold border ${groupMeta.badgeClass}`}>
                                {groupMeta.shortLabel}
                              </span>
                            </td>
                            <td className="py-2 px-2 text-right font-mono font-bold text-slate-900 border-r border-slate-200 print:border-slate-900 whitespace-nowrap">
                              {item.totalVolume.toLocaleString('id-ID')} {item.satuan}
                            </td>
                            <td className="py-2 px-2 text-right font-mono border-r border-slate-200 print:border-slate-900 whitespace-nowrap">
                              <div>{formatRupiah(item.avgHargaSatuan, false)}</div>
                              {item.minHargaSatuan !== item.maxHargaSatuan && (
                                <div className="text-[9px] text-slate-400">
                                  {formatRupiah(item.minHargaSatuan, false)} - {formatRupiah(item.maxHargaSatuan, false)}
                                </div>
                              )}
                            </td>
                            <td className="py-2 px-2 text-center border-r border-slate-200 print:border-slate-900">
                              {item.transactionCount} nota ({item.occurrenceCount}x)
                            </td>
                            <td className="py-2 px-2.5 text-right font-mono font-bold text-emerald-900 whitespace-nowrap">
                              {formatRupiah(item.totalBruto, false)}
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-slate-50 print:hidden">
                              <td colSpan={7} className="p-3 border-b border-slate-300">
                                <div className="text-[11px] font-bold text-slate-700 mb-1.5">
                                  Rincian Pencatatan di BKU ({item.records.length} entri):
                                </div>
                                <table className="w-full text-[11px] border border-slate-200 bg-white">
                                  <thead className="bg-slate-100 text-slate-700">
                                    <tr>
                                      <th className="py-1 px-2 border-r">Tanggal</th>
                                      <th className="py-1 px-2 border-r">No. Bukti BKU</th>
                                      <th className="py-1 px-2 border-r">Penyedia</th>
                                      <th className="py-1 px-2 border-r">Kegiatan</th>
                                      <th className="py-1 px-2 text-right border-r">Volume</th>
                                      <th className="py-1 px-2 text-right border-r">Harga Satuan</th>
                                      <th className="py-1 px-2 text-right">Subtotal (Rp)</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {item.records.map((rec) => (
                                      <tr key={rec.id}>
                                        <td className="py-1 px-2 border-r whitespace-nowrap">{formatDateShort(rec.tanggal)}</td>
                                        <td className="py-1 px-2 border-r font-mono font-semibold">{rec.nomorBukti}</td>
                                        <td className="py-1 px-2 border-r">{rec.namaVendor}</td>
                                        <td className="py-1 px-2 border-r">{rec.namaKegiatan}</td>
                                        <td className="py-1 px-2 border-r text-right font-mono">
                                          {rec.volume.toLocaleString('id-ID')} {rec.satuan}
                                        </td>
                                        <td className="py-1 px-2 border-r text-right font-mono">
                                          {formatRupiah(rec.hargaSatuan, false)}
                                        </td>
                                        <td className="py-1 px-2 text-right font-mono font-bold">
                                          {formatRupiah(rec.nilaiBruto, false)}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </tbody>
                {itemRollups.length > 0 && (
                  <tfoot className="bg-slate-100 font-bold text-slate-950 border-t-2 border-slate-400 print:border-slate-900">
                    <tr>
                      <td colSpan={6} className="py-2 px-2.5 text-right uppercase border-r border-slate-300 print:border-slate-900">
                        Total Akumulasi Item Terfilter:
                      </td>
                      <td className="py-2 px-2.5 text-right font-mono text-emerald-900">
                        {formatRupiah(itemRollups.reduce((a, i) => a + i.totalBruto, 0))}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: UPAH TENAGA KERJA & BORONGAN PEKERJAAN SESUAI VOLUME BKU */}
        {activeTab === 'LABOR_BORONGAN' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Analisis Upah Tenaga Kerja & Borongan Pekerjaan Sesuai Volume di BKU
                </h2>
                <p className="text-xs text-slate-500">
                  Akumulasi seluruh pembayaran upah harian (HOK) dan upah borongan paket pekerjaan konstruksi yang tercatat pada BKU.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-bold">
                  Total Upah & Borongan: {formatRupiah(laborSummaries.reduce((a, b) => a + b.totalBruto, 0))}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border border-slate-300 print:border-slate-900 border-collapse">
                <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-300 print:border-slate-900">
                  <tr>
                    <th className="py-2 px-2 text-center w-9 border-r border-slate-300 print:border-slate-900">No</th>
                    <th className="py-2 px-2 border-r border-slate-300 print:border-slate-900">Skema Upah</th>
                    <th className="py-2 px-2.5 border-r border-slate-300 print:border-slate-900">Uraian Pekerjaan / Borongan</th>
                    <th className="py-2 px-2 border-r border-slate-300 print:border-slate-900">Kegiatan / Lokasi</th>
                    <th className="py-2 px-2 text-right border-r border-slate-300 print:border-slate-900">Volume Tercatat</th>
                    <th className="py-2 px-2 text-right border-r border-slate-300 print:border-slate-900">Tarif / Harga Satuan</th>
                    <th className="py-2 px-2.5 text-right">Total Nilai Upah (Rp)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 print:divide-slate-900">
                  {laborSummaries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        Belum ada transaksi upah tenaga kerja / borongan pada filter ini.
                      </td>
                    </tr>
                  ) : (
                    laborSummaries.map((lb, idx) => {
                      const isExpanded = !!expandedLaborKeys[lb.key];
                      return (
                        <React.Fragment key={lb.key}>
                          <tr
                            onClick={() => toggleLaborExpand(lb.key)}
                            className="hover:bg-amber-50/40 cursor-pointer transition-colors"
                          >
                            <td className="py-2 px-2 text-center border-r border-slate-200 print:border-slate-900">
                              <span className="inline-flex items-center gap-1">
                                <span className="print:hidden text-slate-400">
                                  {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                </span>
                                {idx + 1}
                              </span>
                            </td>
                            <td className="py-2 px-2 border-r border-slate-200 print:border-slate-900 whitespace-nowrap">
                              <span
                                className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${
                                  lb.isBorongan
                                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                                    : 'bg-blue-100 text-blue-900 border-blue-300'
                                }`}
                              >
                                {lb.isBorongan ? 'Borongan / Paket' : 'Upah Harian / HOK'}
                              </span>
                            </td>
                            <td className="py-2 px-2.5 border-r border-slate-200 print:border-slate-900">
                              <div className="font-bold text-slate-900">{lb.uraianPekerjaan}</div>
                              <div className="text-[10px] text-slate-500">Mandor/Pelaksana: {lb.mandorList.join(', ')}</div>
                            </td>
                            <td className="py-2 px-2 border-r border-slate-200 print:border-slate-900 text-slate-700">
                              {lb.namaKegiatan}
                            </td>
                            <td className="py-2 px-2 text-right font-mono font-bold text-slate-950 border-r border-slate-200 print:border-slate-900 whitespace-nowrap">
                              {lb.totalVolume.toLocaleString('id-ID')} {lb.satuan}
                            </td>
                            <td className="py-2 px-2 text-right font-mono border-r border-slate-200 print:border-slate-900 whitespace-nowrap">
                              {formatRupiah(lb.hargaSatuanRata, false)}
                            </td>
                            <td className="py-2 px-2.5 text-right font-mono font-bold text-amber-900 whitespace-nowrap">
                              {formatRupiah(lb.totalBruto, false)}
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-slate-50 print:hidden">
                              <td colSpan={7} className="p-3 border-b border-slate-300">
                                <div className="text-[11px] font-bold text-slate-700 mb-1.5">
                                  Riwayat Pembayaran di BKU ({lb.records.length} termin/nota):
                                </div>
                                <table className="w-full text-[11px] border border-slate-200 bg-white">
                                  <thead className="bg-slate-100 text-slate-700">
                                    <tr>
                                      <th className="py-1 px-2 border-r">Tanggal</th>
                                      <th className="py-1 px-2 border-r">No. Bukti BKU</th>
                                      <th className="py-1 px-2 border-r">Uraian Lengkap BKU</th>
                                      <th className="py-1 px-2 text-right border-r">Volume</th>
                                      <th className="py-1 px-2 text-right border-r">Tarif</th>
                                      <th className="py-1 px-2 text-right">Dibayarkan (Rp)</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {lb.records.map((rec) => (
                                      <tr key={rec.id}>
                                        <td className="py-1 px-2 border-r whitespace-nowrap">{formatDateShort(rec.tanggal)}</td>
                                        <td className="py-1 px-2 border-r font-mono font-semibold">{rec.nomorBukti}</td>
                                        <td className="py-1 px-2 border-r">{rec.uraianTransaksi}</td>
                                        <td className="py-1 px-2 border-r text-right font-mono">
                                          {rec.volume.toLocaleString('id-ID')} {rec.satuan}
                                        </td>
                                        <td className="py-1 px-2 border-r text-right font-mono">
                                          {formatRupiah(rec.hargaSatuan, false)}
                                        </td>
                                        <td className="py-1 px-2 text-right font-mono font-bold">
                                          {formatRupiah(rec.nilaiBruto, false)}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </tbody>
                {laborSummaries.length > 0 && (
                  <tfoot className="bg-slate-100 font-bold text-slate-950 border-t-2 border-slate-400 print:border-slate-900">
                    <tr>
                      <td colSpan={6} className="py-2 px-2.5 text-right uppercase border-r border-slate-300 print:border-slate-900">
                        Total Akumulasi Upah & Borongan Pekerjaan:
                      </td>
                      <td className="py-2 px-2.5 text-right font-mono text-amber-900">
                        {formatRupiah(laborSummaries.reduce((a, b) => a + b.totalBruto, 0))}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: MATRIKS MATERIAL VS UPAH PER PEKERJAAN / KEGIATAN BKU */}
        {activeTab === 'PROJECT_MATRIX' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Perbandingan Biaya Material vs Upah Borongan per Paket Pekerjaan / Kegiatan
              </h2>
              <p className="text-xs text-slate-500">
                Menampilkan proporsi belanja bahan bangunan terhadap upah tenaga kerja/borongan dan volume upah pada masing-masing kegiatan revitalisasi.
              </p>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border border-slate-300 print:border-slate-900 border-collapse">
                <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-300 print:border-slate-900">
                  <tr>
                    <th className="py-2 px-2 text-center w-9 border-r border-slate-300 print:border-slate-900">No</th>
                    <th className="py-2 px-2.5 border-r border-slate-300 print:border-slate-900">Kegiatan / Paket Pekerjaan</th>
                    <th className="py-2 px-2.5 text-right border-r border-slate-300 print:border-slate-900">Material & Bahan (Rp)</th>
                    <th className="py-2 px-2.5 text-right border-r border-slate-300 print:border-slate-900">Upah & Borongan (Rp)</th>
                    <th className="py-2 px-2 border-r border-slate-300 print:border-slate-900">Volume Upah BKU</th>
                    <th className="py-2 px-2 text-right border-r border-slate-300 print:border-slate-900">Jasa / Alat / Lain (Rp)</th>
                    <th className="py-2 px-2.5 text-right">Total Realisasi (Rp)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 print:divide-slate-900">
                  {projectMatrix.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        Belum ada data pekerjaan pada filter ini.
                      </td>
                    </tr>
                  ) : (
                    projectMatrix.map((pm, idx) => (
                      <tr key={pm.namaKegiatan} className="hover:bg-slate-50">
                        <td className="py-2.5 px-2 text-center border-r border-slate-200 print:border-slate-900">{idx + 1}</td>
                        <td className="py-2.5 px-2.5 border-r border-slate-200 print:border-slate-900">
                          <div className="font-bold text-slate-900">{pm.namaKegiatan}</div>
                          {/* Stacked Ratio Bar */}
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex mt-1.5 print:hidden">
                            <div
                              className="bg-emerald-600 h-full"
                              style={{ width: `${pm.materialPct}%` }}
                              title={`Material: ${pm.materialPct}%`}
                            />
                            <div
                              className="bg-amber-500 h-full"
                              style={{ width: `${pm.upahPct}%` }}
                              title={`Upah: ${pm.upahPct}%`}
                            />
                            <div
                              className="bg-blue-500 h-full"
                              style={{ width: `${pm.otherPct}%` }}
                              title={`Jasa/Lainnya: ${pm.otherPct}%`}
                            />
                          </div>
                          <div className="text-[10px] text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="text-emerald-700 font-semibold">Material {pm.materialPct}%</span>
                            <span className="text-amber-700 font-semibold">Upah {pm.upahPct}%</span>
                            {pm.otherPct > 0 && <span className="text-blue-700 font-semibold">Jasa/Lain {pm.otherPct}%</span>}
                            {(pm.totalMaterialBruto > 0 || pm.totalUpahBruto > 0) && (
                              <span
                                className={`px-1.5 py-0.2 rounded font-bold border text-[9px] ${
                                  pm.upahPct > budgetBalanceReport.maxUpahPct
                                    ? 'bg-rose-100 text-rose-800 border-rose-300'
                                    : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                }`}
                              >
                                {pm.upahPct > budgetBalanceReport.maxUpahPct
                                  ? `Upah > ${budgetBalanceReport.maxUpahPct}%`
                                  : `Seimbang (≤${budgetBalanceReport.maxUpahPct}% Upah)`}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-mono font-bold text-emerald-800 border-r border-slate-200 print:border-slate-900 whitespace-nowrap">
                          <div>{formatRupiah(pm.totalMaterialBruto, false)}</div>
                          {pm.topMaterials.length > 0 && (
                            <div className="text-[9px] font-sans font-normal text-slate-500">
                              Dom: {pm.topMaterials[0].label}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-mono font-bold text-amber-800 border-r border-slate-200 print:border-slate-900 whitespace-nowrap">
                          {formatRupiah(pm.totalUpahBruto, false)}
                        </td>
                        <td className="py-2.5 px-2 border-r border-slate-200 print:border-slate-900 text-[11px] font-medium text-slate-800">
                          {formatVolumeSummaryList(pm.laborVolumes)}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-blue-800 border-r border-slate-200 print:border-slate-900 whitespace-nowrap">
                          {formatRupiah(pm.totalAlatJasaBruto + pm.totalLainnyaBruto, false)}
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-mono font-black text-slate-950 whitespace-nowrap">
                          {formatRupiah(pm.totalBruto, false)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {projectMatrix.length > 0 && (
                  <tfoot className="bg-slate-100 font-bold text-slate-950 border-t-2 border-slate-400 print:border-slate-900">
                    <tr>
                      <td colSpan={2} className="py-2 px-2.5 text-right uppercase border-r border-slate-300 print:border-slate-900">
                        Total Seluruh Pekerjaan:
                      </td>
                      <td className="py-2 px-2.5 text-right font-mono text-emerald-900 border-r border-slate-300 print:border-slate-900">
                        {formatRupiah(projectMatrix.reduce((a, p) => a + p.totalMaterialBruto, 0), false)}
                      </td>
                      <td className="py-2 px-2.5 text-right font-mono text-amber-900 border-r border-slate-300 print:border-slate-900">
                        {formatRupiah(projectMatrix.reduce((a, p) => a + p.totalUpahBruto, 0), false)}
                      </td>
                      <td className="py-2 px-2 border-r border-slate-300 print:border-slate-900"></td>
                      <td className="py-2 px-2 text-right font-mono text-blue-900 border-r border-slate-300 print:border-slate-900">
                        {formatRupiah(
                          projectMatrix.reduce((a, p) => a + p.totalAlatJasaBruto + p.totalLainnyaBruto, 0),
                          false
                        )}
                      </td>
                      <td className="py-2 px-2.5 text-right font-mono">
                        {formatRupiah(projectMatrix.reduce((a, p) => a + p.totalBruto, 0), false)}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        )}

        {/* Print Signatures (Rata ke Samping 2 Pihak saat cetak) */}
        <div className="hidden print:block print-signature-block print-avoid-break break-inside-avoid mt-6 pt-4">
          <table className="print-signature-table w-full border-collapse border-none text-slate-950 text-xs">
            <tbody>
              <tr className="border-none">
                <td className="w-1/2 align-top text-center border-none p-2 text-xs">
                  <div className="font-medium text-slate-900">Mengetahui</div>
                  <div className="font-medium text-slate-900">Kepala Sekolah</div>
                  <div className="h-20" />
                  <div className="font-bold uppercase text-slate-950">{schoolProfile.namaKepalaSekolah}</div>
                  <div className="text-[11px] text-slate-800">NIP. {schoolProfile.nipKepalaSekolah}</div>
                </td>
                <td className="w-1/2 align-top text-center border-none p-2 text-xs">
                  <div className="font-medium text-slate-900">
                    {schoolProfile.desaKelurahan.split(',')[0]?.trim() || 'Lombok Tengah'},{' '}
                    {formatDateIndo(new Date().toISOString())}
                  </div>
                  <div className="font-medium text-slate-900">Bendahara Pengeluaran / SPJ</div>
                  <div className="h-20" />
                  <div className="font-bold uppercase text-slate-950">{schoolProfile.namaBendahara}</div>
                  <div className="text-[11px] text-slate-800">NIP. {schoolProfile.nipBendahara}</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
