import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  Printer,
  ChevronRight,
  TrendingUp,
  Layers,
  Users,
  Landmark,
  Calendar,
  AlertCircle,
  FileCheck2,
  FileClock,
  FileCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, formatDateShort, formatDateIndo } from '../../utils/formatters';
import { KopSurat } from '../common/KopSurat';
import * as XLSX from 'xlsx';

type ReportType =
  | 'ALL_TRX'
  | 'BY_EXPENSE'
  | 'BY_VENDOR'
  | 'BY_TAX'
  | 'BY_MONTH'
  | 'BY_ACTIVITY'
  | 'UNCOMPLETED'
  | 'MISSING_NTPN';

export const ReportsView: React.FC = () => {
  const {
    transactions,
    schoolProfile,
    expenseTypes,
    vendors,
    activities,
    taxSettings,
    openPrintCenter,
  } = useApp();
  const [selectedReport, setSelectedReport] = useState<ReportType>('ALL_TRX');

  const reportMenu: { id: ReportType; title: string; desc: string; icon: React.ElementType }[] = [
    {
      id: 'ALL_TRX',
      title: 'A. Rekapitulasi Seluruh Transaksi Belanja',
      desc: 'Daftar kronologis lengkap seluruh transaksi realisasi revitalisasi',
      icon: TrendingUp,
    },
    {
      id: 'BY_EXPENSE',
      title: 'B. Rekap Belanja per Jenis Belanja',
      desc: 'Material bangunan, upah tenaga kerja, sewa alat, jasa, dll.',
      icon: Layers,
    },
    {
      id: 'BY_VENDOR',
      title: 'C. Rekap Belanja per Rekanan / Penyedia',
      desc: 'Akumulasi belanja bruto, pajak, dan netto per rekanan/toko',
      icon: Users,
    },
    {
      id: 'BY_TAX',
      title: 'D. Rekapitulasi Pemotongan Pajak',
      desc: 'Akumulasi PPh Perencana 3%, PPh Pengawas 4%, PPh 22, Retribusi MBLB, PPN, dan status setor',
      icon: Landmark,
    },
    {
      id: 'BY_MONTH',
      title: 'E. Rekap Realisasi Belanja Bulanan',
      desc: 'Realisasi belanja per bulan sepanjang Tahun Anggaran 2026',
      icon: Calendar,
    },
    {
      id: 'BY_ACTIVITY',
      title: 'F. Rekap Belanja per Kegiatan / Pekerjaan',
      desc: 'RKB, Toilet Siswa, Ruang Guru, Laboratorium, Administrasi',
      icon: FileCheck2,
    },
    {
      id: 'UNCOMPLETED',
      title: 'G. Daftar Transaksi Belum Lengkap (SPJ Tertunda)',
      desc: 'Transaksi yang berkas fisiknya belum lengkap diverifikasi',
      icon: FileClock,
    },
    {
      id: 'MISSING_NTPN',
      title: 'H. Daftar Pajak Belum Disetor (NTPN Kosong)',
      desc: 'Pos pajak yang perlu segera dibuatkan kode billing e-Billing DJP',
      icon: AlertCircle,
    },
  ];

  // Helper data for each report
  const reportData = useMemo(() => {
    switch (selectedReport) {
      case 'BY_EXPENSE': {
        const map: Record<string, { count: number; bruto: number; pajak: number; netto: number }> = {};
        transactions.forEach((t) => {
          const k = t.namaJenisBelanja || 'Lainnya';
          if (!map[k]) map[k] = { count: 0, bruto: 0, pajak: 0, netto: 0 };
          map[k].count++;
          map[k].bruto += t.totalBruto;
          map[k].pajak += t.totalPajak;
          map[k].netto += t.totalNetto;
        });
        return Object.entries(map).map(([name, d]) => ({ name, ...d }));
      }

      case 'BY_VENDOR': {
        const map: Record<
          string,
          { npwp: string; count: number; bruto: number; pajak: number; netto: number }
        > = {};
        transactions.forEach((t) => {
          const k = t.namaVendor;
          if (!map[k]) {
            map[k] = { npwp: t.npwpNikVendor || '-', count: 0, bruto: 0, pajak: 0, netto: 0 };
          }
          map[k].count++;
          map[k].bruto += t.totalBruto;
          map[k].pajak += t.totalPajak;
          map[k].netto += t.totalNetto;
        });
        return Object.entries(map).map(([name, d]) => ({ name, ...d }));
      }

      case 'BY_TAX': {
        const map: Record<
          string,
          { tarif: number; dpp: number; nilaiPajak: number; sudahSetor: number; belumSetor: number }
        > = {};
        transactions.forEach((t) => {
          t.pajakList.forEach((p) => {
            const k = p.namaPajak;
            if (!map[k]) {
              map[k] = { tarif: p.tarifPersen, dpp: 0, nilaiPajak: 0, sudahSetor: 0, belumSetor: 0 };
            }
            map[k].dpp += p.dasarPengenaanNilai;
            map[k].nilaiPajak += p.nilaiPajak;
            if (p.statusSetor === 'SUDAH_SETOR') {
              map[k].sudahSetor += p.nilaiPajak;
            } else {
              map[k].belumSetor += p.nilaiPajak;
            }
          });
        });
        return Object.entries(map).map(([name, d]) => ({ name, ...d }));
      }

      case 'BY_MONTH': {
        const months = [
          'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
          'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
        ];
        const res = months.map((m, idx) => ({
          monthName: m,
          monthIndex: idx,
          count: 0,
          bruto: 0,
          pajak: 0,
          netto: 0,
        }));
        transactions.forEach((t) => {
          const d = new Date(t.tanggalTransaksi);
          const m = d.getMonth();
          if (m >= 0 && m < 12) {
            res[m].count++;
            res[m].bruto += t.totalBruto;
            res[m].pajak += t.totalPajak;
            res[m].netto += t.totalNetto;
          }
        });
        return res;
      }

      case 'BY_ACTIVITY': {
        const map: Record<string, { count: number; bruto: number; pajak: number; netto: number }> = {};
        transactions.forEach((t) => {
          const k = t.namaKegiatan || 'Revitalisasi Umum';
          if (!map[k]) map[k] = { count: 0, bruto: 0, pajak: 0, netto: 0 };
          map[k].count++;
          map[k].bruto += t.totalBruto;
          map[k].pajak += t.totalPajak;
          map[k].netto += t.totalNetto;
        });
        return Object.entries(map).map(([name, d]) => ({ name, ...d }));
      }

      case 'UNCOMPLETED': {
        return transactions.filter((t) => t.statusDokumen !== 'LENGKAP');
      }

      case 'MISSING_NTPN': {
        const list: any[] = [];
        transactions.forEach((t) => {
          t.pajakList.forEach((p) => {
            if (p.statusSetor !== 'SUDAH_SETOR' || !p.nomorBuktiSetor) {
              list.push({
                nomorTransaksi: t.nomorTransaksi,
                nomorBukti: t.nomorBukti,
                tanggal: t.tanggalTransaksi,
                namaVendor: t.namaVendor,
                npwpNik: t.npwpNikVendor,
                uraian: t.uraianBelanja,
                namaPajak: p.namaPajak,
                tarif: p.tarifPersen,
                dpp: p.dasarPengenaanNilai,
                nilaiPajak: p.nilaiPajak,
              });
            }
          });
        });
        return list;
      }

      case 'ALL_TRX':
      default:
        return transactions;
    }
  }, [selectedReport, transactions]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(reportData as any[]);
    const reportTitle = reportMenu.find((m) => m.id === selectedReport)?.title || 'Laporan';
    XLSX.utils.book_append_sheet(wb, ws, 'Laporan');
    XLSX.writeFile(
      wb,
      `${selectedReport}_${schoolProfile.namaSekolah.replace(/\s+/g, '_')}_2026.xlsx`
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Control Bar (Hidden on print) */}
      <div className="print:hidden bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-700" />
            <span>Laporan Keuangan & Administrasi Revitalisasi 2026</span>
          </h1>
          <p className="text-xs text-slate-500">
            Pusat pembuatan dan pencetakan 8 format laporan pertanggungjawaban fisik dan perpajakan resmi
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold transition-all shadow-2xs"
            title="Unduh Format Laporan Keuangan dalam Format Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>Unduh Excel Laporan</span>
          </button>
          <button
            type="button"
            onClick={() => openPrintCenter('BAST')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-black text-white rounded-lg text-xs font-semibold shadow-xs transition-all"
            title="Cetak Berita Acara Serah Terima (BAST)"
          >
            <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Cetak BAST</span>
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Dokumen Laporan (A4)</span>
          </button>
        </div>
      </div>

      {/* Report Selection Grid (Hidden on Print) */}
      <div className="print:hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {reportMenu.map((m) => {
          const Icon = m.icon;
          const isSelected = selectedReport === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setSelectedReport(m.id)}
              className={`text-left p-3 rounded-xl border transition-all text-xs flex flex-col justify-between ${
                isSelected
                  ? 'bg-emerald-800 text-white border-emerald-900 shadow-md ring-2 ring-emerald-500/50'
                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`font-bold ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                    {m.title.split('.')[0]}.
                  </span>
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-emerald-300' : 'text-slate-400'}`} />
                </div>
                <div className={`font-semibold line-clamp-1 ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                  {m.title.substring(3)}
                </div>
                <div className={`text-[10px] mt-1 line-clamp-2 ${isSelected ? 'text-emerald-100' : 'text-slate-500'}`}>
                  {m.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Printable Report Canvas */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 sm:p-8 print:border-none print:shadow-none print:p-0">
        {/* Kop Resmi Laporan dengan Logo Kemdikdasmen & Penyeimbang Seimbang */}
        <KopSurat
          schoolProfile={schoolProfile}
          documentTitle={reportMenu.find((m) => m.id === selectedReport)?.title}
          documentSubtitle={`Program ${schoolProfile.namaProgram} · Tahun Anggaran ${schoolProfile.tahunAnggaran}`}
        />

        {/* Dynamic Report Table Contents */}
        <div className="overflow-x-auto text-xs">
          {selectedReport === 'ALL_TRX' && (
            <table className="w-full text-left border border-slate-200 print:border-slate-800">
              <thead className="bg-slate-100 text-slate-800 font-semibold border-b">
                <tr>
                  <th className="p-2 border-r text-center w-8">No</th>
                  <th className="p-2 border-r">No. Bukti / Transaksi</th>
                  <th className="p-2 border-r">Tanggal</th>
                  <th className="p-2 border-r">Penyedia</th>
                  <th className="p-2 border-r">Uraian Belanja</th>
                  <th className="p-2 border-r text-right">Bruto (Rp)</th>
                  <th className="p-2 border-r text-right">Pajak (Rp)</th>
                  <th className="p-2 text-right">Netto (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reportData as any[]).map((t, i) => (
                  <tr key={t.id}>
                    <td className="p-2 text-center text-slate-400 border-r">{i + 1}</td>
                    <td className="p-2 font-mono border-r">
                      <div className="font-semibold text-slate-900">{t.nomorBukti}</div>
                      <div className="text-[10px] text-slate-400">{t.nomorTransaksi}</div>
                    </td>
                    <td className="p-2 border-r whitespace-nowrap">{formatDateShort(t.tanggalTransaksi)}</td>
                    <td className="p-2 font-medium text-slate-800 border-r">{t.namaVendor}</td>
                    <td className="p-2 border-r max-w-xs truncate">{t.uraianBelanja}</td>
                    <td className="p-2 border-r text-right font-mono">{formatRupiah(t.totalBruto, false)}</td>
                    <td className="p-2 border-r text-right font-mono text-amber-700">
                      {formatRupiah(t.totalPajak, false)}
                    </td>
                    <td className="p-2 text-right font-mono font-bold text-emerald-800">
                      {formatRupiah(t.totalNetto, false)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReport === 'BY_EXPENSE' && (
            <table className="w-full text-left border border-slate-200 print:border-slate-800">
              <thead className="bg-slate-100 text-slate-800 font-semibold border-b">
                <tr>
                  <th className="p-2.5 border-r text-center w-10">No</th>
                  <th className="p-2.5 border-r">Jenis Belanja</th>
                  <th className="p-2.5 border-r text-center">Jumlah Transaksi</th>
                  <th className="p-2.5 border-r text-right">Total Bruto (Rp)</th>
                  <th className="p-2.5 border-r text-right">Total Pajak (Rp)</th>
                  <th className="p-2.5 text-right">Realisasi Netto (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reportData as any[]).map((d, i) => (
                  <tr key={d.name}>
                    <td className="p-2.5 text-center text-slate-400 border-r">{i + 1}</td>
                    <td className="p-2.5 font-bold text-slate-900 border-r">{d.name}</td>
                    <td className="p-2.5 text-center border-r">{d.count} trx</td>
                    <td className="p-2.5 border-r text-right font-mono">{formatRupiah(d.bruto, false)}</td>
                    <td className="p-2.5 border-r text-right font-mono text-amber-700">
                      {formatRupiah(d.pajak, false)}
                    </td>
                    <td className="p-2.5 text-right font-mono font-bold text-emerald-800">
                      {formatRupiah(d.netto, false)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReport === 'BY_VENDOR' && (
            <table className="w-full text-left border border-slate-200 print:border-slate-800">
              <thead className="bg-slate-100 text-slate-800 font-semibold border-b">
                <tr>
                  <th className="p-2.5 border-r text-center w-10">No</th>
                  <th className="p-2.5 border-r">Nama Penyedia / Toko</th>
                  <th className="p-2.5 border-r">NPWP / NIK</th>
                  <th className="p-2.5 border-r text-center">Trx</th>
                  <th className="p-2.5 border-r text-right">Total Belanja (Rp)</th>
                  <th className="p-2.5 border-r text-right">Pajak Terpotong (Rp)</th>
                  <th className="p-2.5 text-right">Dibayarkan Netto (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reportData as any[]).map((d, i) => (
                  <tr key={d.name}>
                    <td className="p-2.5 text-center text-slate-400 border-r">{i + 1}</td>
                    <td className="p-2.5 font-bold text-slate-900 border-r">{d.name}</td>
                    <td className="p-2.5 font-mono text-[11px] border-r">{d.npwp}</td>
                    <td className="p-2.5 text-center border-r">{d.count}</td>
                    <td className="p-2.5 border-r text-right font-mono">{formatRupiah(d.bruto, false)}</td>
                    <td className="p-2.5 border-r text-right font-mono text-amber-700">
                      {formatRupiah(d.pajak, false)}
                    </td>
                    <td className="p-2.5 text-right font-mono font-bold text-emerald-800">
                      {formatRupiah(d.netto, false)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReport === 'BY_TAX' && (
            <table className="w-full text-left border border-slate-200 print:border-slate-800">
              <thead className="bg-slate-100 text-slate-800 font-semibold border-b">
                <tr>
                  <th className="p-2.5 border-r text-center w-10">No</th>
                  <th className="p-2.5 border-r">Jenis Pajak</th>
                  <th className="p-2.5 border-r text-right">Tarif</th>
                  <th className="p-2.5 border-r text-right">Akumulasi DPP (Rp)</th>
                  <th className="p-2.5 border-r text-right">Total Pajak (Rp)</th>
                  <th className="p-2.5 border-r text-right text-emerald-800">Sudah Setor (NTPN)</th>
                  <th className="p-2.5 text-right text-rose-700">Belum Disetor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reportData as any[]).map((d, i) => (
                  <tr key={d.name}>
                    <td className="p-2.5 text-center text-slate-400 border-r">{i + 1}</td>
                    <td className="p-2.5 font-bold text-slate-900 border-r">{d.name}</td>
                    <td className="p-2.5 border-r text-right font-mono">{d.tarif}%</td>
                    <td className="p-2.5 border-r text-right font-mono">{formatRupiah(d.dpp, false)}</td>
                    <td className="p-2.5 border-r text-right font-mono font-bold text-amber-800">
                      {formatRupiah(d.nilaiPajak, false)}
                    </td>
                    <td className="p-2.5 border-r text-right font-mono font-semibold text-emerald-800">
                      {formatRupiah(d.sudahSetor, false)}
                    </td>
                    <td className="p-2.5 text-right font-mono font-bold text-rose-700">
                      {formatRupiah(d.belumSetor, false)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReport === 'BY_MONTH' && (
            <table className="w-full text-left border border-slate-200 print:border-slate-800">
              <thead className="bg-slate-100 text-slate-800 font-semibold border-b">
                <tr>
                  <th className="p-2.5 border-r text-center w-10">Bulan</th>
                  <th className="p-2.5 border-r">Periode Pelaksanaan</th>
                  <th className="p-2.5 border-r text-center">Jumlah Transaksi</th>
                  <th className="p-2.5 border-r text-right">Realisasi Bruto (Rp)</th>
                  <th className="p-2.5 border-r text-right">Potongan Pajak (Rp)</th>
                  <th className="p-2.5 text-right">Kas Dibayarkan (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reportData as any[]).map((d) => (
                  <tr key={d.monthName}>
                    <td className="p-2.5 text-center font-bold text-slate-500 border-r">
                      {d.monthIndex + 1}
                    </td>
                    <td className="p-2.5 font-bold text-slate-900 border-r">{d.monthName} 2026</td>
                    <td className="p-2.5 text-center border-r">{d.count} transaksi</td>
                    <td className="p-2.5 border-r text-right font-mono">{formatRupiah(d.bruto, false)}</td>
                    <td className="p-2.5 border-r text-right font-mono text-amber-700">
                      {formatRupiah(d.pajak, false)}
                    </td>
                    <td className="p-2.5 text-right font-mono font-bold text-emerald-800">
                      {formatRupiah(d.netto, false)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReport === 'BY_ACTIVITY' && (
            <table className="w-full text-left border border-slate-200 print:border-slate-800">
              <thead className="bg-slate-100 text-slate-800 font-semibold border-b">
                <tr>
                  <th className="p-2.5 border-r text-center w-10">No</th>
                  <th className="p-2.5 border-r">Kegiatan / Sub-Pekerjaan Revitalisasi</th>
                  <th className="p-2.5 border-r text-center">Jumlah Trx</th>
                  <th className="p-2.5 border-r text-right">Total Bruto (Rp)</th>
                  <th className="p-2.5 border-r text-right">Pajak (Rp)</th>
                  <th className="p-2.5 text-right">Netto (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reportData as any[]).map((d, i) => (
                  <tr key={d.name}>
                    <td className="p-2.5 text-center text-slate-400 border-r">{i + 1}</td>
                    <td className="p-2.5 font-bold text-slate-900 border-r">{d.name}</td>
                    <td className="p-2.5 text-center border-r">{d.count}</td>
                    <td className="p-2.5 border-r text-right font-mono">{formatRupiah(d.bruto, false)}</td>
                    <td className="p-2.5 border-r text-right font-mono text-amber-700">
                      {formatRupiah(d.pajak, false)}
                    </td>
                    <td className="p-2.5 text-right font-mono font-bold text-emerald-800">
                      {formatRupiah(d.netto, false)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReport === 'UNCOMPLETED' && (
            <table className="w-full text-left border border-slate-200 print:border-slate-800">
              <thead className="bg-slate-100 text-slate-800 font-semibold border-b">
                <tr>
                  <th className="p-2.5 border-r text-center w-10">No</th>
                  <th className="p-2.5 border-r">No. Transaksi / Bukti</th>
                  <th className="p-2.5 border-r">Penyedia</th>
                  <th className="p-2.5 border-r">Uraian</th>
                  <th className="p-2.5 border-r text-right">Nilai Bruto (Rp)</th>
                  <th className="p-2.5 text-rose-700">Keterangan / Dokumen Belum Lengkap</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reportData as any[]).map((t, i) => (
                  <tr key={t.id}>
                    <td className="p-2.5 text-center text-slate-400 border-r">{i + 1}</td>
                    <td className="p-2.5 font-mono border-r">
                      <div className="font-bold text-slate-900">{t.nomorTransaksi}</div>
                      <div className="text-slate-500">{t.nomorBukti}</div>
                    </td>
                    <td className="p-2.5 font-semibold text-slate-800 border-r">{t.namaVendor}</td>
                    <td className="p-2.5 max-w-xs truncate border-r">{t.uraianBelanja}</td>
                    <td className="p-2.5 text-right font-mono font-bold border-r">
                      {formatRupiah(t.totalBruto, false)}
                    </td>
                    <td className="p-2.5 text-rose-800 font-medium">
                      {t.catatanKelengkapan || 'Menunggu verifikasi fisik tanda tangan atau NTPN'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReport === 'MISSING_NTPN' && (
            <table className="w-full text-left border border-slate-200 print:border-slate-800">
              <thead className="bg-slate-100 text-slate-800 font-semibold border-b">
                <tr>
                  <th className="p-2.5 border-r text-center w-10">No</th>
                  <th className="p-2.5 border-r">No. Bukti / Transaksi</th>
                  <th className="p-2.5 border-r">Rekanan & NPWP</th>
                  <th className="p-2.5 border-r">Jenis Pajak</th>
                  <th className="p-2.5 border-r text-right">DPP (Rp)</th>
                  <th className="p-2.5 text-right text-rose-700">Wajib Disetor (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reportData as any[]).map((d, i) => (
                  <tr key={i}>
                    <td className="p-2.5 text-center text-slate-400 border-r">{i + 1}</td>
                    <td className="p-2.5 font-mono border-r">
                      <div className="font-bold text-slate-900">{d.nomorBukti}</div>
                      <div className="text-slate-500">{d.nomorTransaksi}</div>
                    </td>
                    <td className="p-2.5 border-r">
                      <div className="font-semibold text-slate-900">{d.namaVendor}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{d.npwpNik}</div>
                    </td>
                    <td className="p-2.5 font-semibold text-slate-800 border-r">
                      {d.namaPajak} ({d.tarif}%)
                    </td>
                    <td className="p-2.5 text-right font-mono border-r">{formatRupiah(d.dpp, false)}</td>
                    <td className="p-2.5 text-right font-mono font-bold text-rose-700">
                      {formatRupiah(d.nilaiPajak)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Tanda Tangan Resmi Dokumen (3 Pihak) */}
        <div className="hidden print:grid print-signature-block print-signature-grid grid-cols-3 gap-4 mt-10 pt-6 text-xs text-center border-t border-slate-200">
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
