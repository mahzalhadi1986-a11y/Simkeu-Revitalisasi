import React, { useState, useMemo } from 'react';
import {
  Printer,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Search,
  CheckCircle2,
  Building2,
  Layers,
  FileCheck,
  FileSpreadsheet,
  LayoutDashboard,
  ClipboardCheck,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useApp } from '../../context/AppContext';
import { Transaction } from '../../types';
import { formatRupiah, formatDateIndo, formatDateShort, formatDateBastNarrative } from '../../utils/formatters';
import { terbilang } from '../../utils/terbilang';
import { resolveTransactionBastNumber } from '../../utils/numberGenerator';
import { SpjBookNavbar } from '../common/SpjBookNavbar';
import { KopSurat } from '../common/KopSurat';
import { BastDocumentPreview } from '../common/BastDocumentPreview';
import { PemeriksaanBarangDocumentPreview } from '../common/PemeriksaanBarangDocumentPreview';

export const ReceiptsView: React.FC = () => {
  const {
    transactions,
    schoolProfile,
    vendors,
    activities,
    numberingConfig,
    selectedTrxForReceipt,
    setSelectedTrxForReceipt,
    openPrintCenter,
    setCurrentView,
  } = useApp();

  const [docMode, setDocMode] = useState<'KWITANSI' | 'BAST' | 'PEMERIKSAAN_BARANG'>('KWITANSI');
  const [searchTrx, setSearchTrx] = useState('');
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [showItemDetails, setShowItemDetails] = useState(true);
  const [forceMaterai, setForceMaterai] = useState(false);
  const [signatureMode, setSignatureMode] = useState<'3_PARTIES' | '4_PARTIES'>('3_PARTIES');

  // If no transaction is selected yet, pick the first one
  const currentTrx =
    selectedTrxForReceipt || (transactions.length > 0 ? transactions[0] : null);

  const activeVendor = useMemo(() => {
    if (!currentTrx) return null;
    return (
      vendors.find((v) => v.id === currentTrx.vendorId) ||
      vendors.find((v) => v.namaToko.toLowerCase() === currentTrx.namaVendor.toLowerCase()) ||
      null
    );
  }, [vendors, currentTrx]);

  const bastNarrative = useMemo(() => {
    if (!currentTrx) return formatDateBastNarrative(new Date().toISOString());
    return formatDateBastNarrative(currentTrx.tanggalTransaksi);
  }, [currentTrx]);

  // Sinkronisasi Nomor Surat Kwitansi & BAST sesuai konfigurasi penomoran SPJ
  const defaultBastNumber = useMemo(() => {
    return resolveTransactionBastNumber(currentTrx, numberingConfig, activities, transactions);
  }, [currentTrx, numberingConfig, activities, transactions]);

  const defaultShpNumber = useMemo(() => {
    if (!currentTrx) return '001/SPJ/2026';
    return currentTrx.nomorKwitansi || currentTrx.nomorBukti;
  }, [currentTrx]);

  const filteredTransactions = transactions.filter((t) => {
    const q = searchTrx.toLowerCase();
    if (!q) return true;
    const bastNum = resolveTransactionBastNumber(t, numberingConfig, activities, transactions).toLowerCase();
    return (
      t.nomorKwitansi.toLowerCase().includes(q) ||
      bastNum.includes(q) ||
      t.nomorBukti.toLowerCase().includes(q) ||
      t.namaVendor.toLowerCase().includes(q) ||
      t.uraianBelanja.toLowerCase().includes(q)
    );
  });

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const schoolNameClean = schoolProfile.namaSekolah.replace(/\s+/g, '_');

    if (docMode === 'PEMERIKSAAN_BARANG') {
      const itemsToExport = currentTrx ? currentTrx.items : transactions.flatMap((t) => t.items);
      const data = itemsToExport.map((it, idx) => ({
        No: idx + 1,
        'Nomor Surat Pemeriksaan': defaultShpNumber,
        'Nomor Kwitansi': currentTrx?.nomorKwitansi || '-',
        'Penyedia Barang / Jasa': currentTrx?.namaVendor || '-',
        'Nama Barang / Jasa': it.uraian,
        Volume: it.volume,
        Satuan: it.satuan,
        'Harga Satuan (Rp)': it.hargaSatuan,
        'Jumlah Nilai (Rp)': it.jumlah,
        'Spesifikasi': 'Sesuai',
        'Kondisi': 'Baik',
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, 'Hasil Pemeriksaan');
      XLSX.writeFile(wb, `SHP_${schoolNameClean}_${currentTrx?.nomorBukti || 'ALL'}_2026.xlsx`);
    } else if (docMode === 'BAST') {
      const itemsToExport = currentTrx ? currentTrx.items : transactions.flatMap((t) => t.items);
      const data = itemsToExport.map((it, idx) => ({
        No: idx + 1,
        'Nomor BAST': defaultBastNumber,
        'Nomor Kwitansi': currentTrx?.nomorKwitansi || '-',
        'Penyedia Barang / Jasa': currentTrx?.namaVendor || '-',
        'Nama Barang / Jasa': it.uraian,
        Volume: it.volume,
        Satuan: it.satuan,
        'Harga Satuan (Rp)': it.hargaSatuan,
        'Jumlah (Rp)': it.jumlah,
        'Kondisi Diterima': 'Baik',
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, 'BAST');
      XLSX.writeFile(wb, `BAST_${schoolNameClean}_${currentTrx?.nomorBukti || 'ALL'}_2026.xlsx`);
    } else {
      const data = transactions.map((t, idx) => ({
        No: idx + 1,
        Tanggal: formatDateShort(t.tanggalTransaksi),
        'Nomor Kwitansi': t.nomorKwitansi,
        'Nomor BAST': resolveTransactionBastNumber(t, numberingConfig, activities, transactions),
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
    }
  };

  const renderSingleReceiptContent = (trx: Transaction) => {
    const spellAmount = terbilang(trx.totalNetto);
    const hasMaterai = forceMaterai || trx.totalNetto >= 5000000;

    return (
      <div
        key={trx.id}
        className="kwitansi-print-card bg-white p-8 sm:p-10 border border-slate-300 rounded-xl shadow-xs text-slate-900 mx-auto max-w-[800px] print:border-none print:shadow-none print:p-0 print:m-0 print:w-full print:max-w-none print:break-after-page text-xs leading-relaxed"
      >
        {/* Kop Surat Resmi Lembaga Sekolah dengan Logo Kemdikdasmen & Penyeimbang Seimbang */}
        <KopSurat schoolProfile={schoolProfile} />

        {/* Judul & Nomor Kwitansi */}
        <div className="text-center mb-6">
          <h2 className="text-base sm:text-lg font-black tracking-wider uppercase underline underline-offset-4 decoration-slate-900">
            KWITANSI / BUKTI PEMBAYARAN
          </h2>
          <div className="text-xs font-mono font-bold text-slate-900 mt-1">
            Nomor: <span className="underline">{trx.nomorKwitansi}</span>
          </div>
          <div className="text-[11px] text-slate-600 font-mono mt-0.5">
            Ref. BKU: {trx.nomorBukti} · No. Transaksi: {trx.nomorTransaksi}
          </div>
        </div>

        {/* Isi Kwitansi Standard Keuangan Pemerintah */}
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
              {formatRupiah(trx.totalNetto)}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
            <span className="w-40 font-semibold text-slate-800 shrink-0">Terbilang</span>
            <span className="hidden sm:inline font-bold">:</span>
            <span className="font-serif italic font-bold text-slate-950 bg-emerald-50/70 p-2 rounded border border-emerald-200/60 print:bg-transparent print:border-none print:p-0 leading-snug">
              &ldquo;{spellAmount}&rdquo;
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4">
            <span className="w-40 font-semibold text-slate-800 shrink-0">Untuk pembayaran</span>
            <span className="hidden sm:inline font-bold">:</span>
            <div className="flex-1 text-slate-950 leading-relaxed font-medium">
              {trx.uraianBelanja}
              <div className="text-xs text-slate-600 mt-1">
                Pekerjaan: <strong>{trx.namaKegiatan}</strong> ({trx.namaSumberDana})
              </div>
            </div>
          </div>
        </div>

        {/* Rincian Finansial & Potongan Pajak */}
        <div className="bg-slate-50 border border-slate-300 rounded-lg p-3 sm:p-4 mb-5 print:bg-white print:border-slate-400">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1.5 mb-2">
            Rincian Pembayaran & Potongan Pajak:
          </div>
          <div className="grid grid-cols-2 gap-y-1.5 text-xs">
            <span className="text-slate-700">Total Belanja Bruto:</span>
            <span className="text-right font-mono font-bold text-slate-950">
              {formatRupiah(trx.totalBruto)}
            </span>

            {trx.pajakList.length === 0 ? (
              <>
                <span className="text-slate-600">Potongan Pajak:</span>
                <span className="text-right font-mono text-slate-500">Rp 0 (Bebas / Tanpa Pajak)</span>
              </>
            ) : (
              trx.pajakList.map((p) => (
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
                {formatRupiah(trx.totalNetto)}
              </span>
            </div>
          </div>
        </div>

        {/* Rincian Barang (Jika diaktifkan) */}
        {showItemDetails && trx.items && trx.items.length > 0 && (
          <div className="mb-6 border border-slate-300 rounded-lg p-3 print:border-slate-400">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
              Rincian Item Belanja:
            </div>
            <table className="w-full text-left text-xs border border-slate-300">
              <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                <tr>
                  <th className="py-1 px-2 text-center w-8 border-r">No</th>
                  <th className="py-1 px-2 border-r">Nama Barang / Uraian</th>
                  <th className="py-1 px-2 text-center border-r">Vol</th>
                  <th className="py-1 px-2 text-center border-r">Satuan</th>
                  <th className="py-1 px-2 text-right border-r">Harga Satuan</th>
                  <th className="py-1 px-2 text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {trx.items.map((it, idx) => (
                  <tr key={it.id}>
                    <td className="py-1 px-2 text-center border-r font-mono">{idx + 1}</td>
                    <td className="py-1 px-2 border-r font-medium">{it.uraian}</td>
                    <td className="py-1 px-2 text-center border-r font-mono">{it.volume}</td>
                    <td className="py-1 px-2 text-center border-r">{it.satuan}</td>
                    <td className="py-1 px-2 text-right border-r font-mono">{formatRupiah(it.hargaSatuan, false)}</td>
                    <td className="py-1 px-2 text-right font-mono font-semibold">{formatRupiah(it.jumlah, false)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tanda Tangan */}
        <div className="print-signature-block mt-6 pt-2">
          <div className="text-right text-xs text-slate-800 mb-3">
            {schoolProfile.desaKelurahan.split(',')[0] || 'Medas'}, {formatDateIndo(trx.tanggalTransaksi)}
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

              {/* 3. Yang Menerima (Penyedia / Toko) */}
              <div className="flex flex-col justify-between h-36">
                <div>
                  <div className="font-semibold text-slate-800">Yang Menerima Pembayaran,</div>
                  <div className="font-medium text-slate-600 truncate">{trx.namaVendor}</div>
                </div>
                <div className="relative">
                  {hasMaterai && (
                    <div className="materai-box inline-block border border-dashed border-slate-500 text-[9px] text-slate-500 px-2 py-0.5 rounded mb-1">
                      Materai Rp 10.000
                    </div>
                  )}
                  <div className="font-bold underline text-slate-950 uppercase">
                    {trx.namaVendor}
                  </div>
                  <div className="text-[11px] text-slate-600">
                    {trx.npwpNikVendor ? `NPWP/NIK: ${trx.npwpNikVendor}` : 'Pihak Ketiga / Rekanan'}
                  </div>
                </div>
              </div>
            </div>
          ) : (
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
                  <div className="font-medium text-slate-600 text-[11px]">Penerima Hasil Barang</div>
                </div>
                <div>
                  <div className="font-bold underline text-slate-950 uppercase text-[11px]">
                    ( .................................... )
                  </div>
                  <div className="text-[10px] text-slate-600">Tim Teknis / Panitia</div>
                </div>
              </div>

              <div className="flex flex-col justify-between h-36">
                <div>
                  <div className="font-semibold text-slate-800">Penerima Uang,</div>
                  <div className="font-medium text-slate-600 truncate text-[11px]">{trx.namaVendor}</div>
                </div>
                <div className="relative">
                  {hasMaterai && (
                    <div className="materai-box inline-block border border-dashed border-slate-500 text-[8px] text-slate-500 px-1 py-0.5 rounded mb-0.5">
                      Materai 10.000
                    </div>
                  )}
                  <div className="font-bold underline text-slate-950 uppercase text-[11px] truncate">
                    {trx.namaVendor}
                  </div>
                  <div className="text-[10px] text-slate-600">Rekanan</div>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* SPJ Books Interconnected Navbar */}
      <SpjBookNavbar activeTab="receipts" />

      {/* Control Bar (Hidden on print) */}
      <div className="print:hidden bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-700" />
            <span>Kwitansi & Berita Acara (BAST) SDN 1 Medas</span>
          </h1>
          <p className="text-xs text-slate-500">
            Pratinjau dan cetak dokumen resmi kwitansi pembayaran serta Berita Acara Serah Terima (BAST) pengadaan barang/jasa.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Document Switcher: Kwitansi vs BAST */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => {
                setDocMode('KWITANSI');
                setIsBatchMode(false);
              }}
              className={`px-3 py-1.5 rounded-md font-medium transition-all ${
                docMode === 'KWITANSI' && !isBatchMode ? 'bg-white text-emerald-950 shadow-xs font-bold' : 'text-slate-600'
              }`}
            >
              Kwitansi Tunggal
            </button>
            <button
              type="button"
              onClick={() => {
                setDocMode('BAST');
                setIsBatchMode(false);
              }}
              className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                docMode === 'BAST' ? 'bg-emerald-700 text-white shadow-xs font-bold' : 'text-slate-600'
              }`}
            >
              <FileCheck className="w-3.5 h-3.5 text-amber-300" />
              <span>Berita Acara (BAST)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDocMode('PEMERIKSAAN_BARANG');
                setIsBatchMode(false);
              }}
              className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                docMode === 'PEMERIKSAAN_BARANG' ? 'bg-teal-700 text-white shadow-xs font-bold' : 'text-slate-600'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-amber-300" />
              <span>Pemeriksaan Barang (SHP)</span>
            </button>
            <button
              type="button"
              onClick={() => setIsBatchMode(!isBatchMode)}
              className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                isBatchMode
                  ? 'bg-amber-400 text-slate-950 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
              title={`Cetak seluruh ${transactions.length} dokumen ${docMode === 'PEMERIKSAAN_BARANG' ? 'SHP' : docMode === 'BAST' ? 'BAST' : 'Kwitansi'} sekaligus`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>
                {isBatchMode
                  ? `Mode: Semua ${docMode === 'PEMERIKSAAN_BARANG' ? 'SHP' : docMode === 'BAST' ? 'BAST' : 'Kwitansi'} (${transactions.length})`
                  : `Cetak Semua ${docMode === 'PEMERIKSAAN_BARANG' ? 'SHP' : docMode === 'BAST' ? 'BAST' : 'Kwitansi'} (${transactions.length})`}
              </span>
            </button>
          </div>

          {/* Unduh Excel Button */}
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold shadow-2xs transition-colors"
            title={`Unduh dokumen ${docMode === 'PEMERIKSAAN_BARANG' ? 'Hasil Pemeriksaan (SHP)' : docMode === 'BAST' ? 'BAST' : 'Kwitansi'} ini ke format Excel (.xlsx)`}
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>Unduh Excel {docMode === 'PEMERIKSAAN_BARANG' ? 'SHP' : docMode === 'BAST' ? 'BAST' : 'Kwitansi'}</span>
          </button>

          {/* Print Center Launcher */}
          <button
            type="button"
            onClick={() => openPrintCenter(docMode === 'PEMERIKSAAN_BARANG' ? 'PEMERIKSAAN_BARANG' : docMode === 'BAST' ? 'BAST' : 'KWITANSI', currentTrx)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-black text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
            title="Buka Pusat Cetak Dokumen SPJ Lengkap"
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            <span>Pusat Cetak SPJ</span>
          </button>

          {/* Print Trigger Button */}
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold shadow-sm transition-all active:scale-95"
            title={`Cetak dokumen ${docMode === 'PEMERIKSAAN_BARANG' ? 'Hasil Pemeriksaan (SHP)' : docMode === 'BAST' ? 'BAST' : 'Kwitansi'} ke ukuran A4`}
          >
            <Printer className="w-4 h-4" />
            <span>{docMode === 'PEMERIKSAAN_BARANG' ? 'Cetak Hasil Pemeriksaan (A4)' : docMode === 'BAST' ? 'Cetak BAST Sekarang (A4)' : 'Cetak Kwitansi (A4)'}</span>
          </button>
        </div>
      </div>

      {/* Kwitansi / BAST Print Customization Bar (Hidden on print) */}
      {!isBatchMode && (
        <div className="print:hidden bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
          {docMode === 'KWITANSI' ? (
            <div className="flex items-center gap-4 flex-wrap">
              <span className="font-bold text-slate-700">Opsi Cetak Kwitansi:</span>

              <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700">
                <input
                  type="checkbox"
                  checked={showItemDetails}
                  onChange={(e) => setShowItemDetails(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>Tampilkan Rincian Item Barang</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700">
                <input
                  type="checkbox"
                  checked={forceMaterai}
                  onChange={(e) => setForceMaterai(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>Kotak Materai Rp 10.000</span>
              </label>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-600">Format Tanda Tangan:</span>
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
          ) : (
            <div className="flex items-center gap-4 flex-wrap">
              <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-emerald-700" />
                <span>Format Dokumen: Berita Acara Serah Terima (BAST)</span>
              </span>
              <span className="text-slate-500">
                Menampilkan BAST untuk transaksi: <strong>{currentTrx?.nomorKwitansi}</strong> ({currentTrx?.namaVendor})
              </span>
            </div>
          )}

          <div className="text-[11px] text-slate-500">
            Kertas: <strong>A4 Portrait</strong> · Kop Dinas Resmi
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {transactions.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl border border-slate-200 text-slate-500 text-xs">
          Belum ada transaksi belanja untuk dicetak kwitansi atau BAST-nya.
        </div>
      ) : isBatchMode ? (
        /* Batch Print Mode: Renders all receipts/BAST/SHP with page-break */
        <div className="space-y-8">
          <div className="print:hidden bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 rounded-xl text-xs flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div>
              <span className="font-bold uppercase tracking-wider text-amber-950 block">
                Mode Cetak Semua (Batch {docMode === 'PEMERIKSAAN_BARANG' ? 'Hasil Pemeriksaan / SHP' : docMode === 'BAST' ? 'Berita Acara / BAST' : 'Kwitansi Resmi SPJ'})
              </span>
              <p className="text-[11px] text-amber-800 mt-0.5">
                Menampilkan seluruh {transactions.length} dokumen. Setiap dokumen dipisahkan dengan jeda halaman (page-break) standar A4. Klik tombol &ldquo;Cetak Sekarang (A4)&rdquo; atau Ctrl+P untuk mencetak ke printer maupun simpan PDF.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsBatchMode(false)}
              className="px-3 py-1.5 bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold rounded-lg text-xs transition-colors shadow-2xs whitespace-nowrap"
            >
              Kembali ke Pilihan Dokumen Tunggal
            </button>
          </div>
          {transactions.map((trx, idx) => {
            const v = vendors.find((vnd) => vnd.id === trx.vendorId) || null;
            const sharedDocNumber = trx.nomorKwitansi || trx.nomorBukti;
            const resolvedBatchBast = resolveTransactionBastNumber(trx, numberingConfig, activities, transactions);
            return (
              <div key={trx.id} className="print-page-break mb-8 print:mb-0">
                {docMode === 'PEMERIKSAAN_BARANG' ? (
                  <PemeriksaanBarangDocumentPreview
                    schoolProfile={schoolProfile}
                    activeTrx={trx}
                    activeVendor={v}
                    activities={activities}
                    resolvedShpNumber={sharedDocNumber}
                    shpNarrative={formatDateBastNarrative(trx.tanggalTransaksi)}
                    nomorSuratPesanan={trx.nomorFakturNota || trx.nomorTransaksi || `SP/001/REV/${schoolProfile.tahunAnggaran || '2026'}`}
                    namaPekerjaan={trx.uraianBelanja}
                    pemeriksaNama={schoolProfile.namaKetuaP2sp || schoolProfile.namaPpk || 'Lalu Dedi Kurniawan'}
                    pemeriksaNip={schoolProfile.nipKetuaP2sp || '-'}
                    signingDate={trx.tanggalTransaksi}
                    signingPlace={schoolProfile.desaKelurahan.split(',')[0] || 'Lombok Tengah'}
                    includeKop={true}
                    onPrint={handlePrint}
                    onExportExcel={handleExportExcel}
                    onBackToDashboard={() => setCurrentView('dashboard')}
                    showActionToolbar={idx === 0}
                  />
                ) : docMode === 'BAST' ? (
                  <BastDocumentPreview
                    schoolProfile={schoolProfile}
                    activeTrx={trx}
                    activeVendor={v}
                    activities={activities}
                    bastScope="SINGLE"
                    resolvedBastNumber={resolvedBatchBast}
                    bastNarrative={formatDateBastNarrative(trx.tanggalTransaksi)}
                    signingDate={trx.tanggalTransaksi}
                    signingPlace={schoolProfile.desaKelurahan.split(',')[0] || 'Lombok Tengah'}
                    includeBastKop={true}
                    forceMaterai={forceMaterai}
                    bastInspectorName={schoolProfile.namaKetuaP2sp || schoolProfile.namaPpk || 'Lalu Dedi Kurniawan'}
                    bastSignatureMode={signatureMode}
                    onPrint={handlePrint}
                    onExportExcel={handleExportExcel}
                    onBackToDashboard={() => setCurrentView('dashboard')}
                    onViewInspection={() => setDocMode('PEMERIKSAAN_BARANG')}
                    showActionToolbar={idx === 0}
                  />
                ) : (
                  renderSingleReceiptContent(trx)
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Single Mode with Selector sidebar on the left and Preview on the right */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:block print:w-full print:m-0 print:p-0">
          {/* Selector list (Left 4 cols - hidden on print) */}
          <div className="print:hidden lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-xs p-4 flex flex-col h-[750px]">
            <div className="mb-3">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                Pilih Transaksi {docMode === 'PEMERIKSAAN_BARANG' ? 'untuk SHP' : docMode === 'BAST' ? 'untuk BAST' : 'untuk Kwitansi'}
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={searchTrx}
                  onChange={(e) => setSearchTrx(e.target.value)}
                  placeholder="Cari nomor / penyedia..."
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 divide-y divide-slate-100">
              {filteredTransactions.map((trx) => {
                const isSelected = currentTrx?.id === trx.id;
                const bastNum = resolveTransactionBastNumber(trx, numberingConfig, activities, transactions);
                return (
                  <button
                    key={trx.id}
                    onClick={() => setSelectedTrxForReceipt(trx)}
                    className={`w-full text-left p-3 rounded-lg border text-xs transition-all pt-3 ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-300 shadow-xs font-semibold'
                        : 'border-transparent hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[11px] text-slate-700 gap-2">
                      <span className="truncate">{trx.nomorKwitansi}</span>
                      <span className="font-bold text-emerald-800 shrink-0">{formatRupiah(trx.totalNetto)}</span>
                    </div>
                    <div className="font-mono text-[10px] text-blue-700 truncate mt-0.5">
                      BAST: {bastNum}
                    </div>
                    <div className="text-slate-900 font-semibold mt-1 truncate">{trx.namaVendor}</div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">{trx.uraianBelanja}</div>
                    <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
                      <span>{formatDateIndo(trx.tanggalTransaksi)}</span>
                      {trx.totalPajak > 0 && (
                        <span className="text-amber-700 font-medium">Pajak: {formatRupiah(trx.totalPajak)}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preview Canvas (Right 8 cols on screen, full width on print) */}
          <div className="lg:col-span-8 flex justify-center print:block print:w-full print:max-w-none print:m-0 print:p-0">
            {currentTrx && (
              docMode === 'PEMERIKSAAN_BARANG' ? (
                <PemeriksaanBarangDocumentPreview
                  schoolProfile={schoolProfile}
                  activeTrx={currentTrx}
                  activeVendor={activeVendor}
                  activities={activities}
                  resolvedShpNumber={defaultShpNumber}
                  shpNarrative={bastNarrative}
                  nomorSuratPesanan={currentTrx.nomorFakturNota || currentTrx.nomorTransaksi || `SP/001/REV/${schoolProfile.tahunAnggaran || '2026'}`}
                  namaPekerjaan={currentTrx.uraianBelanja}
                  pemeriksaNama={schoolProfile.namaKetuaP2sp || schoolProfile.namaPpk || 'Lalu Dedi Kurniawan'}
                  pemeriksaNip={schoolProfile.nipKetuaP2sp || '-'}
                  signingDate={currentTrx.tanggalTransaksi}
                  signingPlace={schoolProfile.desaKelurahan.split(',')[0] || 'Lombok Tengah'}
                  includeKop={true}
                  onPrint={handlePrint}
                  onExportExcel={handleExportExcel}
                  onBackToDashboard={() => setCurrentView('dashboard')}
                  showActionToolbar={true}
                />
              ) : docMode === 'BAST' ? (
                <BastDocumentPreview
                  schoolProfile={schoolProfile}
                  activeTrx={currentTrx}
                  activeVendor={activeVendor}
                  activities={activities}
                  bastScope="SINGLE"
                  resolvedBastNumber={defaultBastNumber}
                  bastNarrative={bastNarrative}
                  signingDate={currentTrx.tanggalTransaksi}
                  signingPlace={schoolProfile.desaKelurahan.split(',')[0] || 'Lombok Tengah'}
                  includeBastKop={true}
                  forceMaterai={forceMaterai}
                  bastInspectorName={schoolProfile.namaKetuaP2sp || schoolProfile.namaPpk || 'Lalu Dedi Kurniawan'}
                  bastSignatureMode={signatureMode}
                  onPrint={handlePrint}
                  onExportExcel={handleExportExcel}
                  onBackToDashboard={() => setCurrentView('dashboard')}
                  onViewInspection={() => setDocMode('PEMERIKSAAN_BARANG')}
                  showActionToolbar={true}
                />
              ) : (
                renderSingleReceiptContent(currentTrx)
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};
