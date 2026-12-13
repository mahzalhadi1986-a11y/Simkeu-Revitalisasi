import React, { useState, useMemo } from 'react';
import {
  Calculator,
  Briefcase,
  CheckCircle2,
  Copy,
  Printer,
  Sparkles,
  Info,
  ShieldCheck,
  Building,
  UserCheck,
  ArrowRight,
  FileText,
  DollarSign,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, formatDateShort, formatDateIndo } from '../../utils/formatters';
import { terbilang } from '../../utils/terbilang';
import { KopSurat } from '../common/KopSurat';

export const PphJasaCalculatorView: React.FC = () => {
  const {
    schoolProfile,
    vendors,
    showToast,
    setIsTrxModalOpen,
    taxSettings,
    setEditingTrx,
    taxPphSubTab,
    setTaxPphSubTab,
  } = useApp();

  // Mode: 'PERENCANA' (3%) vs 'PENGAWAS' (4%)
  const [jasaType, setJasaType] = useState<'PERENCANA' | 'PENGAWAS'>(taxPphSubTab || 'PERENCANA');

  // Sync with AppContext taxPphSubTab when it changes
  React.useEffect(() => {
    if (taxPphSubTab && taxPphSubTab !== jasaType) {
      handleSwitchMode(taxPphSubTab);
    }
  }, [taxPphSubTab]);

  // Nilai Bruto / DPP
  const [nilaiBruto, setNilaiBruto] = useState<number>(7500000);

  // Selected Vendor
  const [selectedVendorId, setSelectedVendorId] = useState<string>(() => {
    const v5 = vendors.find((v) => v.id === 'vnd-5');
    return v5 ? v5.id : vendors[0]?.id || '';
  });

  // Custom data
  const [nomorSpk, setNomorSpk] = useState('027/SPK-PERENCANA/SDN1MDS/2026');
  const [tanggalSpk, setTanggalSpk] = useState(() => new Date().toISOString().slice(0, 10));
  const [keteranganTugas, setKeteranganTugas] = useState(
    'Penyusunan Gambar Kerja (DED), Rencana Anggaran Biaya (RAB), dan Rencana Kerja & Syarat (RKS) Revitalisasi'
  );

  // Print sheet preview state
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Active Rate
  const tarifPersen = jasaType === 'PERENCANA' ? 3 : 4;

  // Selected vendor object
  const activeVendor = useMemo(() => {
    return vendors.find((v) => v.id === selectedVendorId) || vendors[0] || null;
  }, [vendors, selectedVendorId]);

  // Calculations
  const dpp = nilaiBruto;
  const nilaiPajak = Math.round(dpp * (tarifPersen / 100));
  const nilaiNetto = Math.max(0, dpp - nilaiPajak);

  // Quick preset buttons
  const presets = [
    { label: 'Rp 3 Juta', val: 3000000 },
    { label: 'Rp 5 Juta', val: 5000000 },
    { label: 'Rp 7,5 Juta', val: 7500000 },
    { label: 'Rp 10 Juta', val: 10000000 },
    { label: 'Rp 15 Juta', val: 15000000 },
  ];

  // Handle Switch Mode
  const handleSwitchMode = (type: 'PERENCANA' | 'PENGAWAS') => {
    setJasaType(type);
    setTaxPphSubTab(type);
    if (type === 'PERENCANA') {
      const v5 = vendors.find((v) => v.id === 'vnd-5' || /perencana/i.test(v.namaToko));
      if (v5) setSelectedVendorId(v5.id);
      setNomorSpk(`027/SPK-PERENCANA/SDN1MDS/${schoolProfile.tahunAnggaran || '2026'}`);
      setKeteranganTugas(
        'Penyusunan Gambar Kerja (DED), Rencana Anggaran Biaya (RAB), dan Rencana Kerja & Syarat (RKS) Revitalisasi'
      );
      if (nilaiBruto === 5000000) setNilaiBruto(7500000);
    } else {
      const v6 = vendors.find((v) => v.id === 'vnd-6' || /pengawas/i.test(v.namaToko));
      if (v6) setSelectedVendorId(v6.id);
      setNomorSpk(`027/SPK-PENGAWAS/SDN1MDS/${schoolProfile.tahunAnggaran || '2026'}`);
      setKeteranganTugas(
        'Pengawasan Teknis Berkala, Supervisi Lapangan, dan Opname Kemajuan Fisik Revitalisasi'
      );
      if (nilaiBruto === 7500000) setNilaiBruto(5000000);
    }
  };

  // Copy Calculation Summary
  const handleCopySummary = () => {
    const text = `PERHITUNGAN PAJAK PPH JASA ${jasaType === 'PERENCANA' ? 'PERENCANAAN (3%)' : 'PENGAWASAN (4%)'}
Program: Revitalisasi ${schoolProfile.namaSekolah} TA ${schoolProfile.tahunAnggaran}
Dasar Hukum: PP No. 9 Tahun 2022 (PPh Jasa Konstruksi)
Nomor SPK: ${nomorSpk}
Tanggal: ${formatDateIndo(tanggalSpk)}
Rekanan/Konsultan: ${activeVendor?.namaToko || '-'} (${activeVendor?.namaPemilik || '-'})
NPWP/NIK: ${activeVendor?.npwpNik || '-'}
Tugas Teknis: ${keteranganTugas}

Rincian Nilai:
1. Nilai Bruto / DPP: ${formatRupiah(dpp)}
2. Tarif Pajak: ${tarifPersen}% (${jasaType === 'PERENCANA' ? 'PPh Perencana' : 'PPh Pengawas'})
3. Potongan PPh (KAP 411128): ${formatRupiah(nilaiPajak)}
4. Nilai Netto Dibayarkan: ${formatRupiah(nilaiNetto)}
Terbilang: "${terbilang(nilaiNetto)} rupiah"`;

    navigator.clipboard.writeText(text);
    showToast(`Rincian perhitungan PPh ${jasaType === 'PERENCANA' ? 'Perencana 3%' : 'Pengawas 4%'} berhasil disalin ke clipboard`);
  };

  // Record into new transaction
  const handleRecordToTransaction = () => {
    setEditingTrx(null);
    setIsTrxModalOpen(true);
    showToast(
      `Silakan lengkapi transaksi jasa ${jasaType === 'PERENCANA' ? 'perencana (PPh 3%)' : 'pengawas (PPh 4%)'} pada formulir.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Hero Informational Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-5 rounded-2xl shadow-md border border-blue-700/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-400 text-slate-950 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-blue-950" />
              <span>Regulasi Perpajakan Jasa Konstruksi</span>
            </span>
            <span className="text-[11px] text-blue-200 font-medium">
              PP No. 9 Tahun 2022 & PMK Terkait
            </span>
            <span className="text-blue-300">·</span>
            <span className="text-[11px] text-blue-200 font-medium">
              KAP: 411128 / KJS: 409
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <span>Kalkulator & Panduan PPh Jasa Perencana (3%) dan Pengawas (4%)</span>
          </h2>
          <p className="text-xs text-blue-100 max-w-3xl leading-relaxed">
            Sesuai regulasi pelaksanaan swakelola/kontraktual revitalisasi satuan pendidikan, honorarium tenaga ahli perencanaan teknis dikenakan <strong>PPh Perencana sebesar 3%</strong> dan tenaga ahli pengawasan lapangan berkala dikenakan <strong>PPh Pengawas sebesar 4%</strong>.
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          <button
            type="button"
            onClick={handleRecordToTransaction}
            className="px-4 py-2.5 bg-blue-500 hover:bg-blue-400 text-slate-950 text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2"
          >
            <Briefcase className="w-4 h-4" />
            <span>Catat ke Transaksi Baru</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Two Columns Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Configurator & Inputs (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Service Role Switcher Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>1. Pilih Kategori Jasa Konsultansi</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Option 1: PPh Perencana 3% */}
              <button
                type="button"
                onClick={() => handleSwitchMode('PERENCANA')}
                className={`p-4 rounded-xl border text-left transition-all relative ${
                  jasaType === 'PERENCANA'
                    ? 'bg-blue-50/80 border-blue-500 shadow-sm ring-2 ring-blue-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="p-2 rounded-lg bg-blue-100 text-blue-700">
                    <FileText className="w-5 h-5" />
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold ${
                      jasaType === 'PERENCANA'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    PPh 3%
                  </span>
                </div>
                <div className="mt-3">
                  <h4 className="font-bold text-slate-900 text-sm">Konsultan Perencana</h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                    Penyusunan gambar kerja (DED), Rencana Anggaran Biaya (RAB), dan spesifikasi teknis (RKS) revitalisasi.
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-medium">Tarif Pajak:</span>
                  <span className="font-bold text-blue-700 font-mono">3% dari Bruto (DPP)</span>
                </div>
              </button>

              {/* Option 2: PPh Pengawas 4% */}
              <button
                type="button"
                onClick={() => handleSwitchMode('PENGAWAS')}
                className={`p-4 rounded-xl border text-left transition-all relative ${
                  jasaType === 'PENGAWAS'
                    ? 'bg-indigo-50/80 border-indigo-500 shadow-sm ring-2 ring-indigo-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="p-2 rounded-lg bg-indigo-100 text-indigo-700">
                    <Building className="w-5 h-5" />
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold ${
                      jasaType === 'PENGAWAS'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    PPh 4%
                  </span>
                </div>
                <div className="mt-3">
                  <h4 className="font-bold text-slate-900 text-sm">Konsultan Pengawas</h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                    Supervisi mutu lapangan, pengawasan konstruksi berkala, opname mingguan & verifikasi uji mutu beton.
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-medium">Tarif Pajak:</span>
                  <span className="font-bold text-indigo-700 font-mono">4% dari Bruto (DPP)</span>
                </div>
              </button>
            </div>
          </div>

          {/* Nilai Kontrak & SPK Inputs */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              <span>2. Nilai Honorarium / Kontrak SPK (Dasar Pengenaan Pajak)</span>
            </h3>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Nilai Kontrak Bruto (DPP):
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 font-bold text-slate-500 text-sm">Rp</span>
                <input
                  type="number"
                  min={0}
                  step={100000}
                  value={nilaiBruto}
                  onChange={(e) => setNilaiBruto(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-base font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                <span className="text-[11px] text-slate-500 font-medium mr-1">Nilai Cepat:</span>
                {presets.map((p) => (
                  <button
                    key={p.val}
                    type="button"
                    onClick={() => setNilaiBruto(p.val)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                      nilaiBruto === p.val
                        ? 'bg-blue-600 text-white font-bold shadow-2xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                  Pilih Konsultan / Penyedia:
                </label>
                <select
                  value={selectedVendorId}
                  onChange={(e) => setSelectedVendorId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.namaToko} ({v.namaPemilik})
                    </option>
                  ))}
                </select>
                {activeVendor && (
                  <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-between">
                    <span>NPWP/NIK: {activeVendor.npwpNik || '-'}</span>
                    <span>Bank: {activeVendor.namaBank}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                  Nomor Surat Perintah Kerja (SPK):
                </label>
                <input
                  type="text"
                  value={nomorSpk}
                  onChange={(e) => setNomorSpk(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                  Tanggal SPK / SPMK:
                </label>
                <input
                  type="date"
                  value={tanggalSpk}
                  onChange={(e) => setTanggalSpk(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                  Uraian Tugas / Output:
                </label>
                <input
                  type="text"
                  value={keteranganTugas}
                  onChange={(e) => setKeteranganTugas(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Results Breakdown (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Financial Calculation Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
            <div className={`p-4 text-white ${jasaType === 'PERENCANA' ? 'bg-blue-800' : 'bg-indigo-800'}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
                  Hasil Perhitungan Perpajakan
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-white text-slate-900 font-mono">
                  Tarif {tarifPersen}%
                </span>
              </div>
              <h3 className="text-lg font-black mt-1">
                {jasaType === 'PERENCANA'
                  ? 'PPh Jasa Perencanaan Konstruksi'
                  : 'PPh Jasa Pengawasan Konstruksi'}
              </h3>
            </div>

            <div className="p-5 space-y-4">
              {/* Row 1: Nilai Bruto */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <span className="text-xs text-slate-500 font-medium block">
                    Dasar Pengenaan Pajak (DPP / Bruto)
                  </span>
                  <span className="text-[11px] text-slate-400">Total nilai SPK / honorarium</span>
                </div>
                <span className="font-mono font-bold text-base text-slate-900">
                  {formatRupiah(dpp)}
                </span>
              </div>

              {/* Row 2: Potongan Pajak PPh */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 bg-amber-50/60 p-2.5 rounded-xl border border-amber-200">
                <div>
                  <span className="text-xs text-amber-900 font-bold block flex items-center gap-1">
                    <span>Potongan PPh ({tarifPersen}%)</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-200 text-amber-950 font-mono">
                      {jasaType === 'PERENCANA' ? 'PPh Perencana' : 'PPh Pengawas'}
                    </span>
                  </span>
                  <span className="text-[10px] text-amber-700">
                    DPP {formatRupiah(dpp)} × {tarifPersen}%
                  </span>
                </div>
                <span className="font-mono font-black text-base text-amber-900">
                  {formatRupiah(nilaiPajak)}
                </span>
              </div>

              {/* Row 3: Nilai Bersih Netto */}
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                    Jumlah Bersih Dibayarkan (Netto)
                  </span>
                  <span className="text-[10px] text-emerald-700 font-semibold">Diterima Konsultan</span>
                </div>
                <div className="text-2xl font-black font-mono text-emerald-900 pt-0.5">
                  {formatRupiah(nilaiNetto)}
                </div>
                <div className="text-[11px] text-emerald-700 italic font-serif pt-1 border-t border-emerald-200/60">
                  &ldquo;{terbilang(nilaiNetto)} rupiah&rdquo;
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleRecordToTransaction}
                  className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Catat Nilai Ini ke Pembukuan SPJ</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 border border-slate-200"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Rincian</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPrintModalOpen(true)}
                    className="py-2 px-3 bg-blue-50 hover:bg-blue-100 text-blue-900 font-semibold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 border border-blue-200"
                  >
                    <Printer className="w-3.5 h-3.5 text-blue-700" />
                    <span>Cetak Slip (A4)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Legal Reference & Regulatory Information Box */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Info className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Dasar Hukum & Ketentuan Pemotongan:</span>
            </div>
            <ul className="space-y-1.5 text-slate-600 text-[11px] leading-relaxed list-disc list-inside">
              <li>
                <strong>PP No. 9 Tahun 2022:</strong> Tarif Pajak Penghasilan (PPh) Final atas Pekerjaan Perencanaan Konstruksi adalah <strong>3,5% / 3%</strong> dan Pekerjaan Pengawasan Konstruksi adalah <strong>4% / 3,5%</strong>.
              </li>
              <li>
                <strong>Kode Akun Pajak (KAP):</strong> <strong>411128</strong> (PPh Final Jasa Konstruksi), Kode Jenis Setoran (KJS): <strong>409</strong>.
              </li>
              <li>
                <strong>Batas Waktu Setor:</strong> Paling lambat tanggal 10 bulan berikutnya setelah tanggal transaksi / pembayaran honorarium.
              </li>
              <li>
                <strong>Bukti Pemotongan:</strong> Diterbitkan melalui aplikasi e-Bupot Unifikasi DJP Online dan dilampirkan pada berkas SPJ resmi.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* =========================================================================
          PRINT PREVIEW MODAL / DIALOG (A4 FORMAT)
         ========================================================================= */}
      {isPrintModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-emerald-400" />
                <span className="font-bold text-sm">
                  Pratinjau Lembar Perhitungan PPh Jasa {jasaType === 'PERENCANA' ? 'Perencana (3%)' : 'Pengawas (4%)'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak Sekarang</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPrintModalOpen(false)}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs font-semibold transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>

            {/* Modal Printable Canvas */}
            <div className="p-8 sm:p-10 overflow-y-auto bg-white text-slate-900 text-xs">
              <KopSurat
                schoolProfile={schoolProfile}
                documentTitle={`LEMBAR PERHITUNGAN PPH JASA ${
                  jasaType === 'PERENCANA' ? 'PERENCANAAN KONSTRUKSI (3%)' : 'PENGAWASAN KONSTRUKSI (4%)'
                }`}
                documentSubtitle={`Program ${schoolProfile.namaProgram} · Tahun Anggaran ${schoolProfile.tahunAnggaran}`}
              />

              <div className="space-y-4 my-6">
                <table className="w-full text-xs">
                  <tbody>
                    <tr>
                      <td className="w-40 py-1 font-semibold text-slate-600">Nomor SPK / Perjanjian</td>
                      <td className="w-3 py-1">:</td>
                      <td className="py-1 font-mono font-bold text-slate-900">{nomorSpk}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold text-slate-600">Tanggal SPK</td>
                      <td className="py-1">:</td>
                      <td className="py-1">{formatDateIndo(tanggalSpk)}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold text-slate-600">Nama Konsultan / Rekanan</td>
                      <td className="py-1">:</td>
                      <td className="py-1 font-bold text-slate-900">
                        {activeVendor?.namaToko} ({activeVendor?.namaPemilik})
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold text-slate-600">NPWP / NIK</td>
                      <td className="py-1">:</td>
                      <td className="py-1 font-mono">{activeVendor?.npwpNik || '-'}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold text-slate-600">Pekerjaan / Uraian Tugas</td>
                      <td className="py-1">:</td>
                      <td className="py-1">{keteranganTugas}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Table Breakdown */}
                <table className="w-full text-left text-xs border border-slate-400 mt-4">
                  <thead className="bg-slate-100 font-bold border-b border-slate-400">
                    <tr>
                      <th className="py-2 px-2 text-center w-8 border-r border-slate-400">No</th>
                      <th className="py-2 px-3 border-r border-slate-400">Uraian Komponen Finansial</th>
                      <th className="py-2 px-3 text-center border-r border-slate-400">Dasar Pengenaan / Tarif</th>
                      <th className="py-2 px-3 text-right">Jumlah (Rp)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-300">
                    <tr>
                      <td className="py-2 px-2 text-center border-r border-slate-300 font-mono">1</td>
                      <td className="py-2 px-3 border-r border-slate-300 font-medium">
                        Nilai Kontrak / Honorarium Bruto (DPP)
                      </td>
                      <td className="py-2 px-3 text-center border-r border-slate-300">100% Kontrak</td>
                      <td className="py-2 px-3 text-right font-mono font-bold">{formatRupiah(dpp, false)}</td>
                    </tr>
                    <tr className="bg-amber-50/50">
                      <td className="py-2 px-2 text-center border-r border-slate-300 font-mono">2</td>
                      <td className="py-2 px-3 border-r border-slate-300 font-medium text-amber-950">
                        Potongan PPh Jasa {jasaType === 'PERENCANA' ? 'Perencana' : 'Pengawas'} (KAP 411128)
                      </td>
                      <td className="py-2 px-3 text-center border-r border-slate-300 font-mono font-bold text-amber-900">
                        {tarifPersen}%
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-amber-900">
                        ({formatRupiah(nilaiPajak, false)})
                      </td>
                    </tr>
                    <tr className="bg-emerald-50/80 font-bold text-emerald-950 border-t-2 border-slate-400">
                      <td className="py-2 px-2 text-center border-r border-slate-400 font-mono">3</td>
                      <td className="py-2 px-3 border-r border-slate-400 uppercase">
                        Jumlah Bersih Yang Diterima Konsultan (Netto)
                      </td>
                      <td className="py-2 px-3 text-center border-r border-slate-400">
                        {100 - tarifPersen}%
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-sm font-black text-slate-950">
                        {formatRupiah(nilaiNetto, false)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Terbilang */}
                <div className="p-3 bg-slate-50 border border-slate-300 rounded font-serif italic text-xs">
                  Terbilang: <strong>&ldquo;{terbilang(nilaiNetto)} rupiah&rdquo;</strong>
                </div>

                {/* Signatures */}
                <div className="print-signature-block print-signature-grid grid grid-cols-3 gap-3 text-center text-xs mt-8">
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
                      <div className="font-semibold text-slate-800">Konsultan / Tenaga Ahli,</div>
                      <div className="font-medium text-slate-600">{activeVendor?.namaToko}</div>
                    </div>
                    <div>
                      <div className="font-bold underline text-slate-950 uppercase">{activeVendor?.namaPemilik}</div>
                      <div className="text-[11px] font-mono">NPWP: {activeVendor?.npwpNik || '-'}</div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between h-32">
                    <div>
                      <div className="font-semibold text-slate-800">
                        Medas, {formatDateIndo(tanggalSpk)}
                      </div>
                      <div className="font-medium text-slate-600">Bendahara Pengeluaran</div>
                    </div>
                    <div>
                      <div className="font-bold underline text-slate-950 uppercase">{schoolProfile.namaBendahara}</div>
                      <div className="text-[11px] font-mono">NIP. {schoolProfile.nipBendahara}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
