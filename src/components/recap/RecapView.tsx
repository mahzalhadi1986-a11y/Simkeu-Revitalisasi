import React, { useState, useMemo } from 'react';
import {
  TableProperties,
  Printer,
  FileSpreadsheet,
  Calendar,
  Layers,
  Users,
  Briefcase,
  Search,
  Filter,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Transaction } from '../../types';
import { formatRupiah, formatDateShort, formatDateIndo } from '../../utils/formatters';
import { SpjBookNavbar } from '../common/SpjBookNavbar';
import { KopSurat } from '../common/KopSurat';
import * as XLSX from 'xlsx';

type RecapMode = 'ALL' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CATEGORY' | 'VENDOR' | 'ACTIVITY';

export const RecapView: React.FC = () => {
  const { transactions, schoolProfile, expenseTypes, vendors, activities } = useApp();

  const [mode, setMode] = useState<RecapMode>('ALL');
  const [selectedMonth, setSelectedMonth] = useState('ALL');
  const [selectedExpense, setSelectedExpense] = useState('ALL');
  const [selectedVendor, setSelectedVendor] = useState('ALL');
  const [selectedActivity, setSelectedActivity] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Months list for dropdown
  const months = [
    { val: 'ALL', label: 'Seluruh Bulan 2026' },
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

  // Filter transactions
  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      // Month
      if (selectedMonth !== 'ALL') {
        const d = new Date(t.tanggalTransaksi);
        const m = String(d.getMonth() + 1).padStart(2, '0');
        if (m !== selectedMonth) return false;
      }

      // Expense
      if (selectedExpense !== 'ALL' && t.jenisBelanjaId !== selectedExpense) {
        return false;
      }

      // Vendor
      if (selectedVendor !== 'ALL' && t.vendorId !== selectedVendor) {
        return false;
      }

      // Activity
      if (selectedActivity !== 'ALL' && t.kegiatanId !== selectedActivity) {
        return false;
      }

      // Search
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchTrx = t.nomorTransaksi.toLowerCase().includes(q);
        const matchBukti = t.nomorBukti.toLowerCase().includes(q);
        const matchVendor = t.namaVendor.toLowerCase().includes(q);
        const matchDesc = t.uraianBelanja.toLowerCase().includes(q);
        if (!matchTrx && !matchBukti && !matchVendor && !matchDesc) return false;
      }

      return true;
    });
  }, [transactions, selectedMonth, selectedExpense, selectedVendor, selectedActivity, searchQuery]);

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

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const data = filtered.map((t, idx) => ({
      No: idx + 1,
      Tanggal: formatDateShort(t.tanggalTransaksi),
      'Nomor Bukti': t.nomorBukti,
      'Penyedia / Toko': t.namaVendor,
      'Uraian Belanja': t.uraianBelanja,
      'Jenis Belanja': t.namaJenisBelanja,
      'Kegiatan / Pekerjaan': t.namaKegiatan,
      'Bruto (Rp)': t.totalBruto,
      'Pajak (Rp)': t.totalPajak,
      'Netto (Rp)': t.totalNetto,
      'Status Dokumen': t.statusDokumen,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Rekap Belanja');
    XLSX.writeFile(wb, `Rekap_Belanja_${schoolProfile.namaSekolah.replace(/\s+/g, '_')}_2026.xlsx`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* SPJ Books Interconnected Navbar */}
      <SpjBookNavbar activeTab="recap" />

      {/* Top Header */}
      <div className="print:hidden bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <TableProperties className="w-5 h-5 text-emerald-700" />
            <span>Rekapitulasi Belanja Revitalisasi SDN 1 Medas</span>
          </h1>
          <p className="text-xs text-slate-500">
            Rekap realisasi pengeluaran fisik, total pajak, dan pembayaran bersih berdasarkan klasifikasi
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold transition-all shadow-2xs"
            title="Unduh Rekapitulasi Belanja dalam Format Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>Unduh Excel Rekap</span>
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Rekap (A4)</span>
          </button>
        </div>
      </div>

      {/* Filter Controls (Hidden on Print) */}
      <div className="print:hidden bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari transaksi..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Month */}
          <div>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              {months.map((m) => (
                <option key={m.val} value={m.val}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Expense */}
          <div>
            <select
              value={selectedExpense}
              onChange={(e) => setSelectedExpense(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="ALL">Semua Jenis Belanja</option>
              {expenseTypes.map((et) => (
                <option key={et.id} value={et.id}>
                  {et.nama}
                </option>
              ))}
            </select>
          </div>

          {/* Vendor */}
          <div>
            <select
              value={selectedVendor}
              onChange={(e) => setSelectedVendor(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="ALL">Semua Penyedia</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.namaToko}
                </option>
              ))}
            </select>
          </div>

          {/* Activity */}
          <div>
            <select
              value={selectedActivity}
              onChange={(e) => setSelectedActivity(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="ALL">Semua Kegiatan</option>
              {activities.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nama}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Printable Sheet */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 print:border-none print:shadow-none print:p-0">
        {/* Print Header dengan Logo Kemdikdasmen & Penyeimbang Seimbang */}
        <KopSurat
          schoolProfile={schoolProfile}
          documentTitle="REKAPITULASI REALISASI BELANJA REVITALISASI"
          documentSubtitle={`Tahun Anggaran ${schoolProfile.tahunAnggaran} · Sumber Dana: ${
            selectedActivity !== 'ALL'
              ? activities.find((a) => a.id === selectedActivity)?.nama
              : 'Seluruh Kegiatan Revitalisasi'
          }`}
        />

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-slate-200 print:border-slate-800">
            <thead className="bg-slate-100 text-slate-800 font-semibold border-b border-slate-200 print:bg-slate-200 print:border-slate-800">
              <tr>
                <th className="py-2.5 px-2 text-center w-8 border-r">No</th>
                <th className="py-2.5 px-2 whitespace-nowrap border-r">Tanggal</th>
                <th className="py-2.5 px-2 border-r">Nomor Bukti</th>
                <th className="py-2.5 px-2 border-r">Penyedia / Toko</th>
                <th className="py-2.5 px-2 border-r">Uraian Belanja</th>
                <th className="py-2.5 px-2 border-r">Jenis Belanja</th>
                <th className="py-2.5 px-2 text-right border-r">Bruto (Rp)</th>
                <th className="py-2.5 px-2 text-right border-r">Pajak (Rp)</th>
                <th className="py-2.5 px-2 text-right border-r">Netto (Rp)</th>
                <th className="py-2.5 px-2 text-center">Status Berkas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 print:divide-slate-300">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-400">
                    Tidak ada catatan transaksi pada filter ini.
                  </td>
                </tr>
              ) : (
                filtered.map((trx, idx) => (
                  <tr key={trx.id} className="hover:bg-slate-50">
                    <td className="py-2 px-2 text-center text-slate-500 font-medium border-r">{idx + 1}</td>
                    <td className="py-2 px-2 whitespace-nowrap border-r">{formatDateShort(trx.tanggalTransaksi)}</td>
                    <td className="py-2 px-2 font-mono text-[11px] font-semibold text-slate-800 border-r">
                      {trx.nomorBukti}
                    </td>
                    <td className="py-2 px-2 font-medium text-slate-900 border-r">{trx.namaVendor}</td>
                    <td className="py-2 px-2 max-w-xs truncate border-r" title={trx.uraianBelanja}>
                      {trx.uraianBelanja}
                    </td>
                    <td className="py-2 px-2 text-slate-600 border-r">{trx.namaJenisBelanja}</td>
                    <td className="py-2 px-2 text-right font-mono font-medium text-slate-900 border-r">
                      {formatRupiah(trx.totalBruto, false)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono font-medium text-amber-700 border-r">
                      {formatRupiah(trx.totalPajak, false)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono font-bold text-emerald-800 border-r">
                      {formatRupiah(trx.totalNetto, false)}
                    </td>
                    <td className="py-2 px-2 text-center">
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          trx.statusDokumen === 'LENGKAP'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {trx.statusDokumen}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {/* Summary Footer */}
            {filtered.length > 0 && (
              <tfoot className="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-300 print:bg-slate-200">
                <tr>
                  <td colSpan={6} className="py-2.5 px-3 text-right uppercase tracking-wider text-xs border-r">
                    Total Rekapitulasi ({filtered.length} Transaksi):
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono text-xs border-r">
                    {formatRupiah(totals.bruto)}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono text-xs text-amber-800 border-r">
                    {formatRupiah(totals.pajak)}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono text-xs text-emerald-800 font-bold border-r">
                    {formatRupiah(totals.netto)}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Print Signatures (3 Pihak) */}
        <div className="hidden print:grid print-signature-block print-signature-grid grid-cols-3 gap-4 mt-8 pt-6 text-xs text-center border-t border-slate-200">
          <div>
            <div className="font-semibold text-slate-800">Mengetahui,</div>
            <div className="font-semibold text-slate-700">Kepala {schoolProfile.namaSekolah}</div>
            <div className="h-20" />
            <div className="font-bold underline uppercase text-slate-950">{schoolProfile.namaKepalaSekolah}</div>
            <div className="text-[11px] font-mono text-slate-600">NIP. {schoolProfile.nipKepalaSekolah}</div>
          </div>
          <div>
            <div className="font-semibold text-slate-800">Menyetujui,</div>
            <div className="font-semibold text-slate-700">Ketua Panitia Pembangunan (P2SP)</div>
            <div className="h-20" />
            <div className="font-bold underline uppercase text-slate-950">{schoolProfile.namaKetuaP2sp || 'Lalu Dedi Kurniawan'}</div>
            <div className="text-[11px] font-mono text-slate-600">
              {schoolProfile.nipKetuaP2sp && schoolProfile.nipKetuaP2sp !== '-' ? `NIP. ${schoolProfile.nipKetuaP2sp}` : 'Ketua P2SP'}
            </div>
          </div>
          <div>
            <div className="font-semibold text-slate-800">
              {schoolProfile.desaKelurahan.split(',')[0] || 'Lombok Tengah'}, {formatDateIndo(new Date().toISOString())}
            </div>
            <div className="font-semibold text-slate-700">Bendahara Pengeluaran / SPJ</div>
            <div className="h-20" />
            <div className="font-bold underline uppercase text-slate-950">{schoolProfile.namaBendahara}</div>
            <div className="text-[11px] font-mono text-slate-600">NIP. {schoolProfile.nipBendahara}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
