import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Landmark,
  Wallet,
  Receipt,
  FileText,
  TableProperties,
  PlusCircle,
  ArrowRightLeft,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Printer,
  FileCheck,
  LayoutDashboard,
  FileSpreadsheet,
  Download,
  ChevronDown,
  ClipboardCheck,
  Boxes,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useApp, ViewType } from '../../context/AppContext';
import {
  generateBkuEntries,
  generateBankEntries,
  generateCashEntries,
  generateTaxBookEntries,
  getKasReconciliationSummary,
  getBkuTaxReconciliationSummary,
} from '../../utils/ledgerGenerator';
import { formatRupiah, formatDateShort } from '../../utils/formatters';
import { exportFullExcel, exportBkuFormattedExcel, exportTaxBookFormattedExcel } from '../../utils/excelHelper';
import {
  extractBkuAnalysisRecords,
  aggregateByMaterialGroup,
  aggregateLaborAndBorongan,
  formatVolumeSummaryList,
} from '../../utils/materialAnalysis';

interface SpjBookNavbarProps {
  activeTab: 'bku' | 'bankbook' | 'cashbook' | 'taxbook' | 'receipts' | 'recap' | 'analysis';
}

export const SpjBookNavbar: React.FC<SpjBookNavbarProps> = ({ activeTab }) => {
  const {
    transactions,
    kasMovements,
    schoolProfile,
    vendors,
    taxSettings,
    setCurrentView,
    setIsTrxModalOpen,
    setIsKasMovementModalOpen,
    setEditingTrx,
    currentRole,
    openPrintCenter,
    taxPaymentSource,
    showToast,
  } = useApp();

  const [isExcelDropdownOpen, setIsExcelDropdownOpen] = useState(false);

  const kasSummary = useMemo(() => {
    return getKasReconciliationSummary(transactions, kasMovements, taxPaymentSource);
  }, [transactions, kasMovements, taxPaymentSource]);

  // Tax summary (unremitted / remitted)
  const taxSummary = useMemo(() => {
    let belumSetor = 0;
    let totalPajak = 0;
    transactions.forEach((t) => {
      t.pajakList.forEach((p) => {
        if (p.sifatPajak === 'TIDAK_DIPOTONG' || p.nilaiPajak <= 0) return;
        totalPajak += p.nilaiPajak;
        if (p.statusSetor !== 'SUDAH_SETOR') {
          belumSetor += p.nilaiPajak;
        }
      });
    });
    return { belumSetor, totalPajak };
  }, [transactions]);

  const handleDownloadActiveBookExcel = () => {
    const wb = XLSX.utils.book_new();
    const schoolNameClean = schoolProfile.namaSekolah.replace(/\s+/g, '_');

    if (activeTab === 'bku') {
      const bkuEntries = generateBkuEntries(transactions, kasMovements, taxPaymentSource);
      const bkuTaxSummary = getBkuTaxReconciliationSummary(transactions);
      exportBkuFormattedExcel({
        entries: bkuEntries,
        schoolProfile,
        summary: {
          totalPenerimaan: kasSummary.totalPenerimaan,
          totalPengeluaran: kasSummary.totalPengeluaran,
          saldoBku: kasSummary.saldoBku,
          saldoBank: kasSummary.saldoBank,
          saldoTunai: kasSummary.saldoTunai,
        },
        taxSummary: bkuTaxSummary,
      });
      showToast('Dokumen Excel BKU resmi (sesuai lembar cetak) berhasil diunduh');
      return;
    } else if (activeTab === 'bankbook') {
      const bankEntries = generateBankEntries(transactions, kasMovements, taxPaymentSource);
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
      XLSX.writeFile(wb, `Buku_Bank_${schoolNameClean}_2026.xlsx`);
      showToast('Dokumen Excel Buku Bank berhasil diunduh');
    } else if (activeTab === 'cashbook') {
      const cashEntries = generateCashEntries(transactions, kasMovements, taxPaymentSource);
      const data = cashEntries.map((e, idx) => ({
        No: idx + 1,
        Tanggal: formatDateShort(e.tanggal),
        'No. Bukti Kas': e.nomorBukti,
        'Uraian Kas Tunai': e.uraian,
        'Penerimaan Kas (Debet) Rp': e.penerimaan,
        'Pengeluaran Kas (Kredit) Rp': e.pengeluaran,
        'Saldo Kas Tunai (Rp)': e.saldo,
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Buku Kas Tunai');
      XLSX.writeFile(wb, `Buku_Kas_Tunai_${schoolNameClean}_2026.xlsx`);
      showToast('Dokumen Excel Buku Kas Tunai berhasil diunduh');
    } else if (activeTab === 'taxbook') {
      const taxEntries = generateTaxBookEntries(transactions);
      exportTaxBookFormattedExcel({
        entries: taxEntries,
        periodLabel: `Tahun Anggaran ${schoolProfile.tahunAnggaran || '2026'}`,
        schoolProfile,
      });
      showToast('Dokumen Excel Buku Pembantu Pajak resmi berhasil diunduh');
      return;
    } else if (activeTab === 'recap') {
      const data = transactions.map((t, idx) => ({
        No: idx + 1,
        Tanggal: formatDateShort(t.tanggalTransaksi),
        'Nomor Bukti': t.nomorBukti,
        Penyedia: t.namaVendor,
        'Uraian Belanja': t.uraianBelanja,
        'Jenis Belanja': t.namaJenisBelanja,
        'Nilai Bruto (Rp)': t.totalBruto,
        'Nilai Pajak (Rp)': t.totalPajak,
        'Nilai Netto (Rp)': t.totalNetto,
        'Status Berkas': t.statusDokumen,
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Rekapitulasi Belanja');
      XLSX.writeFile(wb, `Rekap_Belanja_${schoolNameClean}_2026.xlsx`);
      showToast('Dokumen Excel Rekap Belanja berhasil diunduh');
    } else if (activeTab === 'analysis') {
      const records = extractBkuAnalysisRecords(transactions);
      const groups = aggregateByMaterialGroup(records, true);
      const labor = aggregateLaborAndBorongan(records);
      const wsMat = XLSX.utils.json_to_sheet(
        groups.map((g, idx) => ({
          No: idx + 1,
          'Jenis Belanja Bahan': g.meta.label,
          'Akumulasi Volume': formatVolumeSummaryList(g.volumeByUnit),
          'Jml Nota BKU': g.transactionCount,
          'Akumulasi Nilai Bruto (Rp)': g.totalBruto,
          'Porsi (%)': `${g.sharePct}%`,
        }))
      );
      const wsLabor = XLSX.utils.json_to_sheet(
        labor.map((lb, idx) => ({
          No: idx + 1,
          'Skema Upah': lb.isBorongan ? 'Borongan / Paket' : 'Harian / HOK',
          'Uraian Pekerjaan': lb.uraianPekerjaan,
          Kegiatan: lb.namaKegiatan,
          Volume: lb.totalVolume,
          Satuan: lb.satuan,
          'Nilai Upah (Rp)': lb.totalBruto,
        }))
      );
      XLSX.utils.book_append_sheet(wb, wsMat, 'Jenis Bahan Material');
      XLSX.utils.book_append_sheet(wb, wsLabor, 'Upah & Borongan');
      XLSX.writeFile(wb, `Analisis_Material_Upah_${schoolNameClean}_2026.xlsx`);
      showToast('Dokumen Excel Analisis Material & Upah berhasil diunduh');
    } else {
      const data = transactions.map((t, idx) => ({
        No: idx + 1,
        Tanggal: formatDateShort(t.tanggalTransaksi),
        'Nomor Kwitansi': t.nomorKwitansi,
        'Nomor Bukti Kas': t.nomorBukti,
        'Penyedia / Rekanan': t.namaVendor,
        'Uraian Belanja': t.uraianBelanja,
        'Nilai Bruto (Rp)': t.totalBruto,
        'Potongan Pajak (Rp)': t.totalPajak,
        'Nilai Netto (Rp)': t.totalNetto,
        'Status Dokumen': t.statusDokumen,
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Daftar Kwitansi SPJ');
      XLSX.writeFile(wb, `Kwitansi_SPJ_${schoolNameClean}_2026.xlsx`);
      showToast('Dokumen Excel Kwitansi SPJ berhasil diunduh');
    }
  };

  const handleDownloadBastExcel = () => {
    const wb = XLSX.utils.book_new();
    const schoolNameClean = schoolProfile.namaSekolah.replace(/\s+/g, '_');
    const items = transactions.flatMap((t) => t.items);
    const data = items.map((it, idx) => ({
      No: idx + 1,
      'Nama Barang / Jasa': it.uraian,
      Volume: it.volume,
      Satuan: it.satuan,
      'Harga Satuan (Rp)': it.hargaSatuan,
      'Jumlah Nilai (Rp)': it.jumlah,
      Kondisi: 'Baik',
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'BAST');
    XLSX.writeFile(wb, `BAST_Pengadaan_${schoolNameClean}_2026.xlsx`);
    showToast('Dokumen Excel BAST berhasil diunduh');
  };

  const handleDownloadShpExcel = () => {
    const wb = XLSX.utils.book_new();
    const schoolNameClean = schoolProfile.namaSekolah.replace(/\s+/g, '_');
    const items = transactions.flatMap((t) => t.items);
    const data = items.map((it, idx) => ({
      No: idx + 1,
      'Nama Barang / Jasa': it.uraian,
      Volume: it.volume,
      Satuan: it.satuan,
      'Harga Satuan (Rp)': it.hargaSatuan,
      'Jumlah Nilai (Rp)': it.jumlah,
      Spesifikasi: 'Sesuai',
      Kondisi: 'Baik',
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Hasil Pemeriksaan');
    XLSX.writeFile(wb, `SHP_Pemeriksaan_${schoolNameClean}_2026.xlsx`);
    showToast('Dokumen Excel Surat Hasil Pemeriksaan (SHP) berhasil diunduh');
  };

  const handleDownloadFullExcel = () => {
    exportFullExcel(transactions, vendors, taxSettings, schoolProfile.namaSekolah, kasMovements);
    showToast('Seluruh Buku Pembukuan (Multi-Sheet) berhasil diunduh ke Excel');
  };

  const getActiveTabLabel = () => {
    switch (activeTab) {
      case 'bku':
        return 'BKU';
      case 'bankbook':
        return 'Buku Bank';
      case 'cashbook':
        return 'Kas Tunai';
      case 'taxbook':
        return 'Buku Pajak';
      case 'receipts':
        return 'Kwitansi';
      case 'recap':
        return 'Rekap';
      case 'analysis':
        return 'Analisis Material';
      default:
        return 'Buku Kas';
    }
  };

  const navItems = [
    {
      id: 'bku' as ViewType,
      label: 'Buku Kas Umum (BKU)',
      shortLabel: 'BKU',
      icon: BookOpen,
      badge: formatRupiah(kasSummary.saldoBku, false),
      color: 'emerald',
    },
    {
      id: 'bankbook' as ViewType,
      label: 'Buku Pembantu Bank',
      shortLabel: 'Buku Bank',
      icon: Landmark,
      badge: formatRupiah(kasSummary.saldoBank, false),
      color: 'blue',
    },
    {
      id: 'cashbook' as ViewType,
      label: 'Buku Kas Tunai',
      shortLabel: 'Kas Tunai',
      icon: Wallet,
      badge: formatRupiah(kasSummary.saldoTunai, false),
      color: 'amber',
    },
    {
      id: 'taxbook' as ViewType,
      label: 'Buku Pembantu Pajak',
      shortLabel: 'Buku Pajak',
      icon: Landmark,
      badge: taxSummary.belumSetor > 0 ? `Sisa ${formatRupiah(taxSummary.belumSetor, false)}` : 'Lunas',
      isWarning: taxSummary.belumSetor > 0,
      color: 'purple',
    },
    {
      id: 'receipts' as ViewType,
      label: 'Kwitansi Resmi',
      shortLabel: 'Kwitansi',
      icon: FileText,
      badge: `${transactions.length} Kwitansi`,
      color: 'slate',
    },
    {
      id: 'recap' as ViewType,
      label: 'Rekapitulasi Belanja',
      shortLabel: 'Rekap SPJ',
      icon: TableProperties,
      badge: `${transactions.length} Trx`,
      color: 'slate',
    },
    {
      id: 'material-analysis' as ViewType,
      label: 'Analisis Material & Upah',
      shortLabel: 'Material & Upah',
      icon: Boxes,
      badge: `${transactions.reduce((acc, t) => acc + (t.items?.length || 1), 0)} Item`,
      color: 'emerald',
    },
  ];

  return (
    <div className="print:hidden space-y-3">
      {/* Top Bar with Interconnection Status Banner & Fast Action Buttons */}
      <div className="bg-slate-900 text-white rounded-xl px-4 py-3 shadow-sm border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-600/30 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-2">
              <span>Sistem Pembukuan Kas & SPJ Terpadu</span>
              <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-700/60 px-1.5 py-0.5 rounded font-semibold normal-case">
                <CheckCircle2 className="w-3 h-3" />
                <span>Terhubung Real-Time</span>
              </span>
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              Saldo BKU ({formatRupiah(kasSummary.saldoBku)}) = Bank ({formatRupiah(kasSummary.saldoBank)}) + Kas Tunai ({formatRupiah(kasSummary.saldoTunai)})
            </div>
          </div>
        </div>

        {/* Global Quick Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Unduh Dokumen Excel Button with Dropdown */}
          <div className="relative">
            <div className="inline-flex items-center rounded-lg shadow-xs border border-emerald-600 bg-emerald-700 hover:bg-emerald-600 text-white transition-all">
              <button
                type="button"
                onClick={handleDownloadActiveBookExcel}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                title={`Unduh Dokumen Excel (.xlsx) untuk ${getActiveTabLabel()}`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-200" />
                <span>Unduh Excel {getActiveTabLabel()}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsExcelDropdownOpen(!isExcelDropdownOpen)}
                className="px-1.5 py-1.5 border-l border-emerald-600/60 hover:bg-emerald-500 rounded-r-lg"
                title="Pilihan Format Dokumen Excel Lainnya"
              >
                <ChevronDown className="w-3.5 h-3.5 text-emerald-200" />
              </button>
            </div>

            {isExcelDropdownOpen && (
              <div
                className="absolute right-0 mt-1 w-64 bg-white rounded-xl shadow-2xl border border-slate-200 py-1.5 z-50 text-slate-800 text-xs animate-in fade-in zoom-in-95"
                onMouseLeave={() => setIsExcelDropdownOpen(false)}
              >
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Opsi Unduh Dokumen Excel (.xlsx)
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleDownloadActiveBookExcel();
                    setIsExcelDropdownOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-emerald-50 text-slate-800 hover:text-emerald-950 font-semibold flex items-center gap-2"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  <span>Unduh Buku Ini ({getActiveTabLabel()})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDownloadBastExcel();
                    setIsExcelDropdownOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-emerald-50 text-slate-800 hover:text-emerald-950 font-semibold flex items-center gap-2"
                >
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  <span>Unduh Dokumen BAST (Berita Acara)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDownloadShpExcel();
                    setIsExcelDropdownOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-emerald-50 text-slate-800 hover:text-emerald-950 font-semibold flex items-center gap-2"
                >
                  <ClipboardCheck className="w-4 h-4 text-teal-600" />
                  <span>Unduh Surat Hasil Pemeriksaan (SHP)</span>
                </button>
                <div className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  onClick={() => {
                    handleDownloadFullExcel();
                    setIsExcelDropdownOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-emerald-50 text-emerald-900 font-bold flex items-center gap-2"
                >
                  <Download className="w-4 h-4 text-emerald-700" />
                  <span>Unduh Seluruh Buku (Multi-Sheet Lengkap)</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (activeTab === 'bku') openPrintCenter('BKU');
              else if (activeTab === 'bankbook') openPrintCenter('BANK');
              else if (activeTab === 'cashbook') openPrintCenter('TUNAI');
              else if (activeTab === 'taxbook') openPrintCenter('PAJAK');
              else if (activeTab === 'receipts') openPrintCenter('KWITANSI');
              else if (activeTab === 'analysis') window.print();
              else openPrintCenter('KWITANSI');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-black text-white rounded-lg text-xs font-semibold shadow-xs transition-all border border-slate-700"
            title="Buka jendela cetak format resmi A4 dokumen ini"
          >
            <Printer className="w-3.5 h-3.5 text-emerald-400" />
            <span>Cetak Dokumen (A4)</span>
          </button>

          <button
            type="button"
            onClick={() => openPrintCenter('BAST')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-semibold shadow-xs transition-all border border-emerald-700"
            title="Cetak Berita Acara Serah Terima (BAST)"
          >
            <FileCheck className="w-3.5 h-3.5 text-emerald-300" />
            <span>Cetak BAST</span>
          </button>

          {currentRole !== 'VIEWER' && (
            <>
              <button
                type="button"
                onClick={() => setIsKasMovementModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-all"
                title="Pencairan dana masuk ke bank atau penarikan kas tunai bendahara"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>Penerimaan / Tarik Tunai</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingTrx(null);
                  setIsTrxModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-all"
                title="Catat transaksi belanja fisik baru"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>+ Catat Belanja</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tabs Row */}
      <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-1.5 overflow-x-auto text-xs">
        {/* Tombol Cepat Kembali ke Dashboard Awal */}
        <button
          type="button"
          onClick={() => setCurrentView('dashboard')}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-all text-left whitespace-nowrap shadow-2xs"
          title="Kembali ke Dashboard Utama / Halaman Awal"
        >
          <LayoutDashboard className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          <span>Dashboard Awal</span>
        </button>

        {navItems.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentView(tab.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium whitespace-nowrap transition-all text-left ${
                isActive
                  ? 'bg-slate-900 text-white shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                  isActive
                    ? 'bg-slate-800 text-emerald-300 border border-slate-700'
                    : tab.isWarning
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
