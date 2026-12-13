import React from 'react';
import { Printer, FileSpreadsheet, LayoutDashboard, FileCheck, ClipboardCheck } from 'lucide-react';
import { SchoolProfile, Transaction, Vendor, ActivityProject } from '../../types';
import { formatDateIndo } from '../../utils/formatters';
import { KopSurat } from './KopSurat';

interface BastDocumentPreviewProps {
  schoolProfile: SchoolProfile;
  activeTrx: Transaction | null;
  activeVendor: Vendor | null;
  activities: ActivityProject[];
  bastScope?: 'SINGLE' | 'SUMMARY';
  resolvedBastNumber: string;
  bastNarrative: {
    hari: string;
    tanggal: string;
    bulan: string;
    tahun: string;
  };
  signingDate: string;
  signingPlace: string;
  includeBastKop?: boolean;
  forceMaterai?: boolean;
  bastInspectorName?: string;
  bastSignatureMode?: '2_PARTIES' | '3_PARTIES' | '4_PARTIES';
  onPrint?: () => void;
  onExportExcel?: () => void;
  onBackToDashboard?: () => void;
  onViewInspection?: () => void;
  showActionToolbar?: boolean;
}

export const BastDocumentPreview: React.FC<BastDocumentPreviewProps> = ({
  schoolProfile,
  activeTrx,
  activeVendor,
  activities,
  bastScope = 'SINGLE',
  resolvedBastNumber,
  bastNarrative,
  signingDate,
  signingPlace,
  includeBastKop = true,
  forceMaterai = false,
  bastInspectorName,
  bastSignatureMode = '3_PARTIES',
  onPrint,
  onExportExcel,
  onBackToDashboard,
  onViewInspection,
  showActionToolbar = true,
}) => {
  const handlePrintClick = () => {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  };

  return (
    <div className="w-full">
      {/* Top Action Toolbar for BAST Preview (Hidden on print) */}
      {showActionToolbar && (
        <div className="print:hidden mb-4 p-3.5 sm:p-4 bg-slate-900 text-white rounded-xl border border-slate-700 shadow-md flex flex-wrap items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white shrink-0 shadow-xs">
              <FileCheck className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-2 flex-wrap">
                <span>Pratinjau Berita Acara Serah Terima (BAST)</span>
                <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-700/60 px-2 py-0.5 rounded font-mono font-bold">
                  {bastScope === 'SINGLE' ? 'Format Transaksi' : 'Rekap 100%'}
                </span>
              </div>
              <div className="text-[11px] text-slate-300">
                Format resmi A4 Kemendikdasmen · Siap cetak atau unduh sebagai file Excel
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto flex-wrap">
            {onBackToDashboard && (
              <button
                type="button"
                onClick={onBackToDashboard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg text-xs font-semibold border border-slate-700 transition-colors shadow-2xs"
                title="Kembali ke Dashboard Utama / Menu Awal"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-emerald-400" />
                <span>Menu Awal</span>
              </button>
            )}

            {onViewInspection && (
              <button
                type="button"
                onClick={onViewInspection}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-800 hover:bg-teal-700 text-teal-100 hover:text-white rounded-lg text-xs font-bold border border-teal-600 transition-colors shadow-2xs"
                title="Buka Surat Hasil Pemeriksaan Barang Sesuai Format Gambar"
              >
                <ClipboardCheck className="w-3.5 h-3.5 text-amber-300" />
                <span>Surat Hasil Pemeriksaan (SHP)</span>
              </button>
            )}

            {onExportExcel && (
              <button
                type="button"
                onClick={onExportExcel}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold border border-emerald-600 transition-colors shadow-2xs"
                title="Unduh Data BAST Ini sebagai Dokumen Excel (.xlsx)"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-300" />
                <span>Unduh Excel BAST</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrintClick}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg transition-all active:scale-95"
              title="Cetak Berita Acara Serah Terima (BAST) Sekarang ke Kertas A4 / Simpan PDF"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak BAST Sekarang (A4)</span>
            </button>
          </div>
        </div>
      )}

      {/* Printable Sheet Card (A4 Standar Pemerintah) */}
      <div className="p-8 sm:p-10 text-slate-900 text-xs leading-relaxed bg-white bast-page-card kwitansi-print-card max-w-4xl mx-auto font-sans border border-slate-200 rounded-xl shadow-xs print:border-none print:shadow-none print:p-0 print:m-0 print:w-full print:max-w-none">
        {/* Kop Surat Resmi (Opsional jika dicentang) */}
        {includeBastKop && (
          <KopSurat schoolProfile={schoolProfile} />
        )}

        {/* Judul & Nomor Dokumen Sesuai Gambar Referensi */}
        <div className="text-center mb-5">
          <h2 className="text-base sm:text-lg font-bold tracking-wider uppercase text-slate-950">
            BERITA ACARA SERAH TERIMA
          </h2>
          <div className="text-xs font-semibold text-slate-900 mt-0.5">
            No. <span className="underline font-mono">{resolvedBastNumber}</span>
          </div>
        </div>

        {/* Paragraf Pembuka Tanggal & Nomor Surat Pemesanan */}
        <div className="mb-4 text-xs text-slate-900 leading-relaxed">
          <p className="mb-2">
            Pada hari ini, <strong>{bastNarrative.hari}</strong> tanggal <strong>{bastNarrative.tanggal}</strong> bulan <strong>{bastNarrative.bulan}</strong> tahun <strong>{bastNarrative.tahun}</strong> , sesuai dengan:
          </p>
          <div className="ml-2 sm:ml-4 space-y-1">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
              <span className="sm:col-span-4 font-medium text-slate-800">Nomor Surat Pemesanan</span>
              <span className="sm:col-span-8">: {bastScope === 'SINGLE' ? (activeTrx?.nomorTransaksi || activeTrx?.nomorBukti || '-') : `SP-REV/${schoolProfile.tahunAnggaran}`}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
              <span className="sm:col-span-4 font-medium text-slate-800">Tanggal</span>
              <span className="sm:col-span-8">: {bastScope === 'SINGLE' && activeTrx ? formatDateIndo(activeTrx.tanggalTransaksi) : formatDateIndo(signingDate)}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
              <span className="sm:col-span-4 font-medium text-slate-800">Nama pekerjaan</span>
              <span className="sm:col-span-8">: {bastScope === 'SINGLE' ? (activeTrx?.uraianBelanja || schoolProfile.namaProgram) : schoolProfile.namaProgram}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
              <span className="sm:col-span-4 font-medium text-slate-800">Tahun</span>
              <span className="sm:col-span-8">: {schoolProfile.tahunAnggaran || '2026'}</span>
            </div>
          </div>
        </div>

        {/* Yang bertandatangan di bawah ini (PIHAK PERTAMA & PIHAK KEDUA) */}
        <div className="mb-4 text-xs text-slate-900 leading-relaxed">
          <p className="mb-2 font-medium text-slate-900">Yang bertandatangan di bawah ini:</p>

          {/* 1. PIHAK PERTAMA */}
          <div className="ml-1 sm:ml-2 mb-3">
            <div className="flex items-start gap-2">
              <span className="font-semibold text-slate-900">1.</span>
              <div className="flex-1 space-y-1">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
                  <span className="sm:col-span-4 font-medium text-slate-800">Nama</span>
                  <span className="sm:col-span-8 font-semibold text-slate-950">: {bastScope === 'SINGLE' ? (activeVendor?.namaPemilik || activeTrx?.namaVendor) : (schoolProfile.namaPpk || 'LALU SUHERMAN')}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
                  <span className="sm:col-span-4 font-medium text-slate-800">Jabatan</span>
                  <span className="sm:col-span-8">: {bastScope === 'SINGLE' ? 'Pemilik / Pimpinan' : 'Ketua Pelaksana Revitalisasi'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
                  <span className="sm:col-span-4 font-medium text-slate-800">Nama Penyedia</span>
                  <span className="sm:col-span-8 font-semibold text-slate-950">: {bastScope === 'SINGLE' ? activeTrx?.namaVendor : `Tim Pelaksana ${schoolProfile.namaSekolah}`}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
                  <span className="sm:col-span-4 font-medium text-slate-800">Alamat Penyedia</span>
                  <span className="sm:col-span-8">: {bastScope === 'SINGLE' ? (activeTrx?.alamatVendor || activeVendor?.alamat || '-') : schoolProfile.alamat}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
                  <span className="sm:col-span-4 font-medium text-slate-800">No. Telepon</span>
                  <span className="sm:col-span-8 font-mono">: {bastScope === 'SINGLE' ? (activeVendor?.noHp || '-') : (schoolProfile.noTelp || '-')}</span>
                </div>
                <div className="pt-0.5 text-slate-800">
                  Sebagai pihak yang menyerahkan, selanjutnya disebut <strong>PIHAK PERTAMA</strong>
                </div>
              </div>
            </div>
          </div>

          {/* 2. PIHAK KEDUA */}
          <div className="ml-1 sm:ml-2 mb-3">
            <div className="flex items-start gap-2">
              <span className="font-semibold text-slate-900">2.</span>
              <div className="flex-1 space-y-1">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
                  <span className="sm:col-span-4 font-medium text-slate-800">Nama</span>
                  <span className="sm:col-span-8 font-semibold text-slate-950">: {schoolProfile.namaKepalaSekolah}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
                  <span className="sm:col-span-4 font-medium text-slate-800">Jabatan</span>
                  <span className="sm:col-span-8">: Kepala {schoolProfile.namaSekolah}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
                  <span className="sm:col-span-4 font-medium text-slate-800">Nama Satuan Pendidikan</span>
                  <span className="sm:col-span-8 font-semibold text-slate-950">: {schoolProfile.namaSekolah}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
                  <span className="sm:col-span-4 font-medium text-slate-800">Alamat Satuan Pendidikan</span>
                  <span className="sm:col-span-8">: {schoolProfile.alamat}, {schoolProfile.desaKelurahan}, {schoolProfile.kecamatan}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
                  <span className="sm:col-span-4 font-medium text-slate-800">No. Telepon</span>
                  <span className="sm:col-span-8 font-mono">: {schoolProfile.noTelp || '-'}</span>
                </div>
                <div className="pt-0.5 text-slate-800">
                  Sebagai pihak yang menerima, selanjutnya disebut <strong>PIHAK KEDUA</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pernyataan Serah Terima */}
        <p className="mb-3 text-xs text-justify leading-relaxed text-slate-900">
          PIHAK PERTAMA menyerahkan hasil pekerjaan <strong>{bastScope === 'SINGLE' ? (activeTrx?.uraianBelanja || schoolProfile.namaProgram) : schoolProfile.namaProgram}</strong> kepada PIHAK KEDUA, dan PIHAK KEDUA telah menerima hasil pekerjaan tersebut dalam jumlah yang lengkap dan kondisi yang baik sesuai dengan rincian berikut:
        </p>

        {/* Tabel Rincian Barang Sesuai Kolom Gambar Referensi */}
        <div className="mb-4 border border-slate-950 overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 text-slate-950 font-bold border-b border-slate-950 text-center">
              <tr>
                <th className="py-2 px-2 w-10 border-r border-slate-950">No</th>
                <th className="py-2 px-3 border-r border-slate-950 text-left">Nama Barang/Jasa</th>
                <th className="py-2 px-3 w-36 border-r border-slate-950">Jumlah Diserahkan</th>
                <th className="py-2 px-3 w-36 border-r border-slate-950">Jumlah Diterima</th>
                <th className="py-2 px-3 w-32">Kondisi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400">
              {bastScope === 'SINGLE' && activeTrx?.items && activeTrx.items.length > 0 ? (
                activeTrx.items.map((item, idx) => (
                  <tr key={item.id} className="text-slate-950">
                    <td className="py-2 px-2 text-center border-r border-slate-950 font-mono">{idx + 1}</td>
                    <td className="py-2 px-3 border-r border-slate-950 font-medium">{item.uraian}</td>
                    <td className="py-2 px-3 text-center border-r border-slate-950 font-mono">{item.volume} {item.satuan}</td>
                    <td className="py-2 px-3 text-center border-r border-slate-950 font-mono">{item.volume} {item.satuan}</td>
                    <td className="py-2 px-3 text-center font-medium">Baik</td>
                  </tr>
                ))
              ) : bastScope === 'SINGLE' && activeTrx ? (
                <tr className="text-slate-950">
                  <td className="py-2 px-2 text-center border-r border-slate-950 font-mono">1</td>
                  <td className="py-2 px-3 border-r border-slate-950 font-medium">{activeTrx.uraianBelanja}</td>
                  <td className="py-2 px-3 text-center border-r border-slate-950 font-mono">1 Paket</td>
                  <td className="py-2 px-3 text-center border-r border-slate-950 font-mono">1 Paket</td>
                  <td className="py-2 px-3 text-center font-medium">Baik</td>
                </tr>
              ) : (
                activities.map((act, idx) => (
                  <tr key={act.id} className="text-slate-950">
                    <td className="py-2 px-2 text-center border-r border-slate-950 font-mono">{idx + 1}</td>
                    <td className="py-2 px-3 border-r border-slate-950 font-medium">{act.nama}</td>
                    <td className="py-2 px-3 text-center border-r border-slate-950 font-mono">1 Paket</td>
                    <td className="py-2 px-3 text-center border-r border-slate-950 font-mono">1 Paket</td>
                    <td className="py-2 px-3 text-center font-medium">Baik</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Paragraf Penutup Sesuai Gambar Referensi */}
        <div className="mb-6 space-y-2.5 text-xs text-justify leading-relaxed text-slate-900">
          <p>
            Berita Acara Serah Terima ini berfungsi sebagai bukti serah terima hasil pekerjaan kepada PIHAK KEDUA, untuk selanjutnya dicatat pada buku penerimaan barang Satuan Pendidikan.
          </p>
          <p>
            Demikian Berita Acara Serah Terima ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana seharusnya.
          </p>
        </div>

        {/* Kolom Tanda Tangan Sesuai Gambar Referensi */}
        <div className="print-signature-block text-xs mt-6">
          {/* Tanggal & Lokasi */}
          <div className="text-right text-[11px] text-slate-700 mb-3">
            {signingPlace}, {formatDateIndo(signingDate)}
          </div>

          {/* Baris Atas: PIHAK KEDUA (kiri) & PIHAK PERTAMA (kanan) */}
          <div className="print-signature-grid grid grid-cols-2 gap-8 text-center">
            {/* PIHAK KEDUA (Kepala Satuan Pendidikan) */}
            <div className="flex flex-col justify-between h-36">
              <div>
                <div className="font-bold text-slate-950 uppercase tracking-wide">PIHAK KEDUA</div>
                <div className="text-[11px] text-slate-600 mt-0.5">Kepala Satuan Pendidikan</div>
              </div>
              <div>
                <div className="font-bold underline text-slate-950 uppercase">
                  {schoolProfile.namaKepalaSekolah}
                </div>
                <div className="text-[11px] text-slate-700 font-mono mt-0.5">
                  NIP. {schoolProfile.nipKepalaSekolah || '-'}
                </div>
              </div>
            </div>

            {/* PIHAK PERTAMA (Penyedia) */}
            <div className="flex flex-col justify-between h-36">
              <div>
                <div className="font-bold text-slate-950 uppercase tracking-wide">PIHAK PERTAMA</div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  {bastScope === 'SINGLE' ? (activeTrx?.namaVendor || '-') : `Tim Pelaksana ${schoolProfile.namaSekolah}`}
                </div>
              </div>
              <div className="relative">
                {(forceMaterai || (activeTrx && activeTrx.totalNetto >= 5000000)) && (
                  <div className="materai-box inline-block border border-dashed border-slate-500 text-[8px] text-slate-500 px-2 py-0.5 rounded mb-1">
                    Materai Rp 10.000
                  </div>
                )}
                <div className="font-bold underline text-slate-950 uppercase">
                  {bastScope === 'SINGLE' ? (activeVendor?.namaPemilik || activeTrx?.namaVendor) : (schoolProfile.namaPpk || 'LALU SUHERMAN')}
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  {bastScope === 'SINGLE' ? 'Penyedia Barang / Jasa' : 'Ketua Tim Pelaksana'}
                </div>
              </div>
            </div>
          </div>

          {/* Baris Bawah: Berdasarkan Mode Tanda Tangan */}
          {bastSignatureMode === '3_PARTIES' && (
            <div className="mt-8 flex flex-col items-center text-center">
              <div className="flex flex-col justify-between h-36 w-72 text-center">
                <div>
                  <div className="font-bold text-slate-950 uppercase tracking-wide">PEMERIKSA BARANG</div>
                  <div className="text-[11px] text-slate-600 mt-0.5">Tim Pelaksana / Pemeriksa</div>
                </div>
                <div>
                  <div className="font-bold underline text-slate-950 uppercase">
                    {bastInspectorName || schoolProfile.namaKetuaP2sp || schoolProfile.namaPpk || 'Lalu Dedi Kurniawan'}
                  </div>
                  <div className="text-[11px] text-slate-700 font-mono mt-0.5">
                    {schoolProfile.nipKetuaP2sp && schoolProfile.nipKetuaP2sp !== '-' ? `NIP. ${schoolProfile.nipKetuaP2sp}` : 'Ketua P2SP'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {bastSignatureMode === '4_PARTIES' && (
            <div className="mt-8 print-signature-grid grid grid-cols-2 gap-8 text-center">
              {/* Tim Pemeriksa / Pelaksana */}
              <div className="flex flex-col justify-between h-36 text-center">
                <div>
                  <div className="font-bold text-slate-950 uppercase tracking-wide">PEMERIKSA BARANG</div>
                  <div className="text-[11px] text-slate-600 mt-0.5">Tim Pelaksana Revitalisasi</div>
                </div>
                <div>
                  <div className="font-bold underline text-slate-950 uppercase">
                    {bastInspectorName || schoolProfile.namaKetuaP2sp || schoolProfile.namaPpk || 'Lalu Dedi Kurniawan'}
                  </div>
                  <div className="text-[11px] text-slate-700 font-mono mt-0.5">
                    {schoolProfile.nipKetuaP2sp && schoolProfile.nipKetuaP2sp !== '-' ? `NIP. ${schoolProfile.nipKetuaP2sp}` : 'Ketua P2SP'}
                  </div>
                </div>
              </div>

              {/* Bendahara Pengeluaran */}
              <div className="flex flex-col justify-between h-36 text-center">
                <div>
                  <div className="font-bold text-slate-950 uppercase tracking-wide">BENDAHARA PENGELUARAN</div>
                  <div className="text-[11px] text-slate-600 mt-0.5">Satuan Pendidikan</div>
                </div>
                <div>
                  <div className="font-bold underline text-slate-950 uppercase">
                    {schoolProfile.namaBendahara}
                  </div>
                  <div className="text-[11px] text-slate-700 font-mono mt-0.5">
                    NIP. {schoolProfile.nipBendahara || '-'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Action Bar inside sheet (Hidden on print) */}
        {showActionToolbar && (
          <div className="print:hidden mt-8 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-lg">
            <div className="text-xs text-slate-600">
              Dokumen BAST sudah siap dicetak. Pastikan menggunakan ukuran kertas <strong>A4</strong>.
            </div>
            <div className="flex items-center gap-2">
              {onBackToDashboard && (
                <button
                  type="button"
                  onClick={onBackToDashboard}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-300 transition-colors shadow-2xs"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Kembali ke Menu Awal</span>
                </button>
              )}
              {onExportExcel && (
                <button
                  type="button"
                  onClick={onExportExcel}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-xs font-semibold border border-emerald-300 transition-colors shadow-2xs"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Unduh Excel BAST</span>
                </button>
              )}
              <button
                type="button"
                onClick={handlePrintClick}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold shadow-md transition-all active:scale-95"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak BAST Sekarang (A4)</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
