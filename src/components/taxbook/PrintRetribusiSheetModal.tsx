import React, { useRef } from 'react';
import { Printer, FileSpreadsheet, X, CheckCircle2, Landmark, MapPin, Building, ShieldCheck, Download } from 'lucide-react';
import { SchoolProfile, Vendor } from '../../types';
import { MblbMaterialItem, SDN_1_MEDAS_LOCATION_INFO, MBLB_REGULATION_INFO } from '../../data/mblbLombokTengah';
import { formatRupiah, formatDateIndo } from '../../utils/formatters';
import { terbilang } from '../../utils/terbilang';
import { KopSurat } from '../common/KopSurat';
import * as XLSX from 'xlsx';

export interface RetribusiCalcItem {
  material: MblbMaterialItem;
  volume: number;
  hargaStandar: number;
  tarifPersen: number;
  tarifPerSatuan: number;
  dpp: number;
  nilaiPajak: number;
  keterangan?: string;
}

interface PrintRetribusiSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  schoolProfile: SchoolProfile;
  calcItems: RetribusiCalcItem[];
  selectedVendor?: Vendor | null;
  nomorBukti?: string;
  tanggalDokumen?: string;
  uraianKegiatan?: string;
}

export const PrintRetribusiSheetModal: React.FC<PrintRetribusiSheetModalProps> = ({
  isOpen,
  onClose,
  schoolProfile,
  calcItems,
  selectedVendor,
  nomorBukti = 'MBLB/REV-SDN1MEDAS/2026/01',
  tanggalDokumen = new Date().toISOString().slice(0, 10),
  uraianKegiatan = 'Pengadaan Material Pasir, Batu Kali & Tanah Uruq Revitalisasi Gedung Sekolah',
}) => {
  const printContentRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const totalDpp = calcItems.reduce((acc, item) => acc + item.dpp, 0);
  const totalPajak = calcItems.reduce((acc, item) => acc + item.nilaiPajak, 0);

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();

    const data = calcItems.map((item, idx) => ({
      No: idx + 1,
      'Jenis Material MBLB': item.material.nama,
      Satuan: item.material.satuan,
      'Volume (Qty)': item.volume,
      'Harga Patokan Standar NTB (Rp)': item.hargaStandar,
      'Dasar Pengenaan Pajak / DPP (Rp)': item.dpp,
      'Tarif Pajak Retribusi (%)': `${item.tarifPersen}%`,
      'Tarif per Satuan (Rp)': item.tarifPerSatuan,
      'Pajak Retribusi MBLB (Rp)': item.nilaiPajak,
      Keterangan: item.keterangan || item.material.keterangan || '-',
    }));

    // Summary row
    data.push({
      No: '' as any,
      'Jenis Material MBLB': 'TOTAL PAJAK RETRIBUSI MBLB',
      Satuan: '' as any,
      'Volume (Qty)': '' as any,
      'Harga Patokan Standar NTB (Rp)': '' as any,
      'Dasar Pengenaan Pajak / DPP (Rp)': totalDpp,
      'Tarif Pajak Retribusi (%)': '20%',
      'Tarif per Satuan (Rp)': '' as any,
      'Pajak Retribusi MBLB (Rp)': totalPajak,
      Keterangan: `Terbilang: ${terbilang(totalPajak)} Rupiah`,
    });

    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Lembar Retribusi MBLB');
    XLSX.writeFile(wb, `Lembar_Retribusi_MBLB_${schoolProfile.namaSekolah.replace(/\s+/g, '_')}_2026.xlsx`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/80 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:static print:inset-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[96vh] flex flex-col overflow-hidden border border-slate-200 print:shadow-none print:border-none print:max-w-none print:w-full print:max-h-none print:rounded-none">
        {/* Sticky Header Bar (Hidden in Print) */}
        <div className="print:hidden px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold">
              <Landmark className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Lembar Perhitungan Pajak Retribusi Daerah MBLB</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-800 text-emerald-200 border border-emerald-600">
                  Kab. Lombok Tengah
                </span>
              </h2>
              <p className="text-[11px] text-slate-300">
                SD NEGERI 1 MEDAS · Dusun Bagu Dasan, Kec. Pringgarata · SK Gub NTB No. 500.10.25.7-631 Th 2024
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors border border-emerald-600 shadow-2xs"
              title="Unduh Excel (.xlsx)"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Unduh Excel</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
              title="Cetak Dokumen (A4)"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak A4 / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors ml-1"
              title="Tutup Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Sheet Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-100 print:p-0 print:bg-white print:overflow-visible">
          <div
            ref={printContentRef}
            className="bg-white max-w-[210mm] mx-auto p-6 sm:p-10 shadow-lg border border-slate-300 text-slate-900 text-xs font-sans leading-relaxed print:shadow-none print:border-none print:p-6 print:max-w-none"
          >
            {/* Kop Surat Resmi */}
            <KopSurat
              schoolProfile={schoolProfile}
              documentTitle="LEMBAR PERHITUNGAN PAJAK RETRIBUSI DAERAH"
              documentSubtitle="MINERAL BUKAN LOGAM DAN BATUAN (MBLB / GALIAN C)"
            />

            {/* Document Metadata Box */}
            <div className="mb-5 grid grid-cols-2 gap-4 p-3 bg-slate-50 border border-slate-300 rounded-lg text-[11px]">
              <div className="space-y-1">
                <div className="flex">
                  <span className="w-32 text-slate-500">Nomor Dokumen</span>
                  <span className="font-mono font-bold text-slate-900">: {nomorBukti}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-500">Tanggal Perhitungan</span>
                  <span className="font-semibold text-slate-800">: {formatDateIndo(tanggalDokumen)}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-500">Satuan Pendidikan</span>
                  <span className="font-bold text-slate-900">: {schoolProfile.namaSekolah}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-500">NPSN / Desa / Dusun</span>
                  <span className="text-slate-800">: {schoolProfile.npsn} · {schoolProfile.desaKelurahan} ({schoolProfile.alamat})</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-500">Kecamatan / Kab.</span>
                  <span className="font-semibold text-slate-900">: {schoolProfile.kecamatan}, {schoolProfile.kabupatenKota}</span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex">
                  <span className="w-32 text-slate-500">Nama Penyedia / Toko</span>
                  <span className="font-bold text-slate-900">: {selectedVendor?.namaToko || 'Penyedia Material Galian C'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-500">NPWP / NIK Penyedia</span>
                  <span className="font-mono text-slate-800">: {selectedVendor?.npwpNik || '-'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-500">Kegiatan Revitalisasi</span>
                  <span className="text-slate-800">: {uraianKegiatan}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-500">Dasar Regulasi NTB</span>
                  <span className="font-semibold text-emerald-800">: SK Gubernur NTB No. 500.10.25.7-631 Th 2024</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-500">Tarif Pajak Daerah</span>
                  <span className="font-bold text-purple-900">: 20% dari Nilai Standar Patokan</span>
                </div>
              </div>
            </div>

            {/* Table of MBLB Materials and Calculations */}
            <div className="mb-4">
              <table className="w-full text-left border-collapse border border-slate-400 text-[11px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-900 font-bold border-b border-slate-400">
                    <th className="p-2 border-r border-slate-400 text-center w-8">No</th>
                    <th className="p-2 border-r border-slate-400">Jenis Material MBLB (Galian C)</th>
                    <th className="p-2 border-r border-slate-400 text-center w-14">Satuan</th>
                    <th className="p-2 border-r border-slate-400 text-right w-16">Volume</th>
                    <th className="p-2 border-r border-slate-400 text-right">Harga Patokan (Rp)</th>
                    <th className="p-2 border-r border-slate-400 text-right">DPP (Rp)</th>
                    <th className="p-2 border-r border-slate-400 text-center w-14">Tarif (%)</th>
                    <th className="p-2 border-r border-slate-400 text-right">Tarif/Satuan (Rp)</th>
                    <th className="p-2 text-right">Pajak Retribusi (Rp)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300">
                  {calcItems.map((item, idx) => (
                    <tr key={item.material.id + idx} className="hover:bg-slate-50">
                      <td className="p-2 border-r border-slate-300 text-center font-mono">{idx + 1}</td>
                      <td className="p-2 border-r border-slate-300 font-semibold text-slate-900">
                        {item.material.nama}
                        {item.keterangan && (
                          <span className="block text-[10px] text-slate-500 font-normal">{item.keterangan}</span>
                        )}
                      </td>
                      <td className="p-2 border-r border-slate-300 text-center font-mono">{item.material.satuan}</td>
                      <td className="p-2 border-r border-slate-300 text-right font-mono font-semibold">
                        {item.volume.toLocaleString('id-ID')}
                      </td>
                      <td className="p-2 border-r border-slate-300 text-right font-mono">
                        {formatRupiah(item.hargaStandar, false)}
                      </td>
                      <td className="p-2 border-r border-slate-300 text-right font-mono font-medium">
                        {formatRupiah(item.dpp, false)}
                      </td>
                      <td className="p-2 border-r border-slate-300 text-center font-mono font-semibold text-purple-900">
                        {item.tarifPersen}%
                      </td>
                      <td className="p-2 border-r border-slate-300 text-right font-mono text-slate-700">
                        {formatRupiah(item.tarifPerSatuan, false)}
                      </td>
                      <td className="p-2 text-right font-mono font-bold text-slate-900">
                        {formatRupiah(item.nilaiPajak, false)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-100 font-bold border-t-2 border-slate-400 text-slate-900">
                    <td colSpan={5} className="p-2 border-r border-slate-400 text-right uppercase">
                      Total Dasar Pengenaan Pajak (DPP) & Total Retribusi:
                    </td>
                    <td className="p-2 border-r border-slate-400 text-right font-mono text-slate-900">
                      {formatRupiah(totalDpp, false)}
                    </td>
                    <td colSpan={2} className="p-2 border-r border-slate-400 text-center font-mono">
                      20%
                    </td>
                    <td className="p-2 text-right font-mono font-bold text-base text-emerald-900">
                      {formatRupiah(totalPajak)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Terbilang Box */}
            <div className="mb-5 p-3 bg-emerald-50/70 border border-emerald-300 rounded-lg text-[11px]">
              <span className="font-bold text-emerald-900">Terbilang Pajak Retribusi: </span>
              <span className="italic text-emerald-950 font-semibold">
                "{terbilang(totalPajak)} Rupiah"
              </span>
            </div>

            {/* Legal Notice & Payment Information */}
            <div className="mb-6 p-3 bg-slate-50 border border-slate-300 rounded-lg text-[10px] text-slate-600 leading-normal space-y-1">
              <div className="font-bold text-slate-800 uppercase flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span>Ketentuan Pemotongan & Penyetoran Pajak Retribusi Daerah MBLB:</span>
              </div>
              <p>
                1. Berdasarkan Keputusan Gubernur Nusa Tenggara Barat Nomor 500.10.25.7-631 Tahun 2024 dan Perda Kabupaten Lombok Tengah, pengadaan bahan galian golongan C / Mineral Bukan Logam dan Batuan (MBLB) seperti pasir pasang, pasir uruq, batu kali, kerikil cor, dan tanah uruq untuk pembangunan revitalisasi sekolah dikenakan Pajak Daerah sebesar 20% dari nilai standar patokan resmi per satuan.
              </p>
              <p>
                2. Pemotongan pajak retribusi ini dilakukan langsung oleh Bendahara Revitalisasi {schoolProfile.namaSekolah} pada saat pembayaran kepada penyedia, dan disetorkan ke Kas Daerah Pemerintah Kabupaten Lombok Tengah melalui Bank NTB Syariah / BAPENDA Lombok Tengah menggunakan kode billing / Surat Ketetapan Pajak Daerah (SKPD/e-PBB/MBLB).
              </p>
            </div>

            {/* Signature Block */}
            <div className="print-signature-block print-signature-grid grid grid-cols-3 gap-4 text-center text-[11px] pt-4 break-inside-avoid">
              <div>
                <div className="text-slate-500">Penyedia / Toko Material,</div>
                <div className="font-semibold text-slate-800 mt-0.5">{selectedVendor?.namaToko || 'UD Mitra Bangunan Medas'}</div>
                <div className="h-16 flex items-end justify-center">
                  <div className="border-b border-slate-900 w-36 pb-0.5 font-bold text-slate-900">
                    {selectedVendor?.namaPemilik || '( ........................................ )'}
                  </div>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">Pemilik / Rekanan</div>
              </div>

              <div>
                <div className="text-slate-500">Lombok Tengah, {formatDateIndo(tanggalDokumen)}</div>
                <div className="font-semibold text-slate-800 mt-0.5">Bendahara Revitalisasi,</div>
                <div className="h-16 flex items-end justify-center">
                  <div className="border-b border-slate-900 w-36 pb-0.5 font-bold text-slate-900">
                    {schoolProfile.namaBendahara}
                  </div>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">NIP. {schoolProfile.nipBendahara}</div>
              </div>

              <div>
                <div className="text-slate-500">Mengetahui,</div>
                <div className="font-semibold text-slate-800 mt-0.5">Kepala {schoolProfile.namaSekolah}</div>
                <div className="h-16 flex items-end justify-center">
                  <div className="border-b border-slate-900 w-36 pb-0.5 font-bold text-slate-900">
                    {schoolProfile.namaKepalaSekolah}
                  </div>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">NIP. {schoolProfile.nipKepalaSekolah}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
