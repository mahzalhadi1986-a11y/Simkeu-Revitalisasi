import React, { useState } from 'react';
import { Printer, FileSpreadsheet, LayoutDashboard, ClipboardCheck, Edit3 } from 'lucide-react';
import { SchoolProfile, Transaction, Vendor, ActivityProject } from '../../types';
import { formatDateIndo } from '../../utils/formatters';
import { KopSurat } from './KopSurat';

interface ItemInspectionState {
  spesifikasi: string; // 'Sesuai' | 'Belum Sesuai'
  kondisi: string; // 'Baik' | 'Rusak'
}

interface PemeriksaanBarangDocumentPreviewProps {
  schoolProfile: SchoolProfile;
  activeTrx: Transaction | null;
  activeVendor: Vendor | null;
  activities?: ActivityProject[];
  resolvedShpNumber: string;
  shpNarrative: {
    hari: string;
    tanggal: string;
    bulan: string;
    tahun: string;
  };
  nomorSuratPesanan?: string;
  namaPekerjaan?: string;
  pemeriksaNama?: string;
  pemeriksaNip?: string;
  pemeriksaJabatan?: string;
  signingDate?: string;
  signingPlace?: string;
  includeKop?: boolean;
  onPrint?: () => void;
  onExportExcel?: () => void;
  onBackToDashboard?: () => void;
  showActionToolbar?: boolean;
}

export const PemeriksaanBarangDocumentPreview: React.FC<PemeriksaanBarangDocumentPreviewProps> = ({
  schoolProfile,
  activeTrx,
  activeVendor,
  resolvedShpNumber,
  shpNarrative,
  nomorSuratPesanan,
  namaPekerjaan,
  pemeriksaNama,
  pemeriksaNip,
  pemeriksaJabatan = 'Ketua Tim Pemeriksa Hasil Pekerjaan / P2SP',
  signingDate,
  signingPlace,
  includeKop = true,
  onPrint,
  onExportExcel,
  onBackToDashboard,
  showActionToolbar = true,
}) => {
  // Inspeksi status per item
  const [inspectionItems, setInspectionItems] = useState<Record<string, ItemInspectionState>>(() => {
    const map: Record<string, ItemInspectionState> = {};
    if (activeTrx?.items) {
      activeTrx.items.forEach((item) => {
        map[item.id] = { spesifikasi: 'Sesuai', kondisi: 'Baik' };
      });
    }
    return map;
  });

  // Local editable overrides
  const [editablePemeriksa, setEditablePemeriksa] = useState(
    pemeriksaNama || schoolProfile.namaKetuaP2sp || 'Lalu Dedi Kurniawan'
  );
  const [editablePemeriksaNip, setEditablePemeriksaNip] = useState(
    pemeriksaNip || (schoolProfile.nipKetuaP2sp && schoolProfile.nipKetuaP2sp !== '-' ? schoolProfile.nipKetuaP2sp : '-')
  );
  const [editableJabatan, setEditableJabatan] = useState(pemeriksaJabatan);

  const effectiveNomorPesanan =
    nomorSuratPesanan ||
    activeTrx?.nomorFakturNota ||
    activeTrx?.nomorTransaksi ||
    `SP/001/REV/${schoolProfile.tahunAnggaran || '2026'}`;

  const effectiveNamaPekerjaan =
    namaPekerjaan ||
    activeTrx?.uraianBelanja ||
    schoolProfile.namaProgram ||
    'Pengadaan Bahan Bangunan & Material Revitalisasi';

  const effectivePlace = signingPlace || schoolProfile.desaKelurahan.split(',')[0] || 'Lombok Tengah';
  const effectiveDate = signingDate || (activeTrx ? activeTrx.tanggalTransaksi : new Date().toISOString().slice(0, 10));

  const handlePrintClick = () => {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  };

  const handleToggleSpec = (itemId: string) => {
    setInspectionItems((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        spesifikasi: prev[itemId]?.spesifikasi === 'Sesuai' ? 'Belum Sesuai' : 'Sesuai',
      },
    }));
  };

  const handleToggleCondition = (itemId: string) => {
    setInspectionItems((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        kondisi: prev[itemId]?.kondisi === 'Baik' ? 'Rusak' : 'Baik',
      },
    }));
  };

  return (
    <div className="w-full">
      {/* Top Action Toolbar (Hidden in Print) */}
      {showActionToolbar && (
        <div className="print:hidden mb-4 p-3.5 sm:p-4 bg-slate-900 text-white rounded-xl border border-slate-700 shadow-md flex flex-wrap items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center text-white shrink-0 shadow-xs">
              <ClipboardCheck className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-2 flex-wrap">
                <span>Pratinjau Surat Hasil Pemeriksaan Barang</span>
                <span className="text-[10px] bg-teal-950 text-teal-300 border border-teal-700/60 px-2 py-0.5 rounded font-mono font-bold">
                  Format Berita Acara Pemeriksaan
                </span>
              </div>
              <div className="text-[11px] text-slate-300">
                Sesuai format baku pemeriksaan hasil pekerjaan/barang · Siap cetak A4 atau unduh Excel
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

            {onExportExcel && (
              <button
                type="button"
                onClick={onExportExcel}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold border border-emerald-600 transition-colors shadow-2xs"
                title="Unduh Data Surat Hasil Pemeriksaan sebagai Dokumen Excel (.xlsx)"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-300" />
                <span>Unduh Excel</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrintClick}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg transition-all active:scale-95"
              title="Cetak Surat Hasil Pemeriksaan Sekarang (A4 / Simpan PDF)"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Hasil Pemeriksaan (A4)</span>
            </button>
          </div>
        </div>
      )}

      {/* Printable Sheet Card (A4 Standar Sesuai Format Gambar) */}
      <div className="p-8 sm:p-10 text-slate-900 text-xs leading-relaxed bg-white shp-page-card kwitansi-print-card max-w-4xl mx-auto font-sans border border-slate-200 rounded-xl shadow-xs print:border-none print:shadow-none print:p-0 print:m-0 print:w-full print:max-w-none">
        {/* Kop Surat Resmi */}
        {includeKop && <KopSurat schoolProfile={schoolProfile} />}

        {/* Judul & Nomor Dokumen Sesuai Format Gambar */}
        <div className="text-center mb-6">
          <h2 className="text-base sm:text-lg font-extrabold tracking-wider uppercase text-slate-950 font-serif">
            SURAT HASIL PEMERIKSAAN
          </h2>
          <div className="text-xs font-semibold text-slate-900 mt-0.5">
            No. <span className="underline font-mono">{resolvedShpNumber}</span>
          </div>
        </div>

        {/* Paragraf Pembuka: Pada hari ini, tanggal ... bulan ... tahun ..., sesuai dengan: */}
        <div className="mb-4 text-xs text-slate-900 leading-relaxed">
          <p className="mb-2">
            Pada hari ini, <strong>{shpNarrative.hari}</strong> tanggal <strong>{shpNarrative.tanggal}</strong> bulan <strong>{shpNarrative.bulan}</strong> tahun <strong>{shpNarrative.tahun}</strong> , sesuai dengan:
          </p>
          <div className="ml-2 sm:ml-4 space-y-1">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
              <span className="sm:col-span-4 font-medium text-slate-800">Nomor Surat Pemesanan</span>
              <span className="sm:col-span-8">: <span className="font-mono">{effectiveNomorPesanan}</span></span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
              <span className="sm:col-span-4 font-medium text-slate-800">Tanggal</span>
              <span className="sm:col-span-8">: {formatDateIndo(effectiveDate)}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
              <span className="sm:col-span-4 font-medium text-slate-800">Nama pekerjaan</span>
              <span className="sm:col-span-8">: {effectiveNamaPekerjaan}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
              <span className="sm:col-span-4 font-medium text-slate-800">Tahun</span>
              <span className="sm:col-span-8">: {schoolProfile.tahunAnggaran || '2026'}</span>
            </div>
          </div>
        </div>

        {/* Yang bertandatangan di bawah ini: */}
        <div className="mb-4 text-xs text-slate-900 leading-relaxed">
          <p className="mb-2 font-medium text-slate-900">Yang bertandatangan di bawah ini:</p>
          <div className="ml-2 sm:ml-4 space-y-1">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
              <span className="sm:col-span-4 font-medium text-slate-800">Nama</span>
              <span className="sm:col-span-8 font-semibold text-slate-950">: {editablePemeriksa}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
              <span className="sm:col-span-4 font-medium text-slate-800">Jabatan</span>
              <span className="sm:col-span-8">: {editableJabatan}</span>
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
          </div>
        </div>

        {/* Kalimat Penghubung Sesuai Gambar */}
        <p className="mb-3 text-xs text-justify leading-relaxed text-slate-900">
          Telah melakukan pemeriksaan terhadap hasil pekerjaan sesuai surat pemesanan dimaksud dengan rincian sebagai berikut:
        </p>

        {/* Tabel Pemeriksaan Barang: No | Nama Barang/Jasa | Jumlah | Spesifikasi | Kondisi */}
        <div className="mb-4 border border-slate-950 overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 text-slate-950 font-bold border-b border-slate-950 text-center">
              <tr>
                <th className="py-2.5 px-2 w-10 border-r border-slate-950">No</th>
                <th className="py-2.5 px-3 border-r border-slate-950 text-left">Nama Barang/Jasa</th>
                <th className="py-2.5 px-3 w-32 border-r border-slate-950 text-center">Jumlah</th>
                <th className="py-2.5 px-3 w-40 border-r border-slate-950 text-center">Spesifikasi</th>
                <th className="py-2.5 px-3 w-32 text-center">Kondisi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400">
              {activeTrx?.items && activeTrx.items.length > 0 ? (
                activeTrx.items.map((item, idx) => {
                  const state = inspectionItems[item.id] || { spesifikasi: 'Sesuai', kondisi: 'Baik' };
                  return (
                    <tr key={item.id} className="text-slate-950">
                      <td className="py-2 px-2 text-center border-r border-slate-950 font-mono">
                        {idx + 1}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-950 font-medium">
                        {item.uraian}
                      </td>
                      <td className="py-2 px-3 text-center border-r border-slate-950 font-mono">
                        {item.volume} {item.satuan}
                      </td>
                      <td className="py-2 px-3 text-center border-r border-slate-950">
                        <span
                          onClick={() => handleToggleSpec(item.id)}
                          className="cursor-pointer select-none font-semibold text-slate-900 hover:text-emerald-700"
                          title="Klik untuk beralih Sesuai / Belum Sesuai"
                        >
                          {state.spesifikasi}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-center">
                        <span
                          onClick={() => handleToggleCondition(item.id)}
                          className="cursor-pointer select-none font-semibold text-slate-900 hover:text-emerald-700"
                          title="Klik untuk beralih Baik / Rusak"
                        >
                          {state.kondisi}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr className="text-slate-950">
                  <td className="py-2 px-2 text-center border-r border-slate-950 font-mono">1</td>
                  <td className="py-2 px-3 border-r border-slate-950 font-medium">
                    {effectiveNamaPekerjaan}
                  </td>
                  <td className="py-2 px-3 text-center border-r border-slate-950 font-mono">1 Paket</td>
                  <td className="py-2 px-3 text-center border-r border-slate-950 font-semibold">Sesuai</td>
                  <td className="py-2 px-3 text-center font-semibold">Baik</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Kalimat Penutup Sesuai Gambar */}
        <p className="mb-6 text-xs text-justify leading-relaxed text-slate-900">
          Demikian Surat Pemeriksaan Hasil Pekerjaan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana seharusnya.
        </p>

        {/* Tanggal & Tempat Dokumen (Kanan Atas Tanda Tangan) */}
        <div className="text-right text-xs text-slate-900 mb-2 mr-2">
          {effectivePlace}, {formatDateIndo(effectiveDate)}
        </div>

        {/* Blok Tanda Tangan Sesuai Posisi pada Gambar:
            PIHAK KEDUA (Kiri)  -  PIHAK PERTAMA (Kanan)
            PEMERIKSA BARANG (Tengah Bawah) */}
        <div className="print-signature-block space-y-6 pt-1 break-inside-avoid">
          {/* Baris Atas: PIHAK KEDUA & PIHAK PERTAMA */}
          <div className="print-signature-grid grid grid-cols-2 gap-8 text-center text-xs">
            {/* PIHAK KEDUA (Kepala Sekolah) */}
            <div>
              <div className="font-bold tracking-wider uppercase text-slate-950 mb-1">
                PIHAK KEDUA
              </div>
              <div className="text-[11px] text-slate-600">Kepala {schoolProfile.namaSekolah}</div>
              <div className="h-16 flex items-end justify-center">
                <div className="font-bold underline text-slate-950 uppercase">
                  {schoolProfile.namaKepalaSekolah}
                </div>
              </div>
              <div className="text-[11px] font-mono text-slate-700">
                NIP. {schoolProfile.nipKepalaSekolah}
              </div>
            </div>

            {/* PIHAK PERTAMA (Penyedia / Rekanan) */}
            <div>
              <div className="font-bold tracking-wider uppercase text-slate-950 mb-1">
                PIHAK PERTAMA
              </div>
              <div className="text-[11px] text-slate-600 truncate max-w-xs mx-auto">
                {activeVendor?.namaToko || activeTrx?.namaVendor || 'Penyedia / Toko'}
              </div>
              <div className="h-16 flex items-end justify-center">
                <div className="font-bold underline text-slate-950 uppercase">
                  {activeVendor?.namaPemilik || activeTrx?.namaVendor || '( ........................................ )'}
                </div>
              </div>
              <div className="text-[11px] text-slate-600">
                Penyedia / Rekanan
              </div>
            </div>
          </div>

          {/* Baris Bawah (Tengah): PEMERIKSA BARANG */}
          <div className="text-center pt-2">
            <div className="max-w-xs mx-auto">
              <div className="font-bold tracking-wider uppercase text-slate-950 mb-1">
                PEMERIKSA BARANG
              </div>
              <div className="text-[11px] text-slate-600">
                {editableJabatan}
              </div>
              <div className="h-16 flex items-end justify-center">
                <div className="font-bold underline text-slate-950 uppercase">
                  {editablePemeriksa}
                </div>
              </div>
              <div className="text-[11px] font-mono text-slate-700">
                {editablePemeriksaNip && editablePemeriksaNip !== '-' ? `NIP. ${editablePemeriksaNip}` : 'Tim Pemeriksa / P2SP'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
