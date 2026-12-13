import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  PlusCircle,
  FileText,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  Download,
  Calendar,
  Layers,
  FileSpreadsheet,
  BookOpen,
  Landmark,
  Wallet,
  ArrowRightLeft,
  FileCheck,
  ClipboardCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Transaction } from '../../types';
import { formatRupiah, formatDateShort } from '../../utils/formatters';
import { exportFullExcel } from '../../utils/excelHelper';
import { resolveTransactionBastNumber } from '../../utils/numberGenerator';
import { SpjBookNavbar } from '../common/SpjBookNavbar';

export const TransactionListView: React.FC = () => {
  const {
    transactions,
    vendors,
    expenseTypes,
    activities,
    numberingConfig,
    taxSettings,
    schoolProfile,
    deleteTransaction,
    setEditingTrx,
    setIsTrxModalOpen,
    setSelectedTrxForReceipt,
    setCurrentView,
    currentRole,
    openPrintCenter,
  } = useApp();

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterExpenseId, setFilterExpenseId] = useState('');
  const [filterActivityId, setFilterActivityId] = useState('');
  const [filterVendorId, setFilterVendorId] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'LENGKAP' | 'BELUM_LENGKAP'>('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Detail Modal
  const [viewingTrx, setViewingTrx] = useState<Transaction | null>(null);

  // Delete confirm
  const [deletingTrxId, setDeletingTrxId] = useState<string | null>(null);

  // Filtered transactions
  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      // Search term
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const matchTrx = t.nomorTransaksi.toLowerCase().includes(q);
        const matchBukti = t.nomorBukti.toLowerCase().includes(q);
        const matchKw = t.nomorKwitansi.toLowerCase().includes(q);
        const resolvedBast = resolveTransactionBastNumber(t, numberingConfig, activities, transactions).toLowerCase();
        const matchBast = resolvedBast.includes(q);
        const matchVendor = t.namaVendor.toLowerCase().includes(q);
        const matchDesc = t.uraianBelanja.toLowerCase().includes(q);
        const matchAct = t.namaKegiatan.toLowerCase().includes(q);
        if (!matchTrx && !matchBukti && !matchKw && !matchBast && !matchVendor && !matchDesc && !matchAct) {
          return false;
        }
      }

      // Filter Expense
      if (filterExpenseId && t.jenisBelanjaId !== filterExpenseId) {
        return false;
      }

      // Filter Kegiatan
      if (filterActivityId && t.kegiatanId !== filterActivityId) {
        return false;
      }

      // Filter Vendor
      if (filterVendorId && t.vendorId !== filterVendorId) {
        return false;
      }

      // Filter Status
      if (filterStatus !== 'ALL') {
        if (filterStatus === 'LENGKAP' && t.statusDokumen !== 'LENGKAP') return false;
        if (filterStatus === 'BELUM_LENGKAP' && t.statusDokumen === 'LENGKAP') return false;
      }

      // Filter Date range
      if (startDate && t.tanggalTransaksi < startDate) return false;
      if (endDate && t.tanggalTransaksi > endDate) return false;

      return true;
    });
  }, [transactions, searchTerm, filterExpenseId, filterActivityId, filterVendorId, filterStatus, startDate, endDate, numberingConfig, activities]);

  // Aggregated totals
  const totals = useMemo(() => {
    return filtered.reduce(
      (acc, t) => ({
        bruto: acc.bruto + t.totalBruto,
        pajak: acc.pajak + t.totalPajak,
        netto: acc.netto + t.totalNetto,
      }),
      { bruto: 0, pajak: 0, netto: 0 }
    );
  }, [filtered]);

  const handleEdit = (trx: Transaction) => {
    setEditingTrx(trx);
    setIsTrxModalOpen(true);
  };

  const handleOpenReceipt = (trx: Transaction) => {
    setSelectedTrxForReceipt(trx);
    setCurrentView('receipts');
  };

  const confirmDelete = () => {
    if (deletingTrxId) {
      deleteTransaction(deletingTrxId);
      setDeletingTrxId(null);
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {/* SPJ Books Interconnected Navbar */}
      <SpjBookNavbar activeTab="recap" />

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">Transaksi Belanja Revitalisasi</h1>
          <p className="text-xs text-slate-500">
            Daftar seluruh transaksi belanja fisik, kalkulasi pajak, dan verifikasi kelengkapan SPJ
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportFullExcel(transactions, vendors, taxSettings, schoolProfile.namaSekolah)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold transition-all shadow-2xs"
            title="Download seluruh data pembukuan dalam format Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>Unduh Excel Transaksi</span>
          </button>

          <button
            type="button"
            onClick={() => openPrintCenter('BAST')}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-black text-white rounded-lg text-xs font-semibold shadow-xs transition-all"
            title="Buka Pusat Cetak Berita Acara Serah Terima (BAST)"
          >
            <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Cetak BAST</span>
          </button>

          {currentRole !== 'VIEWER' && (
            <button
              onClick={() => {
                setEditingTrx(null);
                setIsTrxModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Tambah Transaksi</span>
            </button>
          )}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
          {/* Search box */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari no. kwitansi, BAST, bukti, penyedia..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Filter Jenis Belanja */}
          <div>
            <select
              value={filterExpenseId}
              onChange={(e) => setFilterExpenseId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="">Semua Jenis Belanja</option>
              {expenseTypes.map((et) => (
                <option key={et.id} value={et.id}>
                  {et.nama}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Kegiatan */}
          <div>
            <select
              value={filterActivityId}
              onChange={(e) => setFilterActivityId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="">Semua Kode Kegiatan</option>
              {activities.map((act) => (
                <option key={act.id} value={act.id}>
                  [{act.kode}] {act.nama}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Penyedia */}
          <div>
            <select
              value={filterVendorId}
              onChange={(e) => setFilterVendorId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="">Semua Penyedia / Toko</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.namaToko}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Status Dokumen */}
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="ALL">Semua Status Berkas</option>
              <option value="LENGKAP">Berkas Lengkap</option>
              <option value="BELUM_LENGKAP">Belum Lengkap</option>
            </select>
          </div>
        </div>

        {/* Date range filter */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <span className="font-medium flex items-center gap-1 text-slate-500">
            <Calendar className="w-3.5 h-3.5" />
            <span>Rentang Tanggal:</span>
          </span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs"
          />
          <span>s/d</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs"
          />
          {(searchTerm || filterExpenseId || filterActivityId || filterVendorId || filterStatus !== 'ALL' || startDate || endDate) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterExpenseId('');
                setFilterActivityId('');
                setFilterVendorId('');
                setFilterStatus('ALL');
                setStartDate('');
                setEndDate('');
              }}
              className="text-rose-600 hover:text-rose-800 text-xs font-semibold underline ml-2"
            >
              Reset Filter
            </button>
          )}
          <span className="ml-auto text-slate-400">
            Menampilkan <strong className="text-slate-700">{filtered.length}</strong> dari{' '}
            {transactions.length} transaksi
          </span>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/90 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-3 w-10 text-center">No</th>
                <th className="py-3 px-3">Nomor Transaksi / Bukti</th>
                <th className="py-3 px-3">Tanggal</th>
                <th className="py-3 px-3">Penyedia / Toko</th>
                <th className="py-3 px-3">Uraian Belanja</th>
                <th className="py-3 px-3 text-right">Nilai Bruto</th>
                <th className="py-3 px-3 text-right">Pajak</th>
                <th className="py-3 px-3 text-right">Netto</th>
                <th className="py-3 px-3 text-center">Status Berkas</th>
                <th className="py-3 px-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-400">
                    Tidak ada transaksi yang cocok dengan kriteria pencarian / filter.
                  </td>
                </tr>
              ) : (
                filtered.map((trx, index) => {
                  const actObj = activities.find((a) => a.id === trx.kegiatanId);
                  const resolvedBast = resolveTransactionBastNumber(trx, numberingConfig, activities, transactions);
                  return (
                  <tr key={trx.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 text-center text-slate-500 font-medium">{index + 1}</td>
                    <td className="py-3 px-3 font-mono">
                      <button
                        type="button"
                        onClick={() => handleOpenReceipt(trx)}
                        className="font-semibold text-emerald-800 hover:text-emerald-950 text-left block"
                        title="Klik untuk melihat Kwitansi"
                      >
                        KW: {trx.nomorKwitansi}
                      </button>
                      <button
                        type="button"
                        onClick={() => openPrintCenter('BAST', trx)}
                        className="text-[11px] text-blue-700 hover:text-blue-900 flex items-center gap-1 mt-0.5 text-left"
                        title="Klik untuk mencetak BAST"
                      >
                        <FileCheck className="w-3 h-3 text-blue-600 shrink-0" />
                        <span>BAST: {resolvedBast}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCurrentView('bku')}
                        className="text-[11px] text-slate-500 hover:text-emerald-700 flex items-center gap-1 mt-0.5"
                        title="Buka Buku Kas Umum (BKU)"
                      >
                        <BookOpen className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span>Bukti: {trx.nomorBukti}</span>
                      </button>
                      {trx.isDemo && (
                        <span className="inline-block mt-0.5 text-[10px] text-rose-600 font-bold bg-rose-50 px-1 rounded">
                          DATA DEMO
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                      {formatDateShort(trx.tanggalTransaksi)}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-800">{trx.namaVendor}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {trx.npwpNikVendor || 'Non-NPWP'}
                      </div>
                    </td>
                    <td className="py-3 px-3 max-w-xs">
                      <div className="text-slate-800 font-medium truncate" title={trx.uraianBelanja}>
                        {trx.uraianBelanja}
                      </div>
                      <div className="text-[11px] text-emerald-700 flex flex-wrap items-center gap-1.5 mt-0.5">
                        {actObj?.kode && (
                          <span className="font-mono font-bold bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded text-[10px]">
                            {actObj.kode}
                          </span>
                        )}
                        <span>{trx.namaJenisBelanja}</span>
                        <span>·</span>
                        <span>{trx.items.length} item</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                      {formatRupiah(trx.totalBruto)}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="font-mono font-semibold text-amber-700">
                        {formatRupiah(trx.totalPajak)}
                      </div>
                      {trx.pajakList.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => setCurrentView('taxbook')}
                          className="inline-flex items-center gap-1 text-[10px] text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 px-1 py-0.5 rounded mt-0.5 transition-colors font-medium"
                          title="Lihat / Setor NTPN di Buku Pembantu Pajak"
                        >
                          <Landmark className="w-2.5 h-2.5" />
                          <span>{trx.pajakList.map((p) => p.kodePajak).join(', ')}</span>
                        </button>
                      ) : (
                        <div className="text-[10px] text-slate-400">Tanpa Pajak</div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="font-mono font-bold text-emerald-800">
                        {formatRupiah(trx.totalNetto)}
                      </div>
                      <div className="mt-0.5">
                        {trx.metodePembayaran === 'TRANSFER' ? (
                          <button
                            type="button"
                            onClick={() => setCurrentView('bankbook')}
                            className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-1.5 py-0.5 rounded transition-colors"
                            title="Tercatat di Buku Pembantu Bank"
                          >
                            <Landmark className="w-2.5 h-2.5" />
                            <span>Bank (Transfer)</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setCurrentView('cashbook')}
                            className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 hover:text-amber-950 bg-amber-50 hover:bg-amber-100 px-1.5 py-0.5 rounded transition-colors"
                            title="Tercatat di Buku Kas Tunai"
                          >
                            <Wallet className="w-2.5 h-2.5" />
                            <span>Kas Tunai</span>
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-1 rounded text-[11px] font-semibold ${
                          trx.statusDokumen === 'LENGKAP'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                        title={trx.catatanKelengkapan || ''}
                      >
                        {trx.statusDokumen === 'LENGKAP' ? 'LENGKAP' : 'BELUM LENGKAP'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => setViewingTrx(trx)}
                          className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded"
                          title="Lihat Detail Transaksi & Item"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenReceipt(trx)}
                          className="p-1.5 text-emerald-700 hover:text-emerald-950 hover:bg-emerald-50 rounded"
                          title="Buka / Cetak Kwitansi Resmi"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => openPrintCenter('BAST', trx)}
                          className="p-1.5 text-blue-700 hover:text-blue-950 hover:bg-blue-50 rounded"
                          title="Cetak Berita Acara Serah Terima (BAST)"
                        >
                          <FileCheck className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => openPrintCenter('PEMERIKSAAN_BARANG', trx)}
                          className="p-1.5 text-teal-700 hover:text-teal-950 hover:bg-teal-50 rounded"
                          title="Cetak Surat Hasil Pemeriksaan Barang (SHP)"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                        </button>
                        {currentRole !== 'VIEWER' && (
                          <>
                            <button
                              onClick={() => handleEdit(trx)}
                              className="p-1.5 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded"
                              title="Edit Transaksi"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            {currentRole === 'ADMIN' && (
                              <button
                                onClick={() => setDeletingTrxId(trx.id)}
                                className="p-1.5 text-rose-600 hover:text-rose-900 hover:bg-rose-50 rounded"
                                title="Hapus Transaksi"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
            {/* Table Footer with Summaries */}
            {filtered.length > 0 && (
              <tfoot className="bg-slate-100 font-semibold text-slate-900 border-t-2 border-slate-300">
                <tr>
                  <td colSpan={5} className="py-3 px-3 text-right uppercase tracking-wider text-xs">
                    Total Rekapitulasi ({filtered.length} Transaksi):
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs">{formatRupiah(totals.bruto)}</td>
                  <td className="py-3 px-3 text-right font-mono text-xs text-amber-800">
                    {formatRupiah(totals.pajak)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs text-emerald-800 font-bold">
                    {formatRupiah(totals.netto)}
                  </td>
                  <td colSpan={2}></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Detail Item View Modal */}
      {viewingTrx && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Detail Transaksi Belanja</h3>
                <p className="text-xs text-slate-500 font-mono">{viewingTrx.nomorTransaksi}</p>
              </div>
              <button
                onClick={() => setViewingTrx(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div>
                <span className="text-slate-500 block">Penyedia:</span>
                <span className="font-bold text-slate-800">{viewingTrx.namaVendor}</span>
                <span className="text-slate-500 block text-[11px]">{viewingTrx.alamatVendor}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Tanggal / Bukti:</span>
                <span className="font-bold text-slate-800">
                  {formatDateShort(viewingTrx.tanggalTransaksi)} · {viewingTrx.nomorBukti}
                </span>
                <span className="text-slate-500 block text-[11px]">{viewingTrx.namaJenisBelanja}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-500 block">Uraian:</span>
                <span className="text-slate-800">{viewingTrx.uraianBelanja}</span>
              </div>
            </div>

            {/* Items Table */}
            <div>
              <h4 className="text-xs font-bold text-slate-800 mb-2">Rincian Item Belanja:</h4>
              <table className="w-full text-xs text-left border border-slate-200 rounded-lg overflow-hidden">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b">
                  <tr>
                    <th className="py-2 px-2.5 text-center w-8">No</th>
                    <th className="py-2 px-2.5">Uraian</th>
                    <th className="py-2 px-2.5 text-right">Vol</th>
                    <th className="py-2 px-2.5">Sat</th>
                    <th className="py-2 px-2.5 text-right">Harga</th>
                    <th className="py-2 px-2.5 text-right">Jumlah</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {viewingTrx.items.map((it, idx) => (
                    <tr key={it.id}>
                      <td className="py-2 px-2.5 text-center text-slate-400">{idx + 1}</td>
                      <td className="py-2 px-2.5 font-medium text-slate-800">{it.uraian}</td>
                      <td className="py-2 px-2.5 text-right">{it.volume}</td>
                      <td className="py-2 px-2.5">{it.satuan}</td>
                      <td className="py-2 px-2.5 text-right font-mono">{formatRupiah(it.hargaSatuan, false)}</td>
                      <td className="py-2 px-2.5 text-right font-mono font-semibold">{formatRupiah(it.jumlah)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Financial summary */}
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500">Status Kelengkapan:</span>
                <span
                  className={`ml-2 font-bold px-2 py-0.5 rounded text-[11px] ${
                    viewingTrx.statusDokumen === 'LENGKAP'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {viewingTrx.statusDokumen}
                </span>
                <p className="text-[11px] text-slate-500 mt-1">{viewingTrx.catatanKelengkapan}</p>
              </div>
              <div className="text-right">
                <div className="text-slate-500">
                  Bruto: <strong>{formatRupiah(viewingTrx.totalBruto)}</strong>
                </div>
                <div className="text-amber-700">
                  Pajak: <strong>{formatRupiah(viewingTrx.totalPajak)}</strong>
                </div>
                <div className="text-emerald-800 font-bold text-sm">
                  Netto: {formatRupiah(viewingTrx.totalNetto)}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  openPrintCenter('PEMERIKSAAN_BARANG', viewingTrx);
                  setViewingTrx(null);
                }}
                className="px-3.5 py-2 bg-teal-700 text-white rounded-lg text-xs font-semibold hover:bg-teal-800 transition-colors flex items-center gap-1.5"
                title="Cetak Surat Hasil Pemeriksaan Barang (SHP)"
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                <span>Pemeriksaan (SHP)</span>
              </button>
              <button
                onClick={() => {
                  openPrintCenter('BAST', viewingTrx);
                  setViewingTrx(null);
                }}
                className="px-4 py-2 bg-blue-700 text-white rounded-lg text-xs font-semibold hover:bg-blue-800 transition-colors flex items-center gap-1.5"
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>Cetak BAST</span>
              </button>
              <button
                onClick={() => {
                  handleOpenReceipt(viewingTrx);
                  setViewingTrx(null);
                }}
                className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-semibold hover:bg-emerald-800 transition-colors flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Buka Kwitansi</span>
              </button>
              <button
                onClick={() => setViewingTrx(null)}
                className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold hover:bg-slate-300 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingTrxId && (
        <div className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-5 border border-slate-200 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Konfirmasi Hapus Transaksi</h3>
                <p className="text-xs text-slate-500">Tindakan ini tidak dapat dibatalkan</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Apakah Anda yakin ingin menghapus transaksi ini? Dokumen kwitansi dan catatan buku pajak terkait
              akan dihapus dari sistem.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeletingTrxId(null)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-1.5 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg shadow-sm"
              >
                Hapus Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
