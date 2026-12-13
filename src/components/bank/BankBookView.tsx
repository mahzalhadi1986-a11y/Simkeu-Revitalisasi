import React, { useState, useMemo } from 'react';
import {
  Landmark,
  PlusCircle,
  Printer,
  FileSpreadsheet,
  Search,
  ArrowRightLeft,
  CheckCircle2,
  Calendar,
  Wallet,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TaxPaymentSourceMode } from '../../types';
import { generateBankEntries } from '../../utils/ledgerGenerator';
import { formatRupiah, formatDateShort, formatDateIndo } from '../../utils/formatters';
import { SpjBookNavbar } from '../common/SpjBookNavbar';
import { KopSurat } from '../common/KopSurat';
import * as XLSX from 'xlsx';

export const BankBookView: React.FC = () => {
  const {
    transactions,
    kasMovements,
    schoolProfile,
    setIsKasMovementModalOpen,
    currentRole,
    openPrintCenter,
    taxPaymentSource,
    updateTaxPaymentSource,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('ALL');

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

  // Bank ledger entries
  const allBankEntries = useMemo(() => {
    return generateBankEntries(transactions, kasMovements, taxPaymentSource);
  }, [transactions, kasMovements, taxPaymentSource]);

  // Current balance & totals (termasuk penerimaan dan pengeluaran setor pajak BKU di Buku Bank)
  const bankStats = useMemo(() => {
    const totalIn = allBankEntries.reduce((acc, i) => acc + i.penerimaan, 0);
    const taxInTotal = allBankEntries
      .filter((i) => i.kategori === 'POTONGAN_PAJAK')
      .reduce((acc, i) => acc + i.penerimaan, 0);
    const danaInTotal = totalIn - taxInTotal;
    const totalOut = allBankEntries.reduce((acc, i) => acc + i.pengeluaran, 0);
    const taxOutTotal = allBankEntries
      .filter((i) => i.kategori === 'SETOR_PAJAK')
      .reduce((acc, i) => acc + i.pengeluaran, 0);
    const nonTaxOutTotal = totalOut - taxOutTotal;
    const taxNetHoldInBank = Math.max(0, taxInTotal - taxOutTotal);
    const saldo = allBankEntries.length > 0 ? allBankEntries[allBankEntries.length - 1].saldo : 0;
    return { totalIn, danaInTotal, taxInTotal, totalOut, taxOutTotal, nonTaxOutTotal, taxNetHoldInBank, saldo };
  }, [allBankEntries]);

  // Filtered
  const filteredEntries = useMemo(() => {
    return allBankEntries.filter((item) => {
      if (selectedMonth !== 'ALL') {
        const d = new Date(item.tanggal);
        const m = String(d.getMonth() + 1).padStart(2, '0');
        if (m !== selectedMonth) return false;
      }

      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchBukti = item.nomorBukti.toLowerCase().includes(q);
        const matchUraian = item.uraian.toLowerCase().includes(q);
        const matchVendor = item.vendorName?.toLowerCase().includes(q);
        if (!matchBukti && !matchUraian && !matchVendor) return false;
      }

      return true;
    });
  }, [allBankEntries, selectedMonth, searchQuery]);

  const handlePrintToPdf = () => {
    openPrintCenter('BANK', null, {
      autoPrint: true,
      selectedMonth,
    });
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const data = filteredEntries.map((e, idx) => ({
      No: idx + 1,
      Tanggal: formatDateShort(e.tanggal),
      'No. Bukti / Slip': e.nomorBukti,
      'Uraian Transaksi Perbankan': e.uraian,
      'Penerimaan / Setoran (Debet) Rp': e.penerimaan,
      'Penarikan / Pengeluaran (Kredit) Rp': e.pengeluaran,
      'Saldo Akhir Bank Rp': e.saldo,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Buku Pembantu Bank');
    XLSX.writeFile(wb, `Buku_Bank_${schoolProfile.namaSekolah.replace(/\s+/g, '_')}_2026.xlsx`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* SPJ Books Interconnected Navbar */}
      <SpjBookNavbar activeTab="bankbook" />

      {/* Top Header */}
      <div className="print:hidden bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Landmark className="w-5 h-5 text-blue-700" />
            <span>Buku Pembantu Bank Revitalisasi SDN 1 Medas</span>
          </h1>
          <p className="text-xs text-slate-500">
            Penatausahaan khusus mutasi rekening bank sekolah, penyaluran dana masuk, penarikan, dan transfer belanja
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {currentRole !== 'VIEWER' && (
            <button
              onClick={() => setIsKasMovementModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Catat Transaksi Bank / Tarik Tunai</span>
            </button>
          )}

          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold transition-all shadow-2xs"
            title="Unduh Buku Pembantu Bank dalam Format Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>Unduh Excel Buku Bank</span>
          </button>

          <button
            type="button"
            onClick={() => openPrintCenter('BANK', null, { selectedMonth })}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold transition-colors"
            title="Buka Pratinjau Pusat Cetak Dokumen SPJ untuk Buku Bank"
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

      {/* Sync Banner: Penerimaan & Pengeluaran Pajak di Buku Bank */}
      <div className="print:hidden bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 text-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-blue-950">
              Penerimaan &amp; Pengeluaran Pajak di Buku Bank (Seimbang dengan BKU &amp; Kas Tunai)
            </div>
            <p className="text-[11px] text-blue-900 mt-0.5 leading-relaxed">
              Penerimaan Potongan/Pungutan Pajak (<strong className="font-mono">{formatRupiah(bankStats.taxInTotal)}</strong>) dan Pengeluaran Setor Pajak Bank (<strong className="font-mono">{formatRupiah(bankStats.taxOutTotal)}</strong>) tercatat di Buku Bank
              {taxPaymentSource === 'BANK' ? (
                <> — sisa saldo pajak belum disetor sebesar <strong className="font-mono">{formatRupiah(bankStats.taxNetHoldInBank)}</strong> tetap tersimpan seimbang di rekening bank.</>
              ) : (
                <> (setoran pajak lainnya dialihkan ke Buku Kas Tunai sesuai pengaturan di samping).</>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <span className="text-[11px] font-semibold text-blue-950 flex items-center gap-1">
            <Wallet className="w-3.5 h-3.5 text-amber-700" />
            <span>Sumber Kas Setor Pajak:</span>
          </span>
          <select
            value={taxPaymentSource}
            onChange={(e) => updateTaxPaymentSource(e.target.value as TaxPaymentSourceMode)}
            disabled={currentRole !== 'ADMIN'}
            className="px-2.5 py-1.5 bg-white border border-blue-300 rounded-lg text-[11px] font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-60"
            title="Atur apakah penyetoran potongan pajak dicatat di Buku Bank atau diambil dari Kas Tunai Bendahara"
          >
            <option value="BANK">Kas Bank / Buku Bank (Seimbang)</option>
            <option value="AUTO_TUNAI">Kas Tunai Bendahara Tersedia (Otomatis)</option>
            <option value="TUNAI">Selalu Kas Tunai Bendahara</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="print:hidden grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Total Penerimaan / Debet Bank
          </span>
          <span className="text-xl font-bold font-mono text-emerald-800">
            {formatRupiah(bankStats.totalIn)}
          </span>
          <span className="text-[10px] text-slate-500 block mt-0.5 font-mono">
            Dana/Bunga: {formatRupiah(bankStats.danaInTotal)} · Pajak BKU: {formatRupiah(bankStats.taxInTotal)}
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Total Penarikan &amp; Transfer Keluar
          </span>
          <span className="text-xl font-bold font-mono text-rose-700">
            {formatRupiah(bankStats.totalOut)}
          </span>
          <span className="text-[10px] text-slate-500 block mt-0.5 font-mono">
            Belanja/Tarik Tunai: {formatRupiah(bankStats.nonTaxOutTotal)} · Setor Pajak Bank: {formatRupiah(bankStats.taxOutTotal)}
          </span>
        </div>

        <div className="bg-blue-50/80 p-4 rounded-xl border border-blue-200 shadow-xs">
          <span className="text-[11px] font-semibold text-blue-900 uppercase tracking-wider block mb-1">
            Saldo Rekening Bank Saat Ini
          </span>
          <span className="text-2xl font-black font-mono text-blue-950">
            {formatRupiah(bankStats.saldo)}
          </span>
          <span className="text-[10px] text-blue-700 block mt-0.5 font-semibold">
            Sisa dana aktif di Bank BRI (No. Rek. 470801000168305)
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="print:hidden bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-2.5 text-xs">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari transaksi bank, nomor slip/bukti, penerima..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          {months.map((m) => (
            <option key={m.val} value={m.val}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      {/* Printable Sheet Buku Pembantu Bank */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 print:border-none print:shadow-none print:p-0">
        {/* Kop Surat Buku Bank dengan Logo Kemdikdasmen & Penyeimbang Seimbang */}
        <KopSurat
          schoolProfile={schoolProfile}
          documentTitle="BUKU PEMBANTU BANK"
          documentSubtitle={`Program ${schoolProfile.namaProgram} · Rekening Bank BRI No. 470801000168305`}
        />

        {/* Bank Table */}
        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border border-slate-300 print:border-slate-800">
            <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300 print:bg-slate-200 print:border-slate-800">
              <tr>
                <th className="py-2.5 px-2 text-center w-8 border-r">No</th>
                <th className="py-2.5 px-2 whitespace-nowrap border-r">Tanggal</th>
                <th className="py-2.5 px-2 border-r">No. Bukti / Slip Bank</th>
                <th className="py-2.5 px-2 border-r">Uraian Transaksi Perbankan</th>
                <th className="py-2.5 px-2 text-right border-r">Pemasukan / Setoran (Debet)</th>
                <th className="py-2.5 px-2 text-right border-r">Penarikan / Transfer (Kredit)</th>
                <th className="py-2.5 px-2 text-right font-mono">Saldo Bank (Rp)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 print:divide-slate-300">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Belum ada transaksi pada Buku Pembantu Bank.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-2 text-center text-slate-400 font-mono border-r">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap text-slate-700 border-r">
                      {formatDateShort(item.tanggal)}
                    </td>
                    <td className="py-2.5 px-2 font-mono text-[11px] font-semibold text-slate-800 border-r">
                      {item.nomorBukti}
                    </td>
                    <td className="py-2.5 px-2 border-r leading-relaxed">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium text-slate-900">{item.uraian}</span>
                        {item.kategori === 'POTONGAN_PAJAK' && (
                          <span className="print:hidden px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            Penerimaan Pajak BKU
                          </span>
                        )}
                        {item.kategori === 'SETOR_PAJAK' && (
                          <span className="print:hidden px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">
                            Setor Pajak Bank
                          </span>
                        )}
                      </div>
                      {item.nomorTransaksi && (
                        <div className="text-[10px] text-slate-500 font-mono">
                          Ref: {item.nomorTransaksi}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-emerald-800 font-semibold border-r">
                      {item.penerimaan > 0 ? formatRupiah(item.penerimaan, false) : '-'}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-rose-800 font-semibold border-r">
                      {item.pengeluaran > 0 ? formatRupiah(item.pengeluaran, false) : '-'}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-950">
                      {formatRupiah(item.saldo, false)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {/* Table Footer */}
            {filteredEntries.length > 0 && (
              <tfoot className="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-400 print:bg-slate-200">
                <tr>
                  <td colSpan={4} className="py-2.5 px-3 text-right uppercase tracking-wider text-xs border-r">
                    Total Mutasi Bank:
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono text-emerald-800 border-r">
                    {formatRupiah(bankStats.totalIn)}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono text-rose-800 border-r">
                    {formatRupiah(bankStats.totalOut)}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono text-blue-950 font-black">
                    {formatRupiah(bankStats.saldo)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Tanda Tangan (3 Pihak) */}
        <div className="print-signature-block print-signature-grid grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-6 text-xs text-center border-t border-slate-200">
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
