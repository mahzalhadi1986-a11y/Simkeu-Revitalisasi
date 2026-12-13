import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Printer,
  FileText,
  BookOpen,
  Landmark,
  Wallet,
  CheckCircle2,
  AlertCircle,
  Download,
  Settings2,
  Calendar,
  Layers,
  ChevronDown,
  Eye,
  Info,
  FileCheck,
  Award,
  FileSpreadsheet,
  LayoutDashboard,
  Home,
  ArrowLeft,
  Calculator,
  ClipboardCheck,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useApp, PrintDocType } from '../../context/AppContext';
import { Transaction } from '../../types';
import { formatRupiah, formatDateIndo, formatDateShort, formatDateBastNarrative, formatPemda } from '../../utils/formatters';
import { KopSurat } from '../common/KopSurat';
import { BastDocumentPreview } from '../common/BastDocumentPreview';
import { PemeriksaanBarangDocumentPreview } from '../common/PemeriksaanBarangDocumentPreview';
import { terbilang } from '../../utils/terbilang';
import { exportBkuFormattedExcel, exportTaxBookFormattedExcel } from '../../utils/excelHelper';
import { TaxBookDocumentTable } from '../taxbook/TaxBookDocumentTable';
import { BkuDocumentTable } from '../bku/BkuDocumentTable';
import { resolveTransactionBastNumber } from '../../utils/numberGenerator';
import { StorageService } from '../../services/storage';
import {
  MBLB_MATERIALS,
  MBLB_SCHOOL_MATERIALS,
  SDN_1_MEDAS_LOCATION_INFO,
  calculateMblbRetribusi,
} from '../../data/mblbLombokTengah';
import {
  generateBkuEntries,
  generateBankEntries,
  generateCashEntries,
  generateTaxBookEntries,
  getKasReconciliationSummary,
  getBkuTaxReconciliationSummary,
  validateBkuLedger,
} from '../../utils/ledgerGenerator';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const PrintCenterModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const {
    schoolProfile,
    transactions,
    kasMovements,
    vendors,
    activities,
    numberingConfig,
    selectedTrxForReceipt,
    setSelectedTrxForReceipt,
    printDocType,
    setPrintDocType,
    printCenterOptions,
    printRequestNonce,
    consumeAutoPrintOption,
    setCurrentView,
    taxPaymentSource,
    showToast,
  } = useApp();

  // Active Transaction for single doc print
  const [selectedTrxId, setSelectedTrxId] = useState<string>(() => {
    return selectedTrxForReceipt?.id || (transactions.length > 0 ? transactions[0].id : '');
  });

  const initialBkuPrefs = useMemo(() => StorageService.getBkuPreferences(), []);

  // Selected Month & Date Range filter for ledgers
  const [selectedMonth, setSelectedMonth] = useState<string>(initialBkuPrefs.selectedMonth);
  const [startDate, setStartDate] = useState<string>(initialBkuPrefs.startDate);
  const [endDate, setEndDate] = useState<string>(initialBkuPrefs.endDate);

  const months = [
    { val: 'ALL', label: 'Seluruh Periode TA 2026' },
    { val: '01', label: 'Bulan Januari 2026' },
    { val: '02', label: 'Bulan Februari 2026' },
    { val: '03', label: 'Bulan Maret 2026' },
    { val: '04', label: 'Bulan April 2026' },
    { val: '05', label: 'Bulan Mei 2026' },
    { val: '06', label: 'Bulan Juni 2026' },
    { val: '07', label: 'Bulan Juli 2026' },
    { val: '08', label: 'Bulan Agustus 2026' },
    { val: '09', label: 'Bulan September 2026' },
    { val: '10', label: 'Bulan Oktober 2026' },
    { val: '11', label: 'Bulan November 2026' },
    { val: '12', label: 'Bulan Desember 2026' },
  ];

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

  const getStartOfMonthDate = (year: number | string, monthStr: string): string => {
    const y = typeof year === 'number' ? year : parseInt(String(year), 10) || 2026;
    if (monthStr === 'ALL' || monthStr === 'CUSTOM') {
      return `${y}-01-01`;
    }
    const m = parseInt(monthStr, 10);
    return `${y}-${String(m).padStart(2, '0')}-01`;
  };

  // Custom Signing Date and Place state for BKU, BAST, and all ledgers
  const [signingDate, setSigningDate] = useState<string>(() => initialBkuPrefs.printDate);
  const [signingPlace, setSigningPlace] = useState<string>(() => initialBkuPrefs.printPlace);

  useEffect(() => {
    if (!isOpen) return;
    const prefs = StorageService.getBkuPreferences();
    const ta = schoolProfile.tahunAnggaran || 2026;

    if (printCenterOptions) {
      const nextMonth = printCenterOptions.selectedMonth ?? prefs.selectedMonth;
      let nextStart = printCenterOptions.startDate !== undefined ? printCenterOptions.startDate : prefs.startDate;
      let nextEnd = printCenterOptions.endDate !== undefined ? printCenterOptions.endDate : prefs.endDate;

      if (
        printCenterOptions.selectedMonth &&
        printCenterOptions.startDate === undefined &&
        printCenterOptions.endDate === undefined
      ) {
        if (printCenterOptions.selectedMonth === 'ALL') {
          nextStart = '';
          nextEnd = '';
        } else if (printCenterOptions.selectedMonth !== 'CUSTOM') {
          nextStart = getStartOfMonthDate(ta, printCenterOptions.selectedMonth);
          nextEnd = getEndOfMonthDate(ta, printCenterOptions.selectedMonth);
        }
      }

      const nextSigningDate =
        printCenterOptions.signingDate ??
        (nextMonth !== 'ALL' && nextMonth !== 'CUSTOM'
          ? getEndOfMonthDate(ta, nextMonth)
          : nextEnd || prefs.printDate);

      setSelectedMonth(nextMonth);
      setStartDate(nextStart);
      setEndDate(nextEnd);
      setSigningDate(nextSigningDate);
      setSigningPlace(printCenterOptions.signingPlace ?? prefs.printPlace);
    } else {
      setSelectedMonth(prefs.selectedMonth);
      setStartDate(prefs.startDate);
      setEndDate(prefs.endDate);
      setSigningDate(prefs.printDate);
      setSigningPlace(prefs.printPlace);
    }
  }, [isOpen, printRequestNonce]);

  const hasCustomDateRange = Boolean(startDate || endDate);

  const handlePrintMonthChange = (mVal: string) => {
    setSelectedMonth(mVal);
    const ta = schoolProfile.tahunAnggaran || 2026;
    if (mVal === 'ALL') {
      setStartDate('');
      setEndDate('');
    } else if (mVal !== 'CUSTOM') {
      const s = getStartOfMonthDate(ta, mVal);
      const e = getEndOfMonthDate(ta, mVal);
      setStartDate(s);
      setEndDate(e);
      setSigningDate(e);
    }
  };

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
        setSigningDate(newEnd);
      }
    }
  };

  // Print customization options
  const [showItemDetails, setShowItemDetails] = useState<boolean>(true);
  const [forceMaterai, setForceMaterai] = useState<boolean>(false);
  const [signatureMode, setSignatureMode] = useState<'3_PARTIES' | '4_PARTIES'>('3_PARTIES');
  const [batchMode, setBatchMode] = useState<boolean>(false);

  // BAST customization options
  const [bastScope, setBastScope] = useState<'SINGLE' | 'SUMMARY'>('SINGLE');
  const [bastCustomNumber, setBastCustomNumber] = useState<string>('');
  const [bastInspectorName, setBastInspectorName] = useState<string>(() => {
    return schoolProfile.namaKetuaP2sp || schoolProfile.namaPpk || 'Lalu Dedi Kurniawan';
  });
  const [bastSignatureMode, setBastSignatureMode] = useState<'2_PARTIES' | '3_PARTIES' | '4_PARTIES'>('3_PARTIES');
  const [includeBastKop, setIncludeBastKop] = useState<boolean>(true);

  React.useEffect(() => {
    if (schoolProfile.namaKetuaP2sp || schoolProfile.namaPpk) {
      setBastInspectorName(schoolProfile.namaKetuaP2sp || schoolProfile.namaPpk || 'Lalu Dedi Kurniawan');
    }
  }, [schoolProfile.namaKetuaP2sp, schoolProfile.namaPpk]);

  // Synchronize when selectedTrxForReceipt changes
  React.useEffect(() => {
    if (selectedTrxForReceipt) {
      setSelectedTrxId(selectedTrxForReceipt.id);
    } else if (transactions.length > 0 && !selectedTrxId) {
      setSelectedTrxId(transactions[0].id);
    }
  }, [selectedTrxForReceipt, transactions]);

  const activeTrx = useMemo(() => {
    return transactions.find((t) => t.id === selectedTrxId) || transactions[0] || null;
  }, [transactions, selectedTrxId]);

  const activeVendor = useMemo(() => {
    if (!activeTrx) return null;
    return (
      vendors.find((v) => v.id === activeTrx.vendorId) ||
      vendors.find((v) => v.namaToko.toLowerCase() === activeTrx.namaVendor.toLowerCase()) ||
      null
    );
  }, [vendors, activeTrx]);

  const bastNarrative = useMemo(() => {
    if (signingDate) return formatDateBastNarrative(signingDate);
    if (!activeTrx) return formatDateBastNarrative(new Date().toISOString());
    return formatDateBastNarrative(activeTrx.tanggalTransaksi);
  }, [signingDate, activeTrx]);

  const defaultBastNumber = useMemo(() => {
    return resolveTransactionBastNumber(activeTrx, numberingConfig, activities, transactions);
  }, [activeTrx, numberingConfig, activities, transactions]);

  const resolvedBastNumber = bastCustomNumber.trim() ? bastCustomNumber.trim() : defaultBastNumber;

  const resolvedShpNumber = useMemo(() => {
    if (!activeTrx) return `028/SHP-001/SDN1MDS/${schoolProfile.tahunAnggaran || '2026'}`;
    const cleanNum = activeTrx.nomorBukti.replace(/[^a-zA-Z0-9-]/g, '') || '001';
    return `028/SHP-${cleanNum}/SDN1MDS/${schoolProfile.tahunAnggaran || '2026'}`;
  }, [activeTrx, schoolProfile.tahunAnggaran]);

  // Total summary of all transactions for BAST summary
  const totalSummaryAll = useMemo(() => {
    let bruto = 0;
    let pajak = 0;
    let netto = 0;
    transactions.forEach((t) => {
      bruto += t.totalBruto;
      pajak += t.totalPajak;
      netto += t.totalNetto;
    });
    return { bruto, pajak, netto, count: transactions.length };
  }, [transactions]);

  // Ledgers data
  const allBkuEntries = useMemo(() => {
    return generateBkuEntries(transactions, kasMovements, taxPaymentSource);
  }, [transactions, kasMovements, taxPaymentSource]);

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

  const filterByPeriod = (tanggal: string) => {
    if (hasCustomDateRange) {
      if (startDate && tanggal < startDate) return false;
      if (endDate && tanggal > endDate) return false;
      return true;
    }
    if (selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM') {
      const d = new Date(tanggal);
      return String(d.getMonth() + 1).padStart(2, '0') === selectedMonth;
    }
    return true;
  };

  const bkuEntries = useMemo(() => {
    return allBkuEntries.filter((e) => filterByPeriod(e.tanggal));
  }, [allBkuEntries, selectedMonth, startDate, endDate, hasCustomDateRange]);

  const bankEntries = useMemo(() => {
    const list = generateBankEntries(transactions, kasMovements, taxPaymentSource);
    return list.filter((e) => filterByPeriod(e.tanggal));
  }, [transactions, kasMovements, taxPaymentSource, selectedMonth, startDate, endDate, hasCustomDateRange]);

  const cashEntries = useMemo(() => {
    const list = generateCashEntries(transactions, kasMovements, taxPaymentSource);
    return list.filter((e) => filterByPeriod(e.tanggal));
  }, [transactions, kasMovements, taxPaymentSource, selectedMonth, startDate, endDate, hasCustomDateRange]);

  const kasSummary = useMemo(() => {
    return getKasReconciliationSummary(transactions, kasMovements, taxPaymentSource);
  }, [transactions, kasMovements, taxPaymentSource]);

  const bkuPeriodSummary = useMemo(() => {
    if (selectedMonth === 'ALL' && !hasCustomDateRange) {
      return {
        totalPenerimaan: kasSummary.totalPenerimaan,
        totalPengeluaran: kasSummary.totalPengeluaran,
        saldoBku: kasSummary.saldoBku,
        saldoBank: kasSummary.saldoBank,
        saldoTunai: kasSummary.saldoTunai,
      };
    }
    const effectiveEnd =
      endDate ||
      (selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM'
        ? getEndOfMonthDate(schoolProfile.tahunAnggaran || 2026, selectedMonth)
        : '');
    const upToEnd = effectiveEnd ? allBkuEntries.filter((e) => e.tanggal <= effectiveEnd) : allBkuEntries;
    const lastEntry = upToEnd.length > 0 ? upToEnd[upToEnd.length - 1] : null;
    const totalPenerimaanBulan = bkuEntries.reduce((sum, e) => sum + e.penerimaan, 0);
    const totalPengeluaranBulan = bkuEntries.reduce((sum, e) => sum + e.pengeluaran, 0);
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
    bkuEntries,
    kasSummary,
    saldoAwalBulan,
  ]);

  const bkuValidation = useMemo(() => {
    const monthParam = selectedMonth === 'CUSTOM' ? 'ALL' : selectedMonth;
    return validateBkuLedger(transactions, kasMovements, monthParam, schoolProfile.tahunAnggaran, taxPaymentSource);
  }, [transactions, kasMovements, selectedMonth, schoolProfile.tahunAnggaran, taxPaymentSource]);

  // Buku Pembantu Pajak (10 kolom kronologis sesuai format PDF resmi)
  const allTaxBookEntries = useMemo(() => {
    return generateTaxBookEntries(transactions);
  }, [transactions]);

  const taxEntries = useMemo(() => {
    return allTaxBookEntries.filter((e) => filterByPeriod(e.tanggal));
  }, [allTaxBookEntries, selectedMonth, startDate, endDate, hasCustomDateRange]);

  const taxSaldoAwalPeriode = useMemo(() => {
    if (!hasCustomDateRange && selectedMonth === 'ALL') return 0;
    const year = schoolProfile.tahunAnggaran || '2026';
    const refStart =
      startDate ||
      (selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM' ? `${year}-${selectedMonth}-01` : '');
    if (!refStart) return 0;
    return allTaxBookEntries
      .filter((e) => e.tanggal < refStart)
      .reduce((acc, e) => acc + e.penerimaan - e.pengeluaran, 0);
  }, [allTaxBookEntries, selectedMonth, startDate, hasCustomDateRange, schoolProfile.tahunAnggaran]);

  const taxPeriodLabel = useMemo(() => {
    const ta = schoolProfile.tahunAnggaran || '2026';
    if (selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM') {
      const mLabel = months.find((m) => m.val === selectedMonth)?.label || '';
      return mLabel.replace(/\s+\d{4}$/, '') + ` ${ta}`;
    }
    if (hasCustomDateRange) {
      if (startDate && endDate) {
        return `Periode ${formatDateIndo(startDate)} s/d ${formatDateIndo(endDate)}`;
      }
      if (startDate) return `Periode Mulai ${formatDateIndo(startDate)}`;
      if (endDate) return `Periode s/d ${formatDateIndo(endDate)}`;
    }
    return `Tahun Anggaran ${ta}`;
  }, [selectedMonth, startDate, endDate, hasCustomDateRange, schoolProfile.tahunAnggaran]);

  const bkuTaxSummary = useMemo(() => {
    return getBkuTaxReconciliationSummary(transactions, {
      selectedMonth,
      startDate,
      endDate,
      tahunAnggaran: schoolProfile.tahunAnggaran,
    });
  }, [transactions, selectedMonth, startDate, endDate, schoolProfile.tahunAnggaran]);

  const activeDocumentName = useMemo(() => {
    switch (printDocType) {
      case 'KWITANSI':
        return 'KWITANSI PEMBAYARAN RESMI';
      case 'RINCIAN':
        return 'RINCIAN PEMBAYARAN & REKAP TRANSAKSI';
      case 'BAST':
        return 'BERITA ACARA SERAH TERIMA (BAST)';
      case 'PEMERIKSAAN_BARANG':
        return 'SURAT HASIL PEMERIKSAAN BARANG (SHP)';
      case 'BKU':
        return 'BUKU KAS UMUM (BKU)';
      case 'BANK':
        return 'BUKU PEMBANTU BANK';
      case 'TUNAI':
        return 'BUKU PEMBANTU KAS TUNAI';
      case 'PAJAK':
        return 'BUKU PEMBANTU PAJAK';
      case 'RETRIBUSI':
        return 'LEMBAR PERHITUNGAN PAJAK RETRIBUSI DAERAH MBLB (GALIAN C)';
      case 'VERIFIKASI':
        return 'LEMBAR KENDALI & VERIFIKASI SPJ';
      case 'BUNDEL':
        return 'BUNDEL LENGKAP SPJ (SELURUH KWITANSI)';
      default:
        return 'DOKUMEN SPJ';
    }
  }, [printDocType]);

  const handlePrint = () => {
    const prevTitle = document.title;
    const cleanDoc = activeDocumentName.replace(/[^\w\s-]/g, '').replace(/\s+/g, '_');
    const cleanSchool = (schoolProfile.namaSekolah || 'Sekolah').replace(/[^\w\s-]/g, '').replace(/\s+/g, '_');
    document.title = `${cleanDoc}_${cleanSchool}_${schoolProfile.tahunAnggaran || '2026'}`;

    const restoreTitle = () => {
      document.title = prevTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };
    window.addEventListener('afterprint', restoreTitle);

    window.print();
    setTimeout(() => {
      document.title = prevTitle;
      window.removeEventListener('afterprint', restoreTitle);
    }, 1000);
  };

  useEffect(() => {
    if (!isOpen || !printCenterOptions?.autoPrint) return;
    const timer = window.setTimeout(() => {
      consumeAutoPrintOption();
      handlePrint();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [isOpen, printRequestNonce, printCenterOptions?.autoPrint]);

  const handleBackToDashboard = () => {
    onClose();
    setCurrentView('dashboard');
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const schoolNameClean = schoolProfile.namaSekolah.replace(/\s+/g, '_');
    const monthLabel =
      selectedMonth === 'CUSTOM'
        ? `${startDate || 'awal'}_sd_${endDate || 'akhir'}`
        : selectedMonth === 'ALL'
          ? 'Semua_Bulan'
          : `Bulan_${selectedMonth}`;

    if (printDocType === 'BKU') {
      const selectedMonthLabel =
        selectedMonth === 'CUSTOM'
          ? `${startDate ? formatDateShort(startDate) : 'Awal'} s/d ${endDate ? formatDateShort(endDate) : 'Akhir'}`
          : months.find((m) => m.val === selectedMonth)?.label || 'Semua Bulan';
      exportBkuFormattedExcel({
        entries: bkuEntries,
        saldoAwalBulan,
        selectedMonth,
        selectedMonthLabel,
        startDate,
        endDate,
        schoolProfile,
        printDate: signingDate,
        printPlace: signingPlace,
        summary: bkuPeriodSummary,
        taxSummary: bkuTaxSummary,
      });
      showToast('Dokumen Excel BKU resmi (sesuai lembar cetak) berhasil diunduh');
      return;
    } else if (printDocType === 'BANK') {
      const data = bankEntries.map((e, idx) => ({
        No: idx + 1,
        Tanggal: formatDateShort(e.tanggal),
        'No. Bukti / Slip Bank': e.nomorBukti,
        'Uraian Transaksi Bank': e.uraian,
        'Penerimaan Bank (Debet) Rp': e.penerimaan,
        'Pengeluaran Bank (Kredit) Rp': e.pengeluaran,
        'Saldo Bank (Rp)': e.saldo,
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Buku Pembantu Bank');
      XLSX.writeFile(wb, `Buku_Bank_${schoolNameClean}_${monthLabel}_2026.xlsx`);
    } else if (printDocType === 'TUNAI') {
      const data = cashEntries.map((e, idx) => ({
        No: idx + 1,
        Tanggal: formatDateShort(e.tanggal),
        'No. Bukti Kas': e.nomorBukti,
        'Uraian Transaksi Kas Tunai': e.uraian,
        'Penerimaan Tunai (Debet) Rp': e.penerimaan,
        'Pengeluaran Tunai (Kredit) Rp': e.pengeluaran,
        'Saldo Kas Tunai (Rp)': e.saldo,
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Buku Kas Tunai');
      XLSX.writeFile(wb, `Buku_Kas_Tunai_${schoolNameClean}_${monthLabel}_2026.xlsx`);
    } else if (printDocType === 'PAJAK') {
      exportTaxBookFormattedExcel({
        entries: taxEntries,
        saldoAwalPeriode: taxSaldoAwalPeriode,
        periodLabel: taxPeriodLabel,
        schoolProfile,
        signingDate,
        signingPlace,
      });
      showToast('Dokumen Excel Buku Pembantu Pajak resmi berhasil diunduh');
      return;
    } else if (printDocType === 'PEMERIKSAAN_BARANG') {
      const itemsToExport = activeTrx ? activeTrx.items : transactions.flatMap((t) => t.items);
      const data = itemsToExport.map((it, idx) => ({
        No: idx + 1,
        'Nomor Surat Pemeriksaan': resolvedShpNumber,
        'Nomor Faktur / Pemesanan': activeTrx?.nomorFakturNota || activeTrx?.nomorTransaksi || '-',
        'Penyedia Rekanan': activeTrx?.namaVendor || '-',
        'Nama Barang / Jasa': it.uraian,
        Volume: it.volume,
        Satuan: it.satuan,
        'Harga Satuan (Rp)': it.hargaSatuan,
        'Total Nilai (Rp)': it.jumlah,
        'Spesifikasi': 'Sesuai',
        'Kondisi': 'Baik',
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Hasil Pemeriksaan');
      XLSX.writeFile(wb, `SHP_${schoolNameClean}_${activeTrx?.nomorBukti || 'ALL'}_2026.xlsx`);
    } else if (printDocType === 'BAST') {
      const itemsToExport = bastScope === 'SINGLE' && activeTrx ? activeTrx.items : transactions.flatMap((t) => t.items);
      const data = itemsToExport.map((it, idx) => ({
        No: idx + 1,
        'Nama Barang / Spesifikasi': it.uraian,
        Volume: it.volume,
        Satuan: it.satuan,
        'Harga Satuan (Rp)': it.hargaSatuan,
        'Total Nilai (Rp)': it.jumlah,
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, 'BAST');
      XLSX.writeFile(wb, `BAST_${schoolNameClean}_${bastScope}_2026.xlsx`);
    } else {
      const data = transactions.map((t, idx) => ({
        No: idx + 1,
        Tanggal: formatDateShort(t.tanggalTransaksi),
        'No. Kwitansi': t.nomorKwitansi,
        'No. Bukti Kas': t.nomorBukti,
        'Penyedia / Rekanan': t.namaVendor,
        'Uraian Belanja': t.uraianBelanja,
        'Nilai Bruto (Rp)': t.totalBruto,
        'Potongan Pajak (Rp)': t.totalPajak,
        'Nilai Netto (Rp)': t.totalNetto,
        'Status Dokumen': t.statusDokumen,
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Daftar Transaksi SPJ');
      XLSX.writeFile(wb, `Rekap_SPJ_${schoolNameClean}_2026.xlsx`);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      id="print-center-modal"
      className="print-modal-root fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-start p-2 sm:p-4 md:p-6 print:p-0 print:bg-white print:static print:inset-auto print:block"
    >
      {/* Control Bar (HIDDEN ON PRINT) */}
      <div className="print:hidden w-full max-w-5xl bg-white rounded-2xl shadow-2xl border border-slate-200 mb-4 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Top Header with Prominent Back to Dashboard, Excel & Print Buttons */}
        <div className="p-4 sm:p-5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shrink-0">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-bold tracking-tight">
                  Pusat Cetak Dokumen SPJ Siap Pakai
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-700/60 rounded">
                  Standar Resmi A4
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Pilih dokumen, tentukan bulan & tanggal tanda tangan, dan cetak langsung (Ctrl+P) atau unduh Excel.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto flex-wrap">
            {/* Tombol Kembali ke Menu Awal */}
            <button
              type="button"
              onClick={handleBackToDashboard}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold border border-slate-700 transition-all shadow-xs"
              title="Kembali ke Dashboard Utama / Menu Awal"
            >
              <LayoutDashboard className="w-4 h-4 text-emerald-400" />
              <span>Kembali ke Menu Awal</span>
            </button>

            {/* Tombol Unduh Excel */}
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold border border-emerald-600 transition-all shadow-xs"
              title="Unduh Data Ini sebagai File Excel (.xlsx)"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
              <span className="hidden sm:inline">Unduh Excel</span>
            </button>

            {/* Tombol Cetak Dokumen Sekarang */}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg transition-all active:scale-95"
              title="Cetak Dokumen Sekarang (A4 / Simpan sebagai PDF)"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Dokumen (A4)</span>
            </button>

            {/* Tombol Tutup */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
              aria-label="Tutup jendela cetak"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Document Selection Tabs & Options */}
        <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 space-y-4 text-xs">
          {/* Doc Type Selector */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-2">
              Pilih Jenis Dokumen yang Akan Dicetak:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              <button
                type="button"
                onClick={() => {
                  setPrintDocType('KWITANSI');
                  setBatchMode(false);
                }}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left font-semibold transition-all ${
                  printDocType === 'KWITANSI' && !batchMode
                    ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <div className="truncate">
                  <div>Kwitansi Resmi</div>
                  <div className={`text-[10px] font-normal ${printDocType === 'KWITANSI' && !batchMode ? 'text-emerald-100' : 'text-slate-500'}`}>
                    Kwitansi Pembayaran
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPrintDocType('RINCIAN')}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left font-semibold transition-all ${
                  printDocType === 'RINCIAN'
                    ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <div className="truncate">
                  <div>Rincian Belanja / Nota</div>
                  <div className={`text-[10px] font-normal ${printDocType === 'RINCIAN' ? 'text-emerald-100' : 'text-slate-500'}`}>
                    Faktur Barang / Upah
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrintDocType('BAST');
                  setBatchMode(false);
                }}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left font-semibold transition-all ${
                  printDocType === 'BAST'
                    ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <FileCheck className="w-4 h-4 shrink-0 text-amber-300" />
                <div className="truncate">
                  <div className="flex items-center gap-1">
                    <span>Berita Acara (BAST)</span>
                  </div>
                  <div className={`text-[10px] font-normal ${printDocType === 'BAST' ? 'text-emerald-100' : 'text-slate-500'}`}>
                    Serah Terima Barang / Jasa
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrintDocType('PEMERIKSAAN_BARANG');
                  setBatchMode(false);
                }}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left font-semibold transition-all ${
                  printDocType === 'PEMERIKSAAN_BARANG'
                    ? 'bg-teal-700 text-white border-teal-800 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <ClipboardCheck className="w-4 h-4 shrink-0 text-amber-300" />
                <div className="truncate">
                  <div className="flex items-center gap-1">
                    <span>Hasil Pemeriksaan Barang</span>
                  </div>
                  <div className={`text-[10px] font-normal ${printDocType === 'PEMERIKSAAN_BARANG' ? 'text-teal-100' : 'text-slate-500'}`}>
                    Surat Hasil Pemeriksaan (SHP)
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPrintDocType('BKU')}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left font-semibold transition-all ${
                  printDocType === 'BKU'
                    ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <div className="truncate">
                  <div>Buku Kas Umum (BKU)</div>
                  <div className={`text-[10px] font-normal ${printDocType === 'BKU' ? 'text-emerald-100' : 'text-slate-500'}`}>
                    + Berita Acara Kas
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPrintDocType('BANK')}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left font-semibold transition-all ${
                  printDocType === 'BANK'
                    ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Landmark className="w-4 h-4 shrink-0" />
                <div className="truncate">
                  <div>Buku Pembantu Bank</div>
                  <div className={`text-[10px] font-normal ${printDocType === 'BANK' ? 'text-emerald-100' : 'text-slate-500'}`}>
                    Rekening BRI 470801000168305
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPrintDocType('TUNAI')}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left font-semibold transition-all ${
                  printDocType === 'TUNAI'
                    ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Wallet className="w-4 h-4 shrink-0" />
                <div className="truncate">
                  <div>Buku Kas Tunai</div>
                  <div className={`text-[10px] font-normal ${printDocType === 'TUNAI' ? 'text-emerald-100' : 'text-slate-500'}`}>
                    Kas Fisik Brankas
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPrintDocType('PAJAK')}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left font-semibold transition-all ${
                  printDocType === 'PAJAK'
                    ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Landmark className="w-4 h-4 shrink-0" />
                <div className="truncate">
                  <div>Buku Pembantu Pajak</div>
                  <div className={`text-[10px] font-normal ${printDocType === 'PAJAK' ? 'text-emerald-100' : 'text-slate-500'}`}>
                    PPh, Retribusi & PPN
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPrintDocType('VERIFIKASI')}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left font-semibold transition-all ${
                  printDocType === 'VERIFIKASI'
                    ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <div className="truncate">
                  <div>Lembar Verifikasi SPJ</div>
                  <div className={`text-[10px] font-normal ${printDocType === 'VERIFIKASI' ? 'text-emerald-100' : 'text-slate-500'}`}>
                    Cover Kontrol Berkas
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrintDocType('BUNDEL');
                  setBatchMode(true);
                }}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left font-semibold transition-all col-span-2 sm:col-span-1 ${
                  printDocType === 'BUNDEL'
                    ? 'bg-slate-900 text-white border-slate-950 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Layers className="w-4 h-4 shrink-0 text-emerald-400" />
                <div className="truncate">
                  <div>Bundel Lengkap SPJ</div>
                  <div className={`text-[10px] font-normal ${printDocType === 'BUNDEL' ? 'text-slate-300' : 'text-slate-500'}`}>
                    Cetak Sekaligus (Batch)
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Panel Penentuan Bulan & Tanggal Tanda Tangan Pembukuan Resmi */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/80 pb-2">
              <div className="flex items-center gap-1.5 font-bold text-emerald-950 text-xs">
                <Calendar className="w-4 h-4 text-emerald-700" />
                <span>Pengaturan Periode Bulan & Tanggal Tanda Tangan Resmi Dokumen</span>
              </div>
              <span className="text-[11px] text-emerald-800">
                Tercetak otomatis pada lembar tanda tangan BKU, Buku Bank, Kas Tunai, Pajak, dan BAST
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-2.5 text-xs">
              {/* 1. Pilih Bulan */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Bulan Pembukuan:
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => handlePrintMonthChange(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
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

              {/* 2. Dari Tanggal */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Dari Tanggal:
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => handleStartDateChange(e.target.value)}
                  className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* 3. Sampai Tanggal */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Sampai Tanggal:
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => handleEndDateChange(e.target.value)}
                  className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* 4. Tanggal Tanda Tangan */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tanggal Tanda Tangan:
                </label>
                <input
                  type="date"
                  value={signingDate}
                  onChange={(e) => setSigningDate(e.target.value)}
                  className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* 5. Tombol Cepat Tanggal */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Pilihan Cepat:
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setSigningDate(getEndOfMonthDate(schoolProfile.tahunAnggaran || 2026, selectedMonth))}
                    className="flex-1 px-1.5 py-1.5 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-[10px] font-semibold transition-colors shadow-2xs"
                    title="Set ke akhir bulan pembukuan terpilih"
                  >
                    Akhir Bln
                  </button>
                  {hasCustomDateRange ? (
                    <button
                      type="button"
                      onClick={() => handlePrintMonthChange('ALL')}
                      className="flex-1 px-1.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 rounded-lg text-[10px] font-semibold transition-colors shadow-2xs"
                      title="Reset filter rentang tanggal"
                    >
                      Reset
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSigningDate(new Date().toISOString().slice(0, 10))}
                      className="flex-1 px-1.5 py-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-lg text-[10px] font-semibold transition-colors shadow-2xs"
                      title="Set ke tanggal hari ini"
                    >
                      Hari Ini
                    </button>
                  )}
                </div>
              </div>

              {/* 6. Kota / Tempat Ttd */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tempat / Kota Ttd:
                </label>
                <input
                  type="text"
                  value={signingPlace}
                  onChange={(e) => setSigningPlace(e.target.value)}
                  placeholder="Lombok Tengah"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Context Options depending on Doc Type */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            {/* If single transaction-based (Kwitansi / Rincian / Verifikasi) */}
            {(printDocType === 'KWITANSI' || printDocType === 'RINCIAN' || printDocType === 'VERIFIKASI') && (
              <div className="flex items-center gap-2 flex-1 min-w-[260px]">
                <label className="font-semibold text-slate-700 whitespace-nowrap">Pilih Transaksi:</label>
                <select
                  value={selectedTrxId}
                  onChange={(e) => {
                    setSelectedTrxId(e.target.value);
                    const t = transactions.find((x) => x.id === e.target.value);
                    if (t) setSelectedTrxForReceipt(t);
                  }}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {transactions.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nomorKwitansi} · {t.namaVendor} · {formatRupiah(t.totalNetto)} ({t.uraianBelanja.slice(0, 30)}...)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* If BAST (Berita Acara Serah Terima) */}
            {printDocType === 'BAST' && (
              <div className="flex flex-col gap-2.5 w-full">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 flex-1">
                    {bastScope === 'SINGLE' && (
                      <div className="flex items-center gap-2 flex-1 min-w-[280px]">
                        <label className="font-semibold text-slate-700 whitespace-nowrap">Pilih Transaksi:</label>
                        <select
                          value={selectedTrxId}
                          onChange={(e) => {
                            setSelectedTrxId(e.target.value);
                            const t = transactions.find((x) => x.id === e.target.value);
                            if (t) setSelectedTrxForReceipt(t);
                          }}
                          className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        >
                          {transactions.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.nomorKwitansi} · {t.namaVendor} · {formatRupiah(t.totalNetto)} ({t.uraianBelanja.slice(0, 30)}...)
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* BAST Scope Switcher */}
                    <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
                      <span className="text-slate-600 font-semibold px-1 text-[11px]">Format BAST:</span>
                      <button
                        type="button"
                        onClick={() => setBastScope('SINGLE')}
                        className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
                          bastScope === 'SINGLE'
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        Per Transaksi Pengadaan
                      </button>
                      <button
                        type="button"
                        onClick={() => setBastScope('SUMMARY')}
                        className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
                          bastScope === 'SUMMARY'
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        Rekap Akhir Seluruh Pekerjaan (100%)
                      </button>
                    </div>
                  </div>

                  {/* Dedicated Action Buttons for BAST Preview */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportExcel}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold border border-slate-300 transition-colors shadow-2xs"
                      title="Unduh Data BAST Ini sebagai File Excel (.xlsx)"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Unduh Excel BAST</span>
                    </button>
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold shadow-sm transition-all active:scale-95"
                      title="Cetak Berita Acara Serah Terima (BAST)"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Cetak BAST Sekarang (A4)</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 text-xs">
                  {/* Custom BAST Number input */}
                  <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
                    <span className="text-slate-600 font-medium whitespace-nowrap">Nomor BAST:</span>
                    <input
                      type="text"
                      value={bastCustomNumber}
                      onChange={(e) => setBastCustomNumber(e.target.value)}
                      placeholder={defaultBastNumber}
                      className="w-full px-2.5 py-1 bg-slate-50 border border-slate-300 rounded font-mono text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  {/* Signature Mode */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-600 font-medium whitespace-nowrap">Tanda Tangan:</span>
                    <select
                      value={bastSignatureMode}
                      onChange={(e) => setBastSignatureMode(e.target.value as any)}
                      className="px-2 py-1 bg-slate-50 border border-slate-300 rounded text-xs"
                    >
                      <option value="2_PARTIES">2 Pihak (Penyedia & Kepala Sekolah)</option>
                      <option value="3_PARTIES">3 Pihak (+ Tim Pemeriksa/PPHP)</option>
                      <option value="4_PARTIES">4 Pihak (+ Tim Pemeriksa & Bendahara)</option>
                    </select>
                  </div>

                  {/* Kop Surat toggle */}
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={includeBastKop}
                      onChange={(e) => setIncludeBastKop(e.target.checked)}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Kop Surat Resmi</span>
                  </label>

                  {/* Materai toggle */}
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={forceMaterai}
                      onChange={(e) => setForceMaterai(e.target.checked)}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Materai Rp 10.000</span>
                  </label>

                  {/* Inspector name input */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-600 font-medium whitespace-nowrap">Tim Pemeriksa:</span>
                    <input
                      type="text"
                      value={bastInspectorName}
                      onChange={(e) => setBastInspectorName(e.target.value)}
                      placeholder="LALU SUHERMAN (Pelaksana)"
                      className="px-2 py-1 bg-slate-50 border border-slate-300 rounded text-xs w-48 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* If PEMERIKSAAN_BARANG (Surat Hasil Pemeriksaan) */}
            {printDocType === 'PEMERIKSAAN_BARANG' && (
              <div className="flex flex-col gap-2.5 w-full">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-1 min-w-[280px]">
                    <label className="font-semibold text-slate-700 whitespace-nowrap">Pilih Transaksi Belanja:</label>
                    <select
                      value={selectedTrxId}
                      onChange={(e) => {
                        setSelectedTrxId(e.target.value);
                        const t = transactions.find((x) => x.id === e.target.value);
                        if (t) setSelectedTrxForReceipt(t);
                      }}
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                    >
                      {transactions.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.nomorKwitansi} · {t.namaVendor} · {formatRupiah(t.totalNetto)} ({t.uraianBelanja.slice(0, 30)}...)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    {/* Kop Surat toggle */}
                    <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700">
                      <input
                        type="checkbox"
                        checked={includeBastKop}
                        onChange={(e) => setIncludeBastKop(e.target.checked)}
                        className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                      />
                      <span>Kop Surat Resmi</span>
                    </label>

                    {/* Inspector name input */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-600 font-medium whitespace-nowrap">Pemeriksa Barang:</span>
                      <input
                        type="text"
                        value={bastInspectorName}
                        onChange={(e) => setBastInspectorName(e.target.value)}
                        placeholder="Lalu Dedi Kurniawan"
                        className="px-2 py-1 bg-slate-50 border border-slate-300 rounded text-xs w-48 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Toggles for Kwitansi / Rincian */}
            {printDocType === 'KWITANSI' && (
              <div className="flex items-center gap-3 flex-wrap">
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={showItemDetails}
                    onChange={(e) => setShowItemDetails(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Sertakan Rincian Item Barang di Bawah Kwitansi</span>
                </label>

                <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={forceMaterai}
                    onChange={(e) => setForceMaterai(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Tampilkan Kotak Materai Rp 10.000</span>
                </label>

                <div className="flex items-center gap-1.5">
                  <span className="text-slate-600">Model Tanda Tangan:</span>
                  <select
                    value={signatureMode}
                    onChange={(e) => setSignatureMode(e.target.value as any)}
                    className="px-2 py-1 bg-slate-50 border border-slate-300 rounded text-xs"
                  >
                    <option value="3_PARTIES">3 Pihak (Kepala Sekolah, Bendahara, Rekanan)</option>
                    <option value="4_PARTIES">4 Pihak (+ Panitia/Pemeriksa Barang)</option>
                  </select>
                </div>
              </div>
            )}

            {/* Action Print Trigger Button */}
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-md transition-all active:scale-95"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Dokumen Sekarang (A4 / PDF)</span>
              </button>
            </div>
          </div>

          {/* Quick Notice Banner on Print Setup */}
          <div className="flex items-center gap-2 bg-blue-50 text-blue-900 border border-blue-200 p-2.5 rounded-xl text-[11px]">
            <Info className="w-4 h-4 text-blue-700 shrink-0" />
            <div className="leading-snug">
              <strong>Tips Cetak Siap Pakai:</strong> Pada kotak dialog print browser Anda (Chrome/Edge/Firefox), pilih <em>Destination: Simpan sebagai PDF</em> atau pilih printer Anda. Pastikan <em>Ukuran Kertas: A4</em>, <em>Margins: Default/Minimum</em>, dan centang opsi <em>&ldquo;Background graphics&rdquo; (Grafis latar belakang)</em> agar garis kop dinas dan tabel tercetak sempurna.
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Floating Action Bar on top of preview sheet */}
      <div className="print:hidden sticky top-2 z-30 w-full max-w-[800px] mb-3 px-4 py-2.5 bg-slate-900/95 backdrop-blur-md text-white rounded-xl shadow-2xl flex flex-wrap items-center justify-between gap-2 border border-slate-700 animate-in fade-in slide-in-from-top-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-bold text-slate-200">
            Pratinjau: <span className="text-emerald-300">{activeDocumentName}</span>
          </span>
          <span className="text-[11px] text-slate-400 hidden sm:inline font-mono">
            · {signingPlace}, {formatDateIndo(signingDate)}
          </span>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {/* Tombol Menu Awal */}
          <button
            type="button"
            onClick={handleBackToDashboard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg text-xs font-semibold border border-slate-700 transition-colors shadow-2xs"
            title="Kembali ke Dashboard / Menu Awal"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-emerald-400" />
            <span>Menu Awal</span>
          </button>

          {/* Tombol Unduh Excel */}
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
            title="Unduh Data Ini sebagai File Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-300" />
            <span>{printDocType === 'BAST' ? 'Unduh Excel BAST' : 'Unduh Excel'}</span>
          </button>

          {/* Tombol Cetak Dokumen */}
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-md active:scale-95 transition-all"
            title="Cetak Dokumen Sekarang (A4 / PDF)"
          >
            <Printer className="w-4 h-4" />
            <span>{printDocType === 'BAST' ? 'Cetak BAST Sekarang (A4)' : 'Cetak Dokumen'}</span>
          </button>
        </div>
      </div>

      {/* PRINTABLE A4 CANVAS CONTAINER */}
      <div className="printable-canvas-root w-full max-w-[800px] bg-white rounded-xl shadow-xl print:shadow-none print:w-full print:max-w-none print:m-0 print:p-0">
        {/* =========================================================================
            1. DOKUMEN KWITANSI PEMBAYARAN RESMI
           ========================================================================= */}
        {printDocType === 'KWITANSI' && activeTrx && (
          <div className="p-8 sm:p-10 text-slate-900 text-xs leading-relaxed bg-white kwitansi-print-card">
            {/* Kop Surat Resmi dengan Logo Kemdikdasmen */}
            <KopSurat schoolProfile={schoolProfile} />

            {/* Judul & Nomor Dokumen */}
            <div className="text-center mb-6">
              <h2 className="text-base sm:text-lg font-black tracking-wider uppercase underline underline-offset-4 decoration-slate-900">
                KWITANSI / BUKTI PEMBAYARAN
              </h2>
              <div className="text-xs font-mono font-bold text-slate-900 mt-1">
                Nomor: <span className="underline">{activeTrx.nomorKwitansi}</span>
              </div>
              <div className="text-[11px] text-slate-600 font-mono mt-0.5">
                No. Bukti Kas: {activeTrx.nomorBukti} · No. Transaksi: {activeTrx.nomorTransaksi}
              </div>
            </div>

            {/* Isi Kwitansi Standard Pemerintah */}
            <div className="space-y-3.5 mb-6 text-xs sm:text-[13px]">
              <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                <span className="w-40 font-semibold text-slate-800 shrink-0">Sudah terima dari</span>
                <span className="hidden sm:inline font-bold">:</span>
                <span className="font-bold text-slate-950 uppercase">
                  Kepala {schoolProfile.namaSekolah} ({schoolProfile.namaProgram})
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                <span className="w-40 font-semibold text-slate-800 shrink-0">Uang sejumlah</span>
                <span className="hidden sm:inline font-bold">:</span>
                <span className="font-mono font-bold text-slate-950 text-sm sm:text-base bg-slate-100 px-2 py-0.5 rounded print:bg-transparent print:p-0">
                  {formatRupiah(activeTrx.totalNetto)}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                <span className="w-40 font-semibold text-slate-800 shrink-0">Terbilang</span>
                <span className="hidden sm:inline font-bold">:</span>
                <span className="font-serif italic font-bold text-slate-950 bg-emerald-50/70 p-2 rounded border border-emerald-200/60 print:bg-transparent print:border-none print:p-0 leading-snug">
                  &ldquo;{terbilang(activeTrx.totalNetto)}&rdquo;
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
                <span className="w-40 font-semibold text-slate-800 shrink-0">Untuk pembayaran</span>
                <span className="hidden sm:inline font-bold">:</span>
                <div className="flex-1 text-slate-950 leading-relaxed font-medium">
                  {activeTrx.uraianBelanja}
                  <div className="text-xs text-slate-600 mt-1">
                    Kegiatan: <strong>{activeTrx.namaKegiatan}</strong> ({activeTrx.namaSumberDana})
                  </div>
                </div>
              </div>
            </div>

            {/* Rincian Finansial & Potongan Pajak */}
            <div className="bg-slate-50 border border-slate-300 rounded-lg p-3 sm:p-4 mb-5 print:bg-white print:border-slate-400">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-2">
                Rincian Pembayaran & Potongan Pajak:
              </div>
              <div className="grid grid-cols-2 gap-y-1.5 text-xs">
                <span className="text-slate-700">Jumlah Belanja Bruto:</span>
                <span className="text-right font-mono font-bold text-slate-950">
                  {formatRupiah(activeTrx.totalBruto)}
                </span>

                {activeTrx.pajakList.length === 0 ? (
                  <>
                    <span className="text-slate-600">Potongan Pajak:</span>
                    <span className="text-right font-mono text-slate-500">Rp 0 (Bebas Pajak)</span>
                  </>
                ) : (
                  activeTrx.pajakList.map((p) => (
                    <React.Fragment key={p.id}>
                      <span className="text-amber-900 pl-2">
                        - Potongan {p.namaPajak} ({p.tarifPersen}%):
                      </span>
                      <span className="text-right font-mono text-amber-900 font-semibold">
                        ({formatRupiah(p.nilaiPajak)})
                      </span>
                    </React.Fragment>
                  ))
                )}

                <div className="col-span-2 border-t border-slate-400 pt-1.5 mt-1 flex justify-between font-bold text-xs sm:text-sm">
                  <span className="text-slate-950 uppercase">Jumlah Bersih Dibayarkan (Netto):</span>
                  <span className="font-mono text-slate-950 font-black">
                    {formatRupiah(activeTrx.totalNetto)}
                  </span>
                </div>
              </div>
            </div>

            {/* Optional Rincian Item Belanja */}
            {showItemDetails && activeTrx.items && activeTrx.items.length > 0 && (
              <div className="mb-6 border border-slate-300 rounded-lg p-3 print:border-slate-400">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
                  Daftar Rincian Barang / Volume Belanja:
                </div>
                <table className="w-full text-left text-xs border border-slate-300">
                  <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                    <tr>
                      <th className="py-1.5 px-2 text-center w-8 border-r">No</th>
                      <th className="py-1.5 px-2 border-r">Nama Barang / Uraian</th>
                      <th className="py-1.5 px-2 text-center border-r">Volume</th>
                      <th className="py-1.5 px-2 text-center border-r">Satuan</th>
                      <th className="py-1.5 px-2 text-right border-r">Harga Satuan</th>
                      <th className="py-1.5 px-2 text-right">Jumlah (Rp)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {activeTrx.items.map((item, idx) => (
                      <tr key={item.id}>
                        <td className="py-1 px-2 text-center border-r font-mono">{idx + 1}</td>
                        <td className="py-1 px-2 border-r font-medium">{item.uraian}</td>
                        <td className="py-1 px-2 text-center border-r font-mono">{item.volume}</td>
                        <td className="py-1 px-2 text-center border-r">{item.satuan}</td>
                        <td className="py-1 px-2 text-right border-r font-mono">{formatRupiah(item.hargaSatuan, false)}</td>
                        <td className="py-1 px-2 text-right font-mono font-semibold">{formatRupiah(item.jumlah, false)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Kolom Tanda Tangan */}
            <div className="print-signature-block mt-6 pt-2">
              <div className="text-right text-xs text-slate-800 mb-3">
                {schoolProfile.desaKelurahan.split(',')[0] || 'Medas'}, {formatDateIndo(activeTrx.tanggalTransaksi)}
              </div>

              {signatureMode === '3_PARTIES' ? (
                <div className="print-signature-grid grid grid-cols-3 gap-2 text-center text-xs">
                  {/* 1. Mengetahui Kepala Sekolah */}
                  <div className="flex flex-col justify-between h-36">
                    <div>
                      <div className="font-semibold text-slate-800">Mengetahui / Menyetujui,</div>
                      <div className="font-medium text-slate-600">Kepala {schoolProfile.namaSekolah}</div>
                    </div>
                    <div>
                      <div className="font-bold underline text-slate-950 uppercase">
                        {schoolProfile.namaKepalaSekolah}
                      </div>
                      <div className="text-[11px] text-slate-600 font-mono">
                        NIP. {schoolProfile.nipKepalaSekolah || '-'}
                      </div>
                    </div>
                  </div>

                  {/* 2. Lunas Dibayar Bendahara */}
                  <div className="flex flex-col justify-between h-36">
                    <div>
                      <div className="font-semibold text-slate-800">Lunas Dibayar,</div>
                      <div className="font-medium text-slate-600">Bendahara Pengeluaran / SPJ</div>
                    </div>
                    <div>
                      <div className="font-bold underline text-slate-950 uppercase">
                        {schoolProfile.namaBendahara}
                      </div>
                      <div className="text-[11px] text-slate-600 font-mono">
                        NIP. {schoolProfile.nipBendahara || '-'}
                      </div>
                    </div>
                  </div>

                  {/* 3. Yang Menerima (Rekanan) */}
                  <div className="flex flex-col justify-between h-36">
                    <div>
                      <div className="font-semibold text-slate-800">Yang Menerima Pembayaran,</div>
                      <div className="font-medium text-slate-600 truncate">{activeTrx.namaVendor}</div>
                    </div>
                    <div className="relative">
                      {(forceMaterai || activeTrx.totalNetto >= 5000000) && (
                        <div className="materai-box inline-block border border-dashed border-slate-500 text-[9px] text-slate-500 px-2.5 py-0.5 rounded mb-1">
                          Materai Rp 10.000
                        </div>
                      )}
                      <div className="font-bold underline text-slate-950 uppercase">
                        {activeTrx.namaVendor}
                      </div>
                      <div className="text-[11px] text-slate-600">
                        {activeTrx.npwpNikVendor ? `NPWP/NIK: ${activeTrx.npwpNikVendor}` : 'Pihak Ketiga / Rekanan'}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* 4-Parties Signature */
                <div className="print-signature-grid grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="flex flex-col justify-between h-36">
                    <div>
                      <div className="font-semibold text-slate-800">Mengetahui,</div>
                      <div className="font-medium text-slate-600 text-[11px]">Kepala Sekolah</div>
                    </div>
                    <div>
                      <div className="font-bold underline text-slate-950 uppercase text-[11px]">
                        {schoolProfile.namaKepalaSekolah}
                      </div>
                      <div className="text-[10px] text-slate-600 font-mono">
                        NIP. {schoolProfile.nipKepalaSekolah}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between h-36">
                    <div>
                      <div className="font-semibold text-slate-800">Lunas Dibayar,</div>
                      <div className="font-medium text-slate-600 text-[11px]">Bendahara Pengeluaran</div>
                    </div>
                    <div>
                      <div className="font-bold underline text-slate-950 uppercase text-[11px]">
                        {schoolProfile.namaBendahara}
                      </div>
                      <div className="text-[10px] text-slate-600 font-mono">
                        NIP. {schoolProfile.nipBendahara}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between h-36">
                    <div>
                      <div className="font-semibold text-slate-800">Barang Diterima Baik,</div>
                      <div className="font-medium text-slate-600 text-[11px]">Penerima Hasil Pengadaan</div>
                    </div>
                    <div>
                      <div className="font-bold underline text-slate-950 uppercase text-[11px]">
                        ( .................................... )
                      </div>
                      <div className="text-[10px] text-slate-600">Tim Pelaksana / Pemeriksa</div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between h-36">
                    <div>
                      <div className="font-semibold text-slate-800">Penerima Uang,</div>
                      <div className="font-medium text-slate-600 truncate text-[11px]">{activeTrx.namaVendor}</div>
                    </div>
                    <div className="relative">
                      {(forceMaterai || activeTrx.totalNetto >= 5000000) && (
                        <div className="materai-box inline-block border border-dashed border-slate-500 text-[8px] text-slate-500 px-1 py-0.5 rounded mb-0.5">
                          Materai 10.000
                        </div>
                      )}
                      <div className="font-bold underline text-slate-950 uppercase text-[11px] truncate">
                        {activeTrx.namaVendor}
                      </div>
                      <div className="text-[10px] text-slate-600">Rekanan</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* =========================================================================
            2. DAFTAR RINCIAN BELANJA / FAKTUR PESANAN (NOTA SPJ)
           ========================================================================= */}
        {printDocType === 'RINCIAN' && activeTrx && (
          <div className="p-8 sm:p-10 text-slate-900 text-xs leading-relaxed bg-white kwitansi-print-card">
            {/* Kop Surat Resmi dengan Logo Kemdikdasmen */}
            <KopSurat schoolProfile={schoolProfile} />

            <div className="text-center mb-5">
              <h2 className="text-base sm:text-lg font-black tracking-wider uppercase underline underline-offset-4 decoration-slate-900">
                FAKTUR RINCIAN BELANJA / SURAT PESANAN BARANG & JASA
              </h2>
              <div className="text-xs font-mono font-bold text-slate-900 mt-1">
                Nomor: {activeTrx.nomorTransaksi}
              </div>
              <div className="text-[11px] text-slate-600 font-mono mt-0.5">
                Lampiran Kwitansi No: {activeTrx.nomorKwitansi} · Bukti Kas: {activeTrx.nomorBukti}
              </div>
            </div>

            {/* Informasi Rekanan & Pekerjaan */}
            <div className="grid grid-cols-2 gap-4 border border-slate-300 p-3.5 rounded-lg mb-5 bg-slate-50 print:bg-white text-xs">
              <div className="space-y-1">
                <div>
                  <span className="text-slate-600">Penyedia / Toko:</span>{' '}
                  <strong className="text-slate-950">{activeTrx.namaVendor}</strong>
                </div>
                <div>
                  <span className="text-slate-600">NPWP / NIK:</span>{' '}
                  <span className="font-mono">{activeTrx.npwpNikVendor || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-600">Alamat Penyedia:</span>{' '}
                  <span>{activeTrx.alamatVendor || '-'}</span>
                </div>
              </div>
              <div className="space-y-1">
                <div>
                  <span className="text-slate-600">Tanggal Transaksi:</span>{' '}
                  <strong className="text-slate-950">{formatDateIndo(activeTrx.tanggalTransaksi)}</strong>
                </div>
                <div>
                  <span className="text-slate-600">Nama Kegiatan:</span>{' '}
                  <span>{activeTrx.namaKegiatan}</span>
                </div>
                <div>
                  <span className="text-slate-600">Sumber Dana:</span>{' '}
                  <span>{activeTrx.namaSumberDana}</span>
                </div>
              </div>
            </div>

            {/* Tabel Item Belanja Lengkap */}
            <table className="w-full text-left text-xs border border-slate-400 mb-5">
              <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-400">
                <tr>
                  <th className="py-2 px-2.5 text-center w-8 border-r border-slate-400">No</th>
                  <th className="py-2 px-3 border-r border-slate-400">Uraian Nama Barang / Bahan / Upah</th>
                  <th className="py-2 px-2.5 text-center border-r border-slate-400">Volume</th>
                  <th className="py-2 px-2.5 text-center border-r border-slate-400">Satuan</th>
                  <th className="py-2 px-3 text-right border-r border-slate-400">Harga Satuan (Rp)</th>
                  <th className="py-2 px-3 text-right">Jumlah Total (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                {activeTrx.items.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="py-2 px-2.5 text-center border-r border-slate-300 font-mono">{idx + 1}</td>
                    <td className="py-2 px-3 border-r border-slate-300 font-medium text-slate-900">{item.uraian}</td>
                    <td className="py-2 px-2.5 text-center border-r border-slate-300 font-mono">{item.volume}</td>
                    <td className="py-2 px-2.5 text-center border-r border-slate-300">{item.satuan}</td>
                    <td className="py-2 px-3 text-right border-r border-slate-300 font-mono">{formatRupiah(item.hargaSatuan, false)}</td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-slate-950">{formatRupiah(item.jumlah, false)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t-2 border-slate-400 bg-slate-50 font-bold text-slate-950 print:bg-white">
                <tr>
                  <td colSpan={5} className="py-2 px-3 text-right uppercase border-r border-slate-400">
                    Jumlah Total Bruto:
                  </td>
                  <td className="py-2 px-3 text-right font-mono font-black text-sm">
                    {formatRupiah(activeTrx.totalBruto)}
                  </td>
                </tr>
                {activeTrx.pajakList.map((p) => (
                  <tr key={p.id} className="text-amber-900">
                    <td colSpan={5} className="py-1 px-3 text-right border-r border-slate-400">
                      Potongan {p.namaPajak} ({p.tarifPersen}%):
                    </td>
                    <td className="py-1 px-3 text-right font-mono font-semibold">
                      ({formatRupiah(p.nilaiPajak)})
                    </td>
                  </tr>
                ))}
                <tr className="border-t border-slate-400 bg-emerald-50/50 print:bg-white text-emerald-950">
                  <td colSpan={5} className="py-2 px-3 text-right uppercase border-r border-slate-400">
                    Jumlah Bersih Yang Diterima Rekanan (Netto):
                  </td>
                  <td className="py-2 px-3 text-right font-mono font-black text-sm text-slate-950">
                    {formatRupiah(activeTrx.totalNetto)}
                  </td>
                </tr>
              </tfoot>
            </table>

            {/* Terbilang */}
            <div className="mb-6 p-2.5 bg-slate-50 border border-slate-300 rounded font-serif italic text-xs print:bg-white">
              Terbilang: <strong>&ldquo;{terbilang(activeTrx.totalNetto)}&rdquo;</strong>
            </div>

            {/* Signatures */}
            <div className="print-signature-block print-signature-grid grid grid-cols-3 gap-2 text-center text-xs mt-6">
              <div className="flex flex-col justify-between h-32">
                <div>
                  <div className="font-semibold text-slate-800">Mengetahui,</div>
                  <div className="font-medium text-slate-600">Kepala {schoolProfile.namaSekolah}</div>
                </div>
                <div>
                  <div className="font-bold underline text-slate-950 uppercase">{schoolProfile.namaKepalaSekolah}</div>
                  <div className="text-[11px] font-mono">NIP. {schoolProfile.nipKepalaSekolah}</div>
                </div>
              </div>

              <div className="flex flex-col justify-between h-32">
                <div>
                  <div className="font-semibold text-slate-800">Penerima Barang / Jasa,</div>
                  <div className="font-medium text-slate-600">Tim Pelaksana Revitalisasi</div>
                </div>
                <div>
                  <div className="font-bold underline text-slate-950 uppercase">( ..................................... )</div>
                  <div className="text-[11px]">Pemeriksa Barang</div>
                </div>
              </div>

              <div className="flex flex-col justify-between h-32">
                <div>
                  <div className="font-semibold text-slate-800">Yang Menyerahkan,</div>
                  <div className="font-medium text-slate-600">{activeTrx.namaVendor}</div>
                </div>
                <div>
                  <div className="font-bold underline text-slate-950 uppercase">{activeTrx.namaVendor}</div>
                  <div className="text-[11px]">Pihak Rekanan / Toko</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            3. BERITA ACARA SERAH TERIMA (BAST) PENGADAAN BARANG & JASA RESMI
           ========================================================================= */}
        {/* =========================================================================
            3. BERITA ACARA SERAH TERIMA (BAST) SESUAI GAMBAR REFERENSI
           ========================================================================= */}
        {printDocType === 'BAST' && (
          <BastDocumentPreview
            schoolProfile={schoolProfile}
            activeTrx={activeTrx}
            activeVendor={activeVendor}
            activities={activities}
            bastScope={bastScope}
            resolvedBastNumber={bastScope === 'SINGLE' ? resolvedBastNumber : (bastCustomNumber || `027/BAST/SDN1MDS/${schoolProfile.tahunAnggaran}`)}
            bastNarrative={bastNarrative}
            signingDate={signingDate}
            signingPlace={signingPlace}
            includeBastKop={includeBastKop}
            forceMaterai={forceMaterai}
            bastInspectorName={bastInspectorName}
            bastSignatureMode={bastSignatureMode}
            onPrint={handlePrint}
            onExportExcel={handleExportExcel}
            onBackToDashboard={handleBackToDashboard}
            onViewInspection={() => setPrintDocType('PEMERIKSAAN_BARANG')}
            showActionToolbar={true}
          />
        )}

        {/* =========================================================================
            3.1 SURAT HASIL PEMERIKSAAN BARANG (FORMAT RESMI BERITA ACARA)
           ========================================================================= */}
        {printDocType === 'PEMERIKSAAN_BARANG' && (
          <PemeriksaanBarangDocumentPreview
            schoolProfile={schoolProfile}
            activeTrx={activeTrx}
            activeVendor={activeVendor}
            activities={activities}
            resolvedShpNumber={resolvedShpNumber}
            shpNarrative={bastNarrative}
            nomorSuratPesanan={activeTrx?.nomorFakturNota || activeTrx?.nomorTransaksi || `SP/001/REV/${schoolProfile.tahunAnggaran || '2026'}`}
            namaPekerjaan={activeTrx?.uraianBelanja || schoolProfile.namaProgram}
            pemeriksaNama={bastInspectorName}
            pemeriksaNip={schoolProfile.nipKetuaP2sp && schoolProfile.nipKetuaP2sp !== '-' ? schoolProfile.nipKetuaP2sp : '-'}
            signingDate={signingDate}
            signingPlace={signingPlace}
            includeKop={includeBastKop}
            onPrint={handlePrint}
            onExportExcel={handleExportExcel}
            onBackToDashboard={handleBackToDashboard}
            showActionToolbar={true}
          />
        )}

        {/* =========================================================================
            4. BUKU KAS UMUM (FORMAT RESMI 7 KOLOM SESUAI PDF FORM BKU FINAL)
           ========================================================================= */}
        {printDocType === 'BKU' && (
          <div className="p-8 sm:p-10 text-black text-xs leading-relaxed bg-white print:p-0">
            <BkuDocumentTable
              entries={bkuEntries}
              schoolProfile={schoolProfile}
              periodLabel={taxPeriodLabel}
              signingDate={signingDate}
              signingPlace={signingPlace}
              saldoAwalBulan={saldoAwalBulan}
              openingDate={
                startDate ||
                (selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM'
                  ? `${schoolProfile.tahunAnggaran || '2026'}-${selectedMonth}-01`
                  : '')
              }
              openingLabel={
                selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM'
                  ? `Saldo Kas Awal Bulan ${(months.find((m) => m.val === selectedMonth)?.label || '').replace(/^Bulan\s+/i, '')} (Pindahan)`
                  : `Saldo Kas Awal Periode ${formatDateShort(startDate)} (Pindahan)`
              }
              hasPeriodFilter={selectedMonth !== 'ALL' || hasCustomDateRange}
              summary={bkuPeriodSummary}
              taxSummary={bkuTaxSummary}
              showKopSuratOnScreen={true}
              showValidationAlerts={false}
              canDeleteMovement={false}
            />
          </div>
        )}

        {/* =========================================================================
            4. BUKU PEMBANTU BANK
           ========================================================================= */}
        {printDocType === 'BANK' && (
          <div className="p-8 sm:p-10 text-slate-900 text-xs leading-relaxed bg-white print:p-0">
            {/* Kop Surat dengan Logo Kemdikdasmen */}
            <KopSurat
              schoolProfile={schoolProfile}
              documentTitle="BUKU PEMBANTU BANK"
              documentSubtitle={`Program ${schoolProfile.namaProgram} · Rekening Bank BRI No. 470801000168305`}
            />

            <table className="w-full text-left text-xs border border-slate-400 mb-6">
              <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-400">
                <tr>
                  <th className="py-2 px-1 text-center w-8 border-r border-slate-400">No</th>
                  <th className="py-2 px-2 whitespace-nowrap border-r border-slate-400">Tanggal</th>
                  <th className="py-2 px-2 border-r border-slate-400">No. Bukti / Slip</th>
                  <th className="py-2 px-2 border-r border-slate-400">Uraian Transaksi Perbankan</th>
                  <th className="py-2 px-2 text-right border-r border-slate-400">Setoran (Debet)</th>
                  <th className="py-2 px-2 text-right border-r border-slate-400">Penarikan (Kredit)</th>
                  <th className="py-2 px-2 text-right">Saldo Bank (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                {bankEntries.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-slate-500 italic">
                      Tidak ada transaksi pada periode terpilih.
                    </td>
                  </tr>
                ) : (
                  bankEntries.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="py-1.5 px-1 text-center font-mono border-r border-slate-300">{idx + 1}</td>
                      <td className="py-1.5 px-2 whitespace-nowrap border-r border-slate-300">{formatDateShort(item.tanggal)}</td>
                      <td className="py-1.5 px-2 font-mono text-[11px] font-semibold border-r border-slate-300">{item.nomorBukti}</td>
                      <td className="py-1.5 px-2 border-r border-slate-300 font-medium">{item.uraian}</td>
                      <td className="py-1.5 px-2 text-right font-mono border-r border-slate-300">
                        {item.penerimaan > 0 ? formatRupiah(item.penerimaan, false) : '-'}
                      </td>
                      <td className="py-1.5 px-2 text-right font-mono border-r border-slate-300">
                        {item.pengeluaran > 0 ? formatRupiah(item.pengeluaran, false) : '-'}
                      </td>
                      <td className="py-1.5 px-2 text-right font-mono font-bold text-slate-950">
                        {formatRupiah(item.saldo, false)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {bankEntries.length > 0 && (
                <tfoot className="bg-slate-100 font-bold text-slate-950 border-t-2 border-slate-400 print:bg-slate-100">
                  <tr>
                    <td colSpan={4} className="py-2 px-2 text-right uppercase border-r border-slate-400">
                      Total Mutasi Periode Ini:
                    </td>
                    <td className="py-2 px-2 text-right font-mono border-r border-slate-400">
                      {formatRupiah(bankEntries.reduce((s, e) => s + e.penerimaan, 0), false)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono border-r border-slate-400">
                      {formatRupiah(bankEntries.reduce((s, e) => s + e.pengeluaran, 0), false)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono font-black">
                      {formatRupiah(bankEntries[bankEntries.length - 1].saldo, false)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>

            <div className="print-signature-block print-signature-grid grid grid-cols-3 gap-4 text-center text-xs mt-8">
              <div>
                <div className="font-semibold">Mengetahui,</div>
                <div className="font-semibold">Kepala {schoolProfile.namaSekolah}</div>
                <div className="h-20" />
                <div className="font-bold underline uppercase">{schoolProfile.namaKepalaSekolah}</div>
                <div className="text-[11px] font-mono">NIP. {schoolProfile.nipKepalaSekolah}</div>
              </div>
              <div>
                <div className="font-semibold">Menyetujui,</div>
                <div className="font-semibold">Ketua Panitia Pembangunan (P2SP)</div>
                <div className="h-20" />
                <div className="font-bold underline uppercase">{schoolProfile.namaKetuaP2sp || 'Lalu Dedi Kurniawan'}</div>
                <div className="text-[11px] font-mono">
                  {schoolProfile.nipKetuaP2sp && schoolProfile.nipKetuaP2sp !== '-' ? `NIP. ${schoolProfile.nipKetuaP2sp}` : 'Ketua P2SP'}
                </div>
              </div>
              <div>
                <div className="font-semibold">
                  {signingPlace}, {formatDateIndo(signingDate)}
                </div>
                <div className="font-semibold">Bendahara Pengeluaran</div>
                <div className="h-20" />
                <div className="font-bold underline uppercase">{schoolProfile.namaBendahara}</div>
                <div className="text-[11px] font-mono">NIP. {schoolProfile.nipBendahara}</div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            5. BUKU KAS TUNAI
           ========================================================================= */}
        {printDocType === 'TUNAI' && (
          <div className="p-8 sm:p-10 text-slate-900 text-xs leading-relaxed bg-white print:p-0">
            {/* Kop Surat dengan Logo Kemdikdasmen */}
            <KopSurat
              schoolProfile={schoolProfile}
              documentTitle="BUKU PEMBANTU KAS TUNAI"
              documentSubtitle={`Program ${schoolProfile.namaProgram} · Mutasi Fisik Brankas Bendahara`}
            />

            <table className="w-full text-left text-xs border border-slate-400 mb-6">
              <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-400">
                <tr>
                  <th className="py-2 px-1 text-center w-8 border-r border-slate-400">No</th>
                  <th className="py-2 px-2 whitespace-nowrap border-r border-slate-400">Tanggal</th>
                  <th className="py-2 px-2 border-r border-slate-400">No. Bukti</th>
                  <th className="py-2 px-2 border-r border-slate-400">Uraian Transaksi Kas Tunai</th>
                  <th className="py-2 px-2 text-right border-r border-slate-400">Penerimaan (Debet)</th>
                  <th className="py-2 px-2 text-right border-r border-slate-400">Pengeluaran (Kredit)</th>
                  <th className="py-2 px-2 text-right">Saldo Kas Tunai (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                {cashEntries.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-slate-500 italic">
                      Tidak ada transaksi kas tunai pada periode terpilih.
                    </td>
                  </tr>
                ) : (
                  cashEntries.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="py-1.5 px-1 text-center font-mono border-r border-slate-300">{idx + 1}</td>
                      <td className="py-1.5 px-2 whitespace-nowrap border-r border-slate-300">{formatDateShort(item.tanggal)}</td>
                      <td className="py-1.5 px-2 font-mono text-[11px] font-semibold border-r border-slate-300">{item.nomorBukti}</td>
                      <td className="py-1.5 px-2 border-r border-slate-300 font-medium">{item.uraian}</td>
                      <td className="py-1.5 px-2 text-right font-mono border-r border-slate-300">
                        {item.penerimaan > 0 ? formatRupiah(item.penerimaan, false) : '-'}
                      </td>
                      <td className="py-1.5 px-2 text-right font-mono border-r border-slate-300">
                        {item.pengeluaran > 0 ? formatRupiah(item.pengeluaran, false) : '-'}
                      </td>
                      <td className="py-1.5 px-2 text-right font-mono font-bold text-slate-950">
                        {formatRupiah(item.saldo, false)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {cashEntries.length > 0 && (
                <tfoot className="bg-slate-100 font-bold text-slate-950 border-t-2 border-slate-400 print:bg-slate-100">
                  <tr>
                    <td colSpan={4} className="py-2 px-2 text-right uppercase border-r border-slate-400">
                      Total Mutasi Kas Tunai Periode Ini:
                    </td>
                    <td className="py-2 px-2 text-right font-mono border-r border-slate-400">
                      {formatRupiah(cashEntries.reduce((s, e) => s + e.penerimaan, 0), false)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono border-r border-slate-400">
                      {formatRupiah(cashEntries.reduce((s, e) => s + e.pengeluaran, 0), false)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono font-black">
                      {formatRupiah(cashEntries[cashEntries.length - 1].saldo, false)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>

            <div className="print-signature-block print-signature-grid grid grid-cols-3 gap-4 text-center text-xs mt-8">
              <div>
                <div className="font-semibold">Mengetahui,</div>
                <div className="font-semibold">Kepala {schoolProfile.namaSekolah}</div>
                <div className="h-20" />
                <div className="font-bold underline uppercase">{schoolProfile.namaKepalaSekolah}</div>
                <div className="text-[11px] font-mono">NIP. {schoolProfile.nipKepalaSekolah}</div>
              </div>
              <div>
                <div className="font-semibold">Menyetujui,</div>
                <div className="font-semibold">Ketua Panitia Pembangunan (P2SP)</div>
                <div className="h-20" />
                <div className="font-bold underline uppercase">{schoolProfile.namaKetuaP2sp || 'Lalu Dedi Kurniawan'}</div>
                <div className="text-[11px] font-mono">
                  {schoolProfile.nipKetuaP2sp && schoolProfile.nipKetuaP2sp !== '-' ? `NIP. ${schoolProfile.nipKetuaP2sp}` : 'Ketua P2SP'}
                </div>
              </div>
              <div>
                <div className="font-semibold">
                  {signingPlace}, {formatDateIndo(signingDate)}
                </div>
                <div className="font-semibold">Bendahara Pengeluaran</div>
                <div className="h-20" />
                <div className="font-bold underline uppercase">{schoolProfile.namaBendahara}</div>
                <div className="text-[11px] font-mono">NIP. {schoolProfile.nipBendahara}</div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            6. BUKU PEMBANTU PAJAK (FORMAT RESMI 10 KOLOM SESUAI PDF LAMPIRAN)
           ========================================================================= */}
        {printDocType === 'PAJAK' && (
          <div className="p-8 sm:p-10 text-black text-xs leading-relaxed bg-white print:p-0">
            <TaxBookDocumentTable
              entries={taxEntries}
              schoolProfile={schoolProfile}
              periodLabel={taxPeriodLabel}
              signingDate={signingDate}
              signingPlace={signingPlace}
              saldoAwalPeriode={taxSaldoAwalPeriode}
              showKopSuratOnScreen={true}
              canEdit={false}
            />
          </div>
        )}

        {/* =========================================================================
            7. LEMBAR VERIFIKASI KELENGKAPAN SPJ (COVER KONTROL BERKAS)
           ========================================================================= */}
        {printDocType === 'VERIFIKASI' && activeTrx && (
          <div className="p-8 sm:p-10 text-slate-900 text-xs leading-relaxed bg-white kwitansi-print-card">
            {/* Kop Surat dengan Logo Kemdikdasmen */}
            <KopSurat
              schoolProfile={schoolProfile}
              documentTitle="LEMBAR KENDALI & VERIFIKASI KELENGKAPAN DOKUMEN SPJ"
              documentSubtitle={`Revitalisasi ${schoolProfile.namaSekolah} Tahun Anggaran ${schoolProfile.tahunAnggaran}`}
            />

            <div className="border border-slate-400 p-4 rounded-lg mb-6 space-y-2 bg-slate-50 print:bg-white text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-600">Nomor Transaksi:</span>{' '}
                  <strong className="font-mono">{activeTrx.nomorTransaksi}</strong>
                </div>
                <div>
                  <span className="text-slate-600">Nomor Bukti Kas (BKU):</span>{' '}
                  <strong className="font-mono">{activeTrx.nomorBukti}</strong>
                </div>
                <div>
                  <span className="text-slate-600">Nomor Kwitansi:</span>{' '}
                  <strong className="font-mono">{activeTrx.nomorKwitansi}</strong>
                </div>
                <div>
                  <span className="text-slate-600">Tanggal Transaksi:</span>{' '}
                  <strong>{formatDateIndo(activeTrx.tanggalTransaksi)}</strong>
                </div>
                <div>
                  <span className="text-slate-600">Penyedia / Toko:</span>{' '}
                  <strong>{activeTrx.namaVendor}</strong>
                </div>
                <div>
                  <span className="text-slate-600">Nilai Netto Dibayarkan:</span>{' '}
                  <strong className="font-mono text-emerald-900">{formatRupiah(activeTrx.totalNetto)}</strong>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-300">
                <span className="text-slate-600">Uraian Belanja:</span>{' '}
                <span>{activeTrx.uraianBelanja}</span>
              </div>
            </div>

            <div className="mb-6">
              <div className="font-bold text-slate-950 uppercase border-b border-slate-300 pb-1 mb-3">
                Checklist Verifikasi Dokumen Pendukung Fisik & Keuangan:
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center gap-3 p-2 border rounded bg-slate-50/50 print:bg-white">
                  <div className="w-5 h-5 border-2 border-slate-700 rounded flex items-center justify-center font-bold text-slate-900">
                    {activeTrx.checklist.notaFaktur ? '✓' : ''}
                  </div>
                  <div className="flex-1">
                    <strong>1. Nota / Faktur Asli dari Toko / Rekanan</strong>
                    <div className="text-[11px] text-slate-500">Memuat rincian nama barang, kuantum, harga satuan, cap dan tanda tangan toko asli.</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-2 border rounded bg-slate-50/50 print:bg-white">
                  <div className="w-5 h-5 border-2 border-slate-700 rounded flex items-center justify-center font-bold text-slate-900">
                    {activeTrx.checklist.kwitansi ? '✓' : ''}
                  </div>
                  <div className="flex-1">
                    <strong>2. Kwitansi Resmi Pembayaran Sekolah</strong>
                    <div className="text-[11px] text-slate-500">Telah dibubuhi materai Rp 10.000 jika disyaratkan dan ditandatangani 3 pihak.</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-2 border rounded bg-slate-50/50 print:bg-white">
                  <div className="w-5 h-5 border-2 border-slate-700 rounded flex items-center justify-center font-bold text-slate-900">
                    {activeTrx.checklist.buktiPembayaran ? '✓' : ''}
                  </div>
                  <div className="flex-1">
                    <strong>3. Bukti Transaksi Perbankan / Kwitansi Pengeluaran Tunai</strong>
                    <div className="text-[11px] text-slate-500">Slip transfer bank penerima atau daftar tanda terima uang upah pekerja/tukang.</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-2 border rounded bg-slate-50/50 print:bg-white">
                  <div className="w-5 h-5 border-2 border-slate-700 rounded flex items-center justify-center font-bold text-slate-900">
                    {activeTrx.checklist.buktiPajak ? '✓' : ''}
                  </div>
                  <div className="flex-1">
                    <strong>4. Bukti Penyetoran Pajak ke Kas Negara (NTPN / BPN)</strong>
                    <div className="text-[11px] text-slate-500">Cetak Bukti Penerimaan Negara (BPN) yang memuat Nomor Transaksi Penerimaan Negara (NTPN).</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-2 border rounded bg-slate-50/50 print:bg-white">
                  <div className="w-5 h-5 border-2 border-slate-700 rounded flex items-center justify-center font-bold text-slate-900">
                    {activeTrx.checklist.dokumentasiBarang ? '✓' : ''}
                  </div>
                  <div className="flex-1">
                    <strong>5. Dokumentasi Foto Fisik Sebelum dan Sesudah</strong>
                    <div className="text-[11px] text-slate-500">Foto barang material di lokasi sekolah atau foto progres pelaksanaan fisik kegiatan.</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-950 font-medium mb-6 print:bg-white print:border-slate-400">
              <strong>Kesimpulan Hasil Verifikasi:</strong> Dokumen transaksi belanja dinyatakan{' '}
              <strong className="underline uppercase">{activeTrx.statusDokumen === 'LENGKAP' ? 'LENGKAP & SAH' : 'BELUM LENGKAP'}</strong>{' '}
              untuk dipertanggungjawabkan dalam Berkas SPJ Revitalisasi SDN 1 Medas Tahun Anggaran 2026.
            </div>

            <div className="print-signature-block text-xs mt-8">
              <div className="text-right text-[11px] text-slate-700 mb-3">
                {signingPlace}, {formatDateIndo(signingDate)}
              </div>
              <div className="print-signature-grid grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="font-semibold">Mengetahui,</div>
                  <div className="font-semibold">Kepala {schoolProfile.namaSekolah}</div>
                  <div className="h-20" />
                  <div className="font-bold underline uppercase">{schoolProfile.namaKepalaSekolah}</div>
                  <div className="text-[11px] font-mono">NIP. {schoolProfile.nipKepalaSekolah}</div>
                </div>
                <div>
                  <div className="font-semibold">Menyetujui,</div>
                  <div className="font-semibold">Ketua Panitia Pembangunan (P2SP)</div>
                  <div className="h-20" />
                  <div className="font-bold underline uppercase">{schoolProfile.namaKetuaP2sp || 'Lalu Dedi Kurniawan'}</div>
                  <div className="text-[11px] font-mono">
                    {schoolProfile.nipKetuaP2sp && schoolProfile.nipKetuaP2sp !== '-' ? `NIP. ${schoolProfile.nipKetuaP2sp}` : 'Ketua P2SP'}
                  </div>
                </div>
                <div>
                  <div className="font-semibold">Diverifikasi Oleh,</div>
                  <div className="font-semibold">Bendahara Pengeluaran / SPJ</div>
                  <div className="h-20" />
                  <div className="font-bold underline uppercase">{schoolProfile.namaBendahara}</div>
                  <div className="text-[11px] font-mono">NIP. {schoolProfile.nipBendahara}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            8. BUNDEL LENGKAP SPJ (BATCH PRINT ALL TRANSACTIONS)
           ========================================================================= */}
        {printDocType === 'BUNDEL' && (
          <div className="space-y-12">
            {transactions.map((trx, index) => (
              <div key={trx.id} className="print-page-break p-8 sm:p-10 text-slate-900 text-xs leading-relaxed bg-white">
                {/* Kop Surat dengan Logo Kemdikdasmen */}
                <KopSurat
                  schoolProfile={schoolProfile}
                  documentTitle={`KWITANSI PEMBAYARAN SPJ #${index + 1}`}
                  documentSubtitle={`Program ${schoolProfile.namaProgram} · Tahun Anggaran ${schoolProfile.tahunAnggaran}`}
                />

                <div className="text-center mb-6">
                  <h2 className="text-base sm:text-lg font-black uppercase underline">KWITANSI / BUKTI PEMBAYARAN</h2>
                  <div className="text-xs font-mono font-bold mt-1">Nomor: {trx.nomorKwitansi}</div>
                  <div className="text-[11px] text-slate-600 font-mono">
                    Ref. BKU: {trx.nomorBukti} · No. Transaksi: {trx.nomorTransaksi}
                  </div>
                </div>

                <div className="space-y-3 mb-6 text-xs sm:text-[13px]">
                  <div className="flex gap-4">
                    <span className="w-36 font-semibold text-slate-800">Sudah terima dari:</span>
                    <strong className="uppercase">{schoolProfile.namaSekolah}</strong>
                  </div>
                  <div className="flex gap-4">
                    <span className="w-36 font-semibold text-slate-800">Uang sejumlah:</span>
                    <strong className="font-mono text-sm">{formatRupiah(trx.totalNetto)}</strong>
                  </div>
                  <div className="flex gap-4">
                    <span className="w-36 font-semibold text-slate-800">Terbilang:</span>
                    <span className="font-serif italic font-bold">&ldquo;{terbilang(trx.totalNetto)}&rdquo;</span>
                  </div>
                  <div className="flex gap-4">
                    <span className="w-36 font-semibold text-slate-800">Untuk pembayaran:</span>
                    <div>
                      {trx.uraianBelanja}
                      <div className="text-xs text-slate-600 mt-0.5">
                        Kegiatan: <strong>{trx.namaKegiatan}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Items preview */}
                <div className="border border-slate-300 rounded p-3 mb-6">
                  <div className="font-bold text-xs uppercase mb-2">Rincian Belanja:</div>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b font-bold text-left">
                        <th className="py-1">Uraian</th>
                        <th className="py-1 text-center">Vol</th>
                        <th className="py-1 text-right">Harga</th>
                        <th className="py-1 text-right">Jumlah</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trx.items.map((i) => (
                        <tr key={i.id} className="border-b border-slate-200">
                          <td className="py-1">{i.uraian}</td>
                          <td className="py-1 text-center font-mono">{i.volume} {i.satuan}</td>
                          <td className="py-1 text-right font-mono">{formatRupiah(i.hargaSatuan, false)}</td>
                          <td className="py-1 text-right font-mono font-semibold">{formatRupiah(i.jumlah, false)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="flex justify-between font-bold text-xs pt-2 mt-1 border-t">
                    <span>Jumlah Netto Dibayarkan:</span>
                    <span className="font-mono text-sm">{formatRupiah(trx.totalNetto)}</span>
                  </div>
                </div>

                {/* Tanda Tangan */}
                <div className="print-signature-block print-signature-grid grid grid-cols-3 gap-2 text-center text-xs mt-6">
                  <div>
                    <div className="font-semibold">Mengetahui,</div>
                    <div className="font-medium text-slate-600">Kepala Sekolah</div>
                    <div className="h-20" />
                    <div className="font-bold underline uppercase">{schoolProfile.namaKepalaSekolah}</div>
                    <div className="text-[11px] font-mono">NIP. {schoolProfile.nipKepalaSekolah}</div>
                  </div>
                  <div>
                    <div className="font-semibold">Lunas Dibayar,</div>
                    <div className="font-medium text-slate-600">Bendahara Pengeluaran</div>
                    <div className="h-20" />
                    <div className="font-bold underline uppercase">{schoolProfile.namaBendahara}</div>
                    <div className="text-[11px] font-mono">NIP. {schoolProfile.nipBendahara}</div>
                  </div>
                  <div>
                    <div className="font-semibold">Penerima Uang,</div>
                    <div className="font-medium text-slate-600 truncate">{trx.namaVendor}</div>
                    <div className="h-20" />
                    <div className="font-bold underline uppercase">{trx.namaVendor}</div>
                    <div className="text-[11px]">Rekanan</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Floating Action Toolbar (Always accessible when scrolled down) */}
      <div className="print:hidden w-full max-w-[800px] mt-4 mb-10 p-4 bg-white border border-slate-200 rounded-2xl shadow-xl flex flex-wrap items-center justify-between gap-3 text-xs animate-in fade-in">
        <div>
          <div className="font-bold text-slate-900">
            Dokumen: <span className="text-emerald-700">{activeDocumentName}</span>
          </div>
          <div className="text-[11px] text-slate-500">
            Format resmi A4 · Tanggal Ttd: <strong>{signingPlace}, {formatDateIndo(signingDate)}</strong>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto flex-wrap">
          {/* Tombol Kembali ke Menu Awal */}
          <button
            type="button"
            onClick={handleBackToDashboard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-semibold transition-colors border border-slate-200 shadow-2xs"
            title="Kembali ke Dashboard Utama"
          >
            <LayoutDashboard className="w-4 h-4 text-emerald-700" />
            <span>Kembali ke Menu Awal</span>
          </button>

          {/* Tombol Unduh Excel */}
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-xl font-bold transition-colors shadow-2xs"
            title="Unduh Data Ini sebagai File Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>{printDocType === 'BAST' ? 'Unduh Excel BAST (.xlsx)' : printDocType === 'PEMERIKSAAN_BARANG' ? 'Unduh Excel SHP (.xlsx)' : 'Unduh Excel (.xlsx)'}</span>
          </button>

          {/* Tombol Cetak Dokumen */}
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95"
            title="Cetak Dokumen Sekarang (A4 / Simpan PDF)"
          >
            <Printer className="w-4 h-4" />
            <span>{printDocType === 'BAST' ? 'Cetak BAST Sekarang (A4)' : printDocType === 'PEMERIKSAAN_BARANG' ? 'Cetak Surat Hasil Pemeriksaan (A4)' : 'Cetak Dokumen Sekarang (A4)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
