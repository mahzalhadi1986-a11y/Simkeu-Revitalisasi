import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen,
  PlusCircle,
  Printer,
  FileSpreadsheet,
  Search,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Wallet,
  ArrowRightLeft,
  Calendar,
  Boxes,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TaxPaymentSourceMode } from '../../types';
import {
  generateBkuEntries,
  getKasReconciliationSummary,
  getBkuTaxReconciliationSummary,
  validateBkuLedger,
} from '../../utils/ledgerGenerator';
import { formatRupiah, formatDateShort, formatDateIndo } from '../../utils/formatters';
import { SpjBookNavbar } from '../common/SpjBookNavbar';
import { BkuDocumentTable } from './BkuDocumentTable';
import { exportBkuFormattedExcel } from '../../utils/excelHelper';
import { StorageService } from '../../services/storage';

export const BkuView: React.FC = () => {
  const {
    transactions,
    kasMovements,
    deleteKasMovement,
    schoolProfile,
    setIsKasMovementModalOpen,
    setIsTrxModalOpen,
    setEditingTrx,
    currentRole,
    setCurrentView,
    openPrintCenter,
    taxPaymentSource,
    updateTaxPaymentSource,
    showToast,
  } = useApp();

  const initialPrefs = useMemo(() => StorageService.getBkuPreferences(), []);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(initialPrefs.selectedMonth);
  const [startDate, setStartDate] = useState<string>(initialPrefs.startDate);
  const [endDate, setEndDate] = useState<string>(initialPrefs.endDate);
  const [filterAccount, setFilterAccount] = useState<'ALL' | 'BANK' | 'TUNAI'>(initialPrefs.filterAccount);
  const [showValidationDetails, setShowValidationDetails] = useState(false);

  // Helper to calculate end of month
  const getEndOfMonthDate = (year: number | string, monthStr: string): string => {
    const y = typeof year === 'number' ? year : parseInt(String(year), 10) || 2026;
    if (monthStr === 'ALL' || monthStr === 'CUSTOM') {
      return new Date().toISOString().slice(0, 10);
    }
    const m = parseInt(monthStr, 10);
    const lastDay = new Date(y, m, 0).getDate();
    return `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  };

  // Helper to calculate start of month
  const getStartOfMonthDate = (year: number | string, monthStr: string): string => {
    const y = typeof year === 'number' ? year : parseInt(String(year), 10) || 2026;
    if (monthStr === 'ALL' || monthStr === 'CUSTOM') {
      return `${y}-01-01`;
    }
    const m = parseInt(monthStr, 10);
    return `${y}-${String(m).padStart(2, '0')}-01`;
  };

  // User-defined Tanggal Cetak BKU & Tempat Cetak BKU
  const [printDate, setPrintDate] = useState<string>(() => initialPrefs.printDate);
  const [printPlace, setPrintPlace] = useState<string>(() => initialPrefs.printPlace);

  useEffect(() => {
    StorageService.saveBkuPreferences({
      selectedMonth,
      startDate,
      endDate,
      printDate,
      printPlace,
      filterAccount,
    });
  }, [selectedMonth, startDate, endDate, printDate, printPlace, filterAccount]);

  // Months filter list
  const months = [
    { val: 'ALL', label: 'Semua Bulan 2026' },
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

  const hasCustomDateRange = Boolean(startDate || endDate);

  const selectedMonthObj = useMemo(() => {
    if (selectedMonth === 'CUSTOM') {
      if (startDate && endDate) {
        return { val: 'CUSTOM', label: `${formatDateShort(startDate)} s/d ${formatDateShort(endDate)}` };
      }
      if (startDate) {
        return { val: 'CUSTOM', label: `Mulai ${formatDateShort(startDate)}` };
      }
      if (endDate) {
        return { val: 'CUSTOM', label: `s/d ${formatDateShort(endDate)}` };
      }
    }
    return months.find((m) => m.val === selectedMonth) || months[0];
  }, [months, selectedMonth, startDate, endDate]);

  // Handle Month Selection: sync startDate, endDate, and suggested printDate
  const handleMonthChange = (newMonth: string) => {
    setSelectedMonth(newMonth);
    const ta = schoolProfile.tahunAnggaran || 2026;
    if (newMonth === 'ALL') {
      setStartDate('');
      setEndDate('');
    } else if (newMonth !== 'CUSTOM') {
      const s = getStartOfMonthDate(ta, newMonth);
      const e = getEndOfMonthDate(ta, newMonth);
      setStartDate(s);
      setEndDate(e);
      setPrintDate(e);
    }
  };

  // Handle custom date range inputs
  const handleStartDateChange = (newStart: string) => {
    setStartDate(newStart);
    if (!newStart && !endDate) {
      setSelectedMonth('ALL');
    } else {
      setSelectedMonth('CUSTOM');
    }
  };

  const handleEndDateChange = (newEnd: string) => {
    setEndDate(newEnd);
    if (!startDate && !newEnd) {
      setSelectedMonth('ALL');
    } else {
      setSelectedMonth('CUSTOM');
      if (newEnd) {
        setPrintDate(newEnd);
      }
    }
  };

  const applyDatePreset = (preset: 'THIS_MONTH' | 'LAST_7' | 'LAST_30' | 'CLEAR') => {
    if (preset === 'CLEAR') {
      setSelectedMonth('ALL');
      setStartDate('');
      setEndDate('');
      return;
    }
    const today = new Date();
    const endStr = today.toISOString().slice(0, 10);
    if (preset === 'THIS_MONTH') {
      const mStr = String(today.getMonth() + 1).padStart(2, '0');
      handleMonthChange(mStr);
      return;
    }
    const days = preset === 'LAST_7' ? 6 : 29;
    const startObj = new Date(today);
    startObj.setDate(today.getDate() - days);
    const startStr = startObj.toISOString().slice(0, 10);
    setSelectedMonth('CUSTOM');
    setStartDate(startStr);
    setEndDate(endStr);
    setPrintDate(endStr);
  };

  // Generate full chronological BKU
  const allBkuEntries = useMemo(() => {
    return generateBkuEntries(transactions, kasMovements, taxPaymentSource);
  }, [transactions, kasMovements, taxPaymentSource]);

  // Overall reconciliation summary
  const summary = useMemo(() => {
    return getKasReconciliationSummary(transactions, kasMovements, taxPaymentSource);
  }, [transactions, kasMovements, taxPaymentSource]);

  // Validasi Otomatis BKU (Mendeteksi Saldo Kas Tunai / Bank Negatif & Selisih Perhitungan)
  const validation = useMemo(() => {
    const monthParam = selectedMonth === 'CUSTOM' ? 'ALL' : selectedMonth;
    return validateBkuLedger(transactions, kasMovements, monthParam, schoolProfile.tahunAnggaran, taxPaymentSource);
  }, [transactions, kasMovements, selectedMonth, schoolProfile.tahunAnggaran, taxPaymentSource]);

  // Saldo Awal Kas sebelum periode/bulan terpilih (Pindahan saldo sebelumnya)
  const saldoAwalBulan = useMemo(() => {
    if (!hasCustomDateRange && selectedMonth === 'ALL') return 0;
    const year = schoolProfile.tahunAnggaran || '2026';
    const refStart =
      startDate ||
      (selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM' ? `${year}-${selectedMonth}-01` : '');
    if (!refStart) return 0;
    const priorEntries = allBkuEntries.filter((e) => e.tanggal < refStart);
    if (priorEntries.length === 0) return 0;
    return priorEntries[priorEntries.length - 1].saldo;
  }, [allBkuEntries, selectedMonth, startDate, hasCustomDateRange, schoolProfile.tahunAnggaran]);

  // Filtered entries
  const filteredEntries = useMemo(() => {
    return allBkuEntries.filter((item) => {
      // Custom date range or Month filter
      if (hasCustomDateRange) {
        if (startDate && item.tanggal < startDate) return false;
        if (endDate && item.tanggal > endDate) return false;
      } else if (selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM') {
        const d = new Date(item.tanggal);
        const m = String(d.getMonth() + 1).padStart(2, '0');
        if (m !== selectedMonth) return false;
      }

      // Account
      if (filterAccount !== 'ALL' && item.akunKas !== filterAccount && item.akunKas !== 'KAS_UMUM') {
        return false;
      }

      // Search query
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchBukti = item.nomorBukti.toLowerCase().includes(q);
        const matchUraian = item.uraian.toLowerCase().includes(q);
        const matchVendor = item.vendorName?.toLowerCase().includes(q);
        if (!matchBukti && !matchUraian && !matchVendor) return false;
      }

      return true;
    });
  }, [allBkuEntries, selectedMonth, startDate, endDate, hasCustomDateRange, filterAccount, searchQuery]);

  // Tax summary synchronized with Buku Pembantu Pajak for active period
  const taxPeriodSummary = useMemo(() => {
    return getBkuTaxReconciliationSummary(transactions, {
      selectedMonth,
      startDate,
      endDate,
      tahunAnggaran: schoolProfile.tahunAnggaran,
    });
  }, [transactions, selectedMonth, startDate, endDate, schoolProfile.tahunAnggaran]);

  // Split Pengeluaran Setor Pajak antara Kas Tunai Bendahara vs Kas Bank
  const taxSetorAccountSplit = useMemo(() => {
    let tunai = 0;
    let bank = 0;
    filteredEntries.forEach((entry) => {
      if (entry.kategori === 'SETOR_PAJAK') {
        if (entry.akunKas === 'TUNAI') tunai += entry.pengeluaran;
        else if (entry.akunKas === 'BANK') bank += entry.pengeluaran;
      }
    });
    return { tunai, bank };
  }, [filteredEntries]);

  // Penerimaan & Pengeluaran Bulan Terpilih
  const totalPenerimaanBulan = useMemo(() => {
    return filteredEntries.reduce((acc, i) => acc + i.penerimaan, 0);
  }, [filteredEntries]);

  const totalPengeluaranBulan = useMemo(() => {
    return filteredEntries.reduce((acc, i) => acc + i.pengeluaran, 0);
  }, [filteredEntries]);

  // Saldo Akhir BKU, Bank, dan Tunai pada akhir periode/bulan terpilih (untuk Berita Acara & Excel)
  const bkuPeriodSummary = useMemo(() => {
    if (selectedMonth === 'ALL' && !hasCustomDateRange) {
      return {
        totalPenerimaan: summary.totalPenerimaan,
        totalPengeluaran: summary.totalPengeluaran,
        saldoBku: summary.saldoBku,
        saldoBank: summary.saldoBank,
        saldoTunai: summary.saldoTunai,
      };
    }
    const effectiveEnd =
      endDate ||
      (selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM'
        ? getEndOfMonthDate(schoolProfile.tahunAnggaran || 2026, selectedMonth)
        : '');
    const upToEnd = effectiveEnd ? allBkuEntries.filter((e) => e.tanggal <= effectiveEnd) : allBkuEntries;
    const lastEntry = upToEnd.length > 0 ? upToEnd[upToEnd.length - 1] : null;
    return {
      totalPenerimaan: totalPenerimaanBulan,
      totalPengeluaran: totalPengeluaranBulan,
      saldoBku: lastEntry ? lastEntry.saldo : saldoAwalBulan + totalPenerimaanBulan - totalPengeluaranBulan,
      saldoBank: lastEntry?.saldoBankKumulatif ?? 0,
      saldoTunai: lastEntry?.saldoTunaiKumulatif ?? 0,
    };
  }, [
    selectedMonth,
    hasCustomDateRange,
    endDate,
    schoolProfile.tahunAnggaran,
    allBkuEntries,
    summary,
    saldoAwalBulan,
    totalPenerimaanBulan,
    totalPengeluaranBulan,
  ]);

  const bkuPeriodLabel = useMemo(() => {
    const ta = schoolProfile.tahunAnggaran || '2026';
    if (selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM') {
      return `Bulan ${selectedMonthObj.label.replace(/\s+\d{4}$/, '')} ${ta}`;
    }
    if (hasCustomDateRange) {
      if (startDate && endDate) {
        return `Periode ${formatDateIndo(startDate)} s/d ${formatDateIndo(endDate)}`;
      }
      if (startDate) return `Periode Mulai ${formatDateIndo(startDate)}`;
      if (endDate) return `Periode s/d ${formatDateIndo(endDate)}`;
    }
    return `Tahun Anggaran ${ta}`;
  }, [selectedMonth, selectedMonthObj, hasCustomDateRange, startDate, endDate, schoolProfile.tahunAnggaran]);

  const handlePrintToPdf = () => {
    StorageService.saveBkuPreferences({
      selectedMonth,
      startDate,
      endDate,
      printDate,
      printPlace,
      filterAccount,
    });
    openPrintCenter('BKU', null, {
      autoPrint: true,
      selectedMonth,
      startDate,
      endDate,
      signingDate: printDate,
      signingPlace: printPlace,
    });
  };

  const handleExportExcel = () => {
    exportBkuFormattedExcel({
      entries: filteredEntries,
      saldoAwalBulan,
      selectedMonth,
      selectedMonthLabel: selectedMonthObj.label,
      startDate,
      endDate,
      schoolProfile,
      printDate,
      printPlace,
      summary: bkuPeriodSummary,
      taxSummary: taxPeriodSummary,
    });
    showToast('Dokumen Excel BKU resmi (sesuai lembar cetak) berhasil diunduh');
  };

  return (
    <div className="space-y-6 pb-12 print:space-y-0 print:pb-0">
      {/* Seluruh Elemen Kontrol Layar (Navbar, Header, Kartu Rekap, Panel, Validasi, Filter) */}
      <div className="print:hidden no-print hidden-on-print space-y-6">
        {/* SPJ Books Interconnected Navbar */}
        <SpjBookNavbar activeTab="bku" />

      {/* Top Header */}
      <div className="print:hidden bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-700" />
            <span>Buku Kas Umum (BKU) Revitalisasi SDN 1 Medas</span>
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <p className="text-xs text-slate-500">
              Buku kas induk penatausahaan seluruh arus penerimaan dana, belanja fisik, dan penyetoran pajak
            </p>
            {validation.isValid ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Kas Seimbang & Valid</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setShowValidationDetails(true)}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-900 border border-rose-400 animate-pulse hover:bg-rose-200 transition-colors"
                title="Klik untuk melihat rincian peringatan kas"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                <span>{validation.issues.length} Peringatan Kas Terdeteksi</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {currentRole !== 'VIEWER' && (
            <>
              <button
                onClick={() => setIsKasMovementModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
                title="Pencairan dana masuk, tarik tunai bank, atau bunga"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>Penerimaan / Mutasi Kas</span>
              </button>
              <button
                onClick={() => {
                  setEditingTrx(null);
                  setIsTrxModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Tambah Belanja</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setCurrentView('material-analysis')}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-bold transition-all shadow-2xs"
            title="Lihat analisis akumulasi belanja material (semen, pasir, dll.) & upah borongan sesuai BKU"
          >
            <Boxes className="w-4 h-4 text-amber-700" />
            <span>Analisis Material & Upah</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold transition-all shadow-2xs"
            title="Unduh Buku Kas Umum dalam Format Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>Unduh Excel BKU</span>
          </button>

          <button
            type="button"
            onClick={() =>
              openPrintCenter('BKU', null, {
                selectedMonth,
                startDate,
                endDate,
                signingDate: printDate,
                signingPlace: printPlace,
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold transition-colors"
            title="Buka Pratinjau Pusat Cetak Dokumen SPJ untuk BKU"
          >
            <Printer className="w-3.5 h-3.5 text-blue-700" />
            <span>Pusat Cetak SPJ</span>
          </button>

          <button
            type="button"
            onClick={handlePrintToPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-black text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
            title="Cetak ke PDF / Printer sesuai pengaturan A4 di Pusat Cetak"
          >
            <Printer className="w-3.5 h-3.5 text-emerald-400" />
            <span>Cetak ke PDF (A4)</span>
          </button>
        </div>
      </div>

      {/* State & Summary Cards (Reconciliation Banner) */}
      <div className="print:hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Total Penerimaan
          </span>
          <span className="text-xl font-bold font-mono text-emerald-800">
            {formatRupiah(summary.totalPenerimaan)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            Penyaluran dana, jasa bank &amp; penerimaan pajak
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Total Pengeluaran
          </span>
          <span className="text-xl font-bold font-mono text-rose-700">
            {formatRupiah(summary.totalPengeluaran)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Belanja bruto &amp; pengeluaran setor pajak</span>
        </div>

        <div className={`p-4 rounded-xl border shadow-xs transition-all ${
          summary.saldoBku < 0 ? 'bg-rose-50 border-rose-300' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-slate-700 uppercase tracking-wider block">
              Saldo Kas Umum (BKU)
            </span>
            {summary.saldoBku < 0 ? (
              <span className="text-[10px] bg-rose-600 text-white font-bold px-1.5 py-0.2 rounded uppercase">
                Defisit
              </span>
            ) : (
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
                Aktif
              </span>
            )}
          </div>
          <span className={`text-xl font-bold font-mono ${summary.saldoBku < 0 ? 'text-rose-700' : 'text-slate-950'}`}>
            {formatRupiah(summary.saldoBku)}
          </span>
          <span className="text-[10px] text-slate-500 block mt-0.5">Sisa kas pemerintah</span>
        </div>

        <div className={`p-4 rounded-xl border shadow-xs flex flex-col justify-between transition-all ${
          !validation.isBalance || validation.hasNegativeBank || validation.hasNegativeCash
            ? 'bg-rose-50/90 border-rose-300'
            : 'bg-emerald-50/70 border-emerald-200'
        }`}>
          <div>
            <div className="flex items-center justify-between text-xs font-bold mb-1">
              <span className={!validation.isBalance ? 'text-rose-950' : 'text-emerald-900'}>
                Rekonsiliasi Kas:
              </span>
              {validation.isBalance && !validation.hasNegativeBank && !validation.hasNegativeCash ? (
                <span className="text-emerald-700 flex items-center gap-1 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>SEIMBANG</span>
                </span>
              ) : (
                <span className="text-rose-700 flex items-center gap-1 font-extrabold animate-pulse">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{validation.selisih > 0 ? `SELISIH ${formatRupiah(validation.selisih)}` : 'DEFISIT'}</span>
                </span>
              )}
            </div>
            <div className="text-[11px] space-y-0.5">
              <div className="flex justify-between">
                <span className="text-slate-600">Saldo Rek. Bank:</span>
                <strong className={`font-mono ${summary.saldoBank < 0 ? 'text-rose-700 font-extrabold' : 'text-emerald-950'}`}>
                  {formatRupiah(summary.saldoBank)}
                  {summary.saldoBank < 0 ? ' (Defisit)' : ''}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Saldo Kas Tunai:</span>
                <strong className={`font-mono ${summary.saldoTunai < 0 ? 'text-rose-700 font-extrabold' : 'text-emerald-950'}`}>
                  {formatRupiah(summary.saldoTunai)}
                  {summary.saldoTunai < 0 ? ' (Defisit)' : ''}
                </strong>
              </div>
            </div>
          </div>
          <div className={`text-[10px] pt-1 mt-1 border-t font-semibold ${
            !validation.isBalance ? 'text-rose-800 border-rose-200' : 'text-emerald-700 border-emerald-200'
          }`}>
            Saldo BKU = Bank ({formatRupiah(summary.saldoBank)}) + Tunai ({formatRupiah(summary.saldoTunai)})
          </div>
        </div>
      </div>

      {/* Panel Penentuan Bulan & Tanggal Cetak BKU (User-configurable) */}
      <div className="print:hidden bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 text-white p-5 rounded-2xl border border-emerald-700/60 shadow-md">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-600/30 text-emerald-300 border border-emerald-500/40">
                <Calendar className="w-4 h-4" />
              </span>
              <h3 className="font-bold text-sm sm:text-base text-white">
                Penetapan Bulan & Tanggal Cetak BKU
              </h3>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-emerald-900/80 text-emerald-200 border border-emerald-600/50 rounded">
                Disesuaikan Pengguna
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Pilih bulan pembukuan BKU yang ingin diperiksa/dicetak dan tentukan tanggal resmi penutupan kas untuk Berita Acara & tanda tangan.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handlePrintToPdf}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition-all active:scale-95"
              title="Cetak ke PDF / Printer sesuai pengaturan A4 di Pusat Cetak"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak ke PDF Periode Ini (A4)</span>
            </button>
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span>Unduh Excel</span>
            </button>
          </div>
        </div>

        {/* Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-4 pt-4 border-t border-slate-800 text-xs">
          {/* 1. Pilih Bulan atau Rentang Tanggal BKU */}
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center justify-between">
              <span>1. Periode Bulan / Rentang Tanggal</span>
              {hasCustomDateRange && (
                <button
                  type="button"
                  onClick={() => applyDatePreset('CLEAR')}
                  className="text-[10px] text-rose-300 hover:text-rose-200 underline font-semibold normal-case"
                >
                  Reset
                </button>
              )}
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => handleMonthChange(e.target.value)}
              className="w-full px-3 py-2 bg-slate-850 border border-slate-700 rounded-lg text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              {months.map((m) => (
                <option key={m.val} value={m.val} className="bg-slate-900 text-white">
                  {m.label}
                </option>
              ))}
              {selectedMonth === 'CUSTOM' && (
                <option value="CUSTOM" className="bg-slate-900 text-emerald-300">
                  Rentang Tanggal Kustom ({selectedMonthObj.label})
                </option>
              )}
            </select>
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <span className="text-[10px] text-slate-400 block mb-0.5">Dari Tanggal</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => handleStartDateChange(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-850 border border-slate-700 rounded-lg text-[11px] font-mono text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block mb-0.5">Sampai Tanggal</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => handleEndDateChange(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-850 border border-slate-700 rounded-lg text-[11px] font-mono text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
              <span>Periode Aktif:</span>
              <strong className="text-emerald-300 font-mono truncate max-w-[175px]" title={selectedMonthObj.label}>
                {selectedMonthObj.label}
              </strong>
            </div>
          </div>

          {/* 2. Tentukan Tanggal Cetak BKU */}
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                2. Tanggal Cetak & Penutupan BKU
              </label>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={printDate}
                onChange={(e) => setPrintDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-850 border border-slate-700 rounded-lg text-xs font-mono text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div className="mt-2 flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] text-slate-400">Pintasan:</span>
              <button
                type="button"
                onClick={() => setPrintDate(getEndOfMonthDate(schoolProfile.tahunAnggaran || 2026, selectedMonth))}
                className="px-2 py-0.5 rounded text-[10px] bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 transition-colors"
                title="Tentukan tanggal akhir bulan (misal 31 Januari / 28 Februari)"
              >
                Akhir Bulan
              </button>
              <button
                type="button"
                onClick={() => setPrintDate(new Date().toISOString().slice(0, 10))}
                className="px-2 py-0.5 rounded text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                title="Tentukan tanggal hari ini"
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={() => setPrintDate(getStartOfMonthDate(schoolProfile.tahunAnggaran || 2026, selectedMonth))}
                className="px-2 py-0.5 rounded text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                title="Tentukan tanggal 1 awal bulan"
              >
                Awal Bulan
              </button>
            </div>
          </div>

          {/* 3. Tentukan Tempat Cetak */}
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 sm:col-span-2 lg:col-span-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block mb-1.5">
              3. Tempat Penandatanganan
            </label>
            <input
              type="text"
              value={printPlace}
              onChange={(e) => setPrintPlace(e.target.value)}
              placeholder="Contoh: Lombok Tengah"
              className="w-full px-3 py-2 bg-slate-850 border border-slate-700 rounded-lg text-xs font-medium text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <div className="mt-1.5 text-[11px] text-slate-400 truncate">
              Format TTD: <span className="text-slate-200">{printPlace}, {formatDateIndo(printDate)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Automatic BKU Tax Recording Summary */}
      <div className="print:hidden bg-white border border-slate-200 rounded-xl p-3.5 text-xs shadow-2xs space-y-2.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Pencatatan Pajak Otomatis BKU (Terhubung ke Buku Pajak, Bank &amp; Kas Tunai)</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Potongan/pungutan pajak otomatis tercatat sebagai <strong>Penerimaan</strong> di BKU &amp; Buku Bank (untuk transfer), sedangkan setoran pajak (NTPN/NTPD) otomatis tercatat sebagai <strong>Pengeluaran</strong> dari <strong>Kas Tunai Bendahara</strong> atau Bank sesuai pengaturan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200">
              <span className="text-slate-600 block text-[10px]">Penerimaan Pajak:</span>
              <strong className="font-mono text-emerald-800">{formatRupiah(taxPeriodSummary.pajakDipungut)}</strong>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-blue-50 border border-blue-200">
              <span className="text-slate-600 block text-[10px]">Pengeluaran (Setor):</span>
              <strong className="font-mono text-blue-800">{formatRupiah(taxPeriodSummary.pajakDisetor)}</strong>
            </div>
            <div className={`px-2.5 py-1.5 rounded-lg border ${taxPeriodSummary.pajakBelumDisetor > 0 ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200'}`}>
              <span className="text-slate-600 block text-[10px]">Belum Disetor:</span>
              <strong className={`font-mono ${taxPeriodSummary.pajakBelumDisetor > 0 ? 'text-amber-800' : 'text-slate-700'}`}>
                {formatRupiah(taxPeriodSummary.pajakBelumDisetor)}
              </strong>
            </div>
            <button
              type="button"
              onClick={() => setCurrentView('taxbook')}
              className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-black text-white font-semibold transition-colors"
              title="Kelola bukti setor & NTPN pajak agar pengeluaran setor tercatat di BKU"
            >
              {taxPeriodSummary.pajakBelumDisetor > 0 ? 'Catat Setor Pajak' : 'Buka Buku Pajak'}
            </button>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2 text-slate-600">
            <span className="font-semibold text-slate-700 flex items-center gap-1">
              <Wallet className="w-3.5 h-3.5 text-amber-600" />
              <span>Sumber Kas Potongan/Setor Pajak:</span>
            </span>
            <select
              value={taxPaymentSource}
              onChange={(e) => updateTaxPaymentSource(e.target.value as TaxPaymentSourceMode)}
              disabled={currentRole !== 'ADMIN'}
              className="px-2.5 py-1 bg-amber-50/70 border border-amber-300 rounded-md font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500 disabled:opacity-60"
            >
              <option value="AUTO_TUNAI">Kas Tunai Bendahara Tersedia (Otomatis)</option>
              <option value="TUNAI">Selalu Kas Tunai Bendahara</option>
              <option value="BANK">Selalu Kas Bank (Transfer/CMS)</option>
            </select>
          </div>

          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
              Setor via Kas Tunai: <strong>{formatRupiah(taxSetorAccountSplit.tunai)}</strong>
            </span>
            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-900 border border-blue-200">
              Setor via Kas Bank: <strong>{formatRupiah(taxSetorAccountSplit.bank)}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Live Automatic Validation Widget */}
      <div className="print:hidden">
        {validation.isValid ? (
          <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 text-xs shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-emerald-950 text-xs">
                      VALIDASI OTOMATIS BKU: SEIMBANG & VALID
                    </span>
                    <span className="text-[10px] bg-emerald-200 text-emerald-900 font-bold px-2 py-0.2 rounded-full">
                      Bebas Defisit
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-800 mt-0.5">
                    Saldo kas tunai & saldo bank bernilai positif, serta perhitungan kumulatif transaksi cocok 100%.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-[11px] font-mono border-t sm:border-t-0 pt-2 sm:pt-0 border-emerald-200">
                <div className="bg-white/80 px-2.5 py-1 rounded-md border border-emerald-200">
                  <span className="text-slate-500 text-[10px] block font-sans">Kas Tunai:</span>
                  <strong className="text-emerald-900">{formatRupiah(validation.saldoTunai)}</strong>
                </div>
                <div className="bg-white/80 px-2.5 py-1 rounded-md border border-emerald-200">
                  <span className="text-slate-500 text-[10px] block font-sans">Rekening Bank:</span>
                  <strong className="text-emerald-900">{formatRupiah(validation.saldoBank)}</strong>
                </div>
                <div className="bg-white/80 px-2.5 py-1 rounded-md border border-emerald-200">
                  <span className="text-slate-500 text-[10px] block font-sans">Selisih:</span>
                  <strong className="text-emerald-700">Rp 0 (Cocok)</strong>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-rose-50 border-2 border-rose-400 rounded-xl p-4 text-xs shadow-md animate-in fade-in duration-200">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                  <AlertTriangle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-extrabold text-rose-950 text-sm">
                      PERINGATAN VALIDASI OTOMATIS BKU: DITEMUKAN {validation.issues.length} KENDALA KAS
                    </span>
                    <span className="text-[10px] bg-rose-600 text-white font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Perlu Tindakan
                    </span>
                  </div>
                  <p className="text-rose-900 text-xs font-medium leading-relaxed">
                    Sistem mendeteksi adanya saldo negatif atau ketidaksesuaian perhitungan kumulatif kas. Pastikan penarikan bank dan transaksi tunai dicatat tertib agar laporan SPJ dapat dipertanggungjawabkan.
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsKasMovementModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-xs shadow-xs transition-colors"
                  title="Catat Tarik Tunai dari Bank ke Kas Tunai"
                >
                  <Wallet className="w-3.5 h-3.5" />
                  <span>Catat Tarik Tunai</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowValidationDetails(!showValidationDetails)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-white text-rose-800 hover:bg-rose-100 border border-rose-300 rounded-lg font-bold text-xs transition-colors"
                >
                  <span>{showValidationDetails ? 'Tutup Rincian' : 'Lihat Rincian'}</span>
                  {showValidationDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Account Status Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-3 pt-3 border-t border-rose-200 text-xs font-mono">
              <div className={`p-2.5 rounded-lg border ${validation.hasNegativeCash ? 'bg-rose-100/90 border-rose-300 text-rose-950 font-bold' : 'bg-white/80 border-slate-200 text-slate-800'}`}>
                <div className="text-[10px] uppercase font-sans text-slate-500 mb-0.5">Saldo Kas Tunai:</div>
                <div className="flex items-center justify-between">
                  <span className={validation.hasNegativeCash ? 'text-rose-700 font-extrabold' : ''}>
                    {formatRupiah(validation.saldoTunai)}
                  </span>
                  {validation.hasNegativeCash ? (
                    <span className="text-[10px] bg-rose-600 text-white font-sans font-bold px-1.5 py-0.2 rounded">DEFISIT</span>
                  ) : (
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-sans font-bold px-1.5 py-0.2 rounded">Aman</span>
                  )}
                </div>
              </div>

              <div className={`p-2.5 rounded-lg border ${validation.hasNegativeBank ? 'bg-rose-100/90 border-rose-300 text-rose-950 font-bold' : 'bg-white/80 border-slate-200 text-slate-800'}`}>
                <div className="text-[10px] uppercase font-sans text-slate-500 mb-0.5">Saldo Rekening Bank:</div>
                <div className="flex items-center justify-between">
                  <span className={validation.hasNegativeBank ? 'text-rose-700 font-extrabold' : ''}>
                    {formatRupiah(validation.saldoBank)}
                  </span>
                  {validation.hasNegativeBank ? (
                    <span className="text-[10px] bg-rose-600 text-white font-sans font-bold px-1.5 py-0.2 rounded">DEFISIT</span>
                  ) : (
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-sans font-bold px-1.5 py-0.2 rounded">Aman</span>
                  )}
                </div>
              </div>

              <div className={`p-2.5 rounded-lg border ${validation.hasMismatch ? 'bg-rose-100/90 border-rose-300 text-rose-950 font-bold' : 'bg-white/80 border-slate-200 text-slate-800'}`}>
                <div className="text-[10px] uppercase font-sans text-slate-500 mb-0.5">Selisih Rekonsiliasi:</div>
                <div className="flex items-center justify-between">
                  <span className={validation.hasMismatch ? 'text-rose-700 font-extrabold' : ''}>
                    {validation.selisih > 0 ? formatRupiah(validation.selisih) : 'Rp 0'}
                  </span>
                  {validation.hasMismatch ? (
                    <span className="text-[10px] bg-rose-600 text-white font-sans font-bold px-1.5 py-0.2 rounded">SELISIH</span>
                  ) : (
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-sans font-bold px-1.5 py-0.2 rounded">Cocok</span>
                  )}
                </div>
              </div>
            </div>

            {/* Detailed Issues List */}
            {showValidationDetails && (
              <div className="mt-3 pt-3 border-t border-rose-200 space-y-2">
                <div className="font-bold text-rose-950 text-[11px] uppercase tracking-wider">
                  Daftar Peringatan & Saran Solusi:
                </div>
                {validation.issues.map((iss, i) => (
                  <div key={i} className="p-3 rounded-lg bg-white border border-rose-200 text-slate-800 space-y-1">
                    <div className="flex items-center justify-between">
                      <strong className="text-rose-800 font-extrabold text-xs flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                        <span>{iss.title}</span>
                      </strong>
                      {iss.tanggal && (
                        <span className="text-[10px] font-mono text-slate-500">
                          Tercatat: {formatDateShort(iss.tanggal)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{iss.message}</p>
                    <div className="text-[11px] text-emerald-900 bg-emerald-50 p-2 rounded border border-emerald-200">
                      <strong>Saran Solusi:</strong> {iss.suggestion}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter Bar */}
      <div className="print:hidden bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2.5 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
          <div className="relative lg:col-span-4">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari transaksi BKU, nomor bukti, uraian belanja..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={selectedMonth}
              onChange={(e) => handleMonthChange(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              {months.map((m) => (
                <option key={m.val} value={m.val}>
                  {m.label}
                </option>
              ))}
              {selectedMonth === 'CUSTOM' && (
                <option value="CUSTOM">Rentang Tanggal Kustom</option>
              )}
            </select>
          </div>

          <div className="lg:col-span-2 flex items-center gap-1.5">
            <span className="text-[11px] text-slate-500 font-medium whitespace-nowrap">Dari:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => handleStartDateChange(e.target.value)}
              className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              title="Filter tanggal mulai periode BKU"
            />
          </div>

          <div className="lg:col-span-2 flex items-center gap-1.5">
            <span className="text-[11px] text-slate-500 font-medium whitespace-nowrap">s/d:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => handleEndDateChange(e.target.value)}
              className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              title="Filter tanggal akhir periode BKU"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={filterAccount}
              onChange={(e) => setFilterAccount(e.target.value as any)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="ALL">Semua Jalur Kas</option>
              <option value="BANK">Khusus Rekening Bank</option>
              <option value="TUNAI">Khusus Kas Tunai</option>
            </select>
          </div>
        </div>

        {/* Pintasan Rentang Tanggal */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
          <span className="text-[11px] font-semibold text-slate-500 mr-1">Pintasan Periode:</span>
          <button
            type="button"
            onClick={() => applyDatePreset('THIS_MONTH')}
            className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-900 transition-colors"
          >
            Bulan Ini
          </button>
          <button
            type="button"
            onClick={() => applyDatePreset('LAST_7')}
            className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-900 transition-colors"
          >
            7 Hari Terakhir
          </button>
          <button
            type="button"
            onClick={() => applyDatePreset('LAST_30')}
            className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-900 transition-colors"
          >
            30 Hari Terakhir
          </button>
          {(hasCustomDateRange || selectedMonth !== 'ALL' || searchQuery || filterAccount !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                applyDatePreset('CLEAR');
                setSearchQuery('');
                setFilterAccount('ALL');
              }}
              className="ml-auto px-2.5 py-1 rounded-md text-[11px] font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors"
            >
              Tampilkan Semua Periode
            </button>
          )}
        </div>
      </div>
    </div>

      {/* Printable Sheet BKU (Format Resmi form BKU final 7 Kolom) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 print:border-none print:shadow-none print:p-0">
        {/* Banner Bulan & Tanggal Cetak BKU (Screen helper - Hidden on print) */}
        <div className="print:hidden mb-4 p-3 rounded-lg border border-slate-300 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold uppercase tracking-wider text-slate-700">PERIODE PEMBUKUAN:</span>
            <span className="font-extrabold uppercase px-2.5 py-0.5 bg-emerald-700 text-white rounded text-xs tracking-wide">
              {selectedMonthObj.label.toUpperCase()}
            </span>
            <span className="text-[11px] text-slate-600 font-medium">
              ({filteredEntries.length} baris pembukuan tercatat)
            </span>
          </div>
          <div className="flex items-center gap-3 text-slate-800 text-[11px] sm:text-xs flex-wrap">
            <div>
              <span className="text-slate-600">Tanggal Cetak & Penutupan Kas: </span>
              <strong className="font-mono text-slate-950 font-bold">{formatDateIndo(printDate)}</strong>
            </div>
            <span className="text-slate-400 hidden sm:inline">|</span>
            <div>
              <span className="text-slate-600">Tempat: </span>
              <strong className="text-slate-950 font-bold">{printPlace}</strong>
            </div>
          </div>
        </div>

        <BkuDocumentTable
          entries={filteredEntries}
          schoolProfile={schoolProfile}
          periodLabel={bkuPeriodLabel}
          signingDate={printDate}
          signingPlace={printPlace}
          saldoAwalBulan={saldoAwalBulan}
          openingDate={startDate || getStartOfMonthDate(schoolProfile.tahunAnggaran || 2026, selectedMonth)}
          openingLabel={
            selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM'
              ? `Saldo Kas Awal Bulan ${selectedMonthObj.label} (Pindahan)`
              : `Saldo Kas Awal Periode ${formatDateShort(startDate)} (Pindahan)`
          }
          hasPeriodFilter={selectedMonth !== 'ALL' || hasCustomDateRange}
          summary={bkuPeriodSummary}
          taxSummary={taxPeriodSummary}
          showKopSuratOnScreen={false}
          showValidationAlerts={true}
          canDeleteMovement={currentRole === 'ADMIN'}
          onDeleteMovement={deleteKasMovement}
        />
      </div>
    </div>
  );
};
