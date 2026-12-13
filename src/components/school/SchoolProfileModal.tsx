import React, { useState, useEffect } from 'react';
import {
  X,
  Building2,
  Save,
  RotateCcw,
  Sparkles,
  MapPin,
  Users,
  CheckCircle2,
  FileCheck,
  Phone,
  Mail,
  Calendar,
  Layers,
  Hash,
  School,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SchoolProfile } from '../../types';
import { formatPemda } from '../../utils/formatters';
import { KopSurat } from '../common/KopSurat';
import { APP_DEVELOPER } from '../../data/developerInfo';

interface SchoolProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Preset data demo resmi sesuai instruksi
const OFFICIAL_DEMO_DATA: SchoolProfile = {
  namaSekolah: 'SD NEGERI 1 MEDAS',
  npsn: '50200871',
  alamat: 'Dusun Bagu Dasan',
  desaKelurahan: 'Desa Bagu',
  kecamatan: 'Kecamatan Pringgarata',
  kabupatenKota: 'Lombok Tengah',
  provinsi: 'Nusa Tenggara Barat',
  kodePos: '83562',
  namaProgram: 'Revitalisasi SD NEGERI 1 MEDAS',
  tahunAnggaran: '2026',
  namaKepalaSekolah: 'MUHAMAD HAKIM, S. Pd.I',
  nipKepalaSekolah: '197112312006041119',
  namaBendahara: 'MAHZAL HADI, S. Pd. M. Pd',
  nipBendahara: '198607212019031001',
  namaKetuaP2sp: 'Lalu Dedi Kurniawan',
  nipKetuaP2sp: '-',
  namaPpk: 'LALU SUHERMAN',
  nipPpk: '-',
  noTelp: '0819-0789-2244',
  email: 'sdn1medas.official@gmail.com',
};

export const SchoolProfileModal: React.FC<SchoolProfileModalProps> = ({ isOpen, onClose }) => {
  const { schoolProfile, updateSchoolProfile, showToast } = useApp();

  const [formData, setFormData] = useState<SchoolProfile>(schoolProfile);
  const [activeTab, setActiveTab] = useState<'FORM' | 'PREVIEW'>('FORM');

  // Synchronize when opened or profile changes
  useEffect(() => {
    if (isOpen) {
      setFormData(schoolProfile);
    }
  }, [isOpen, schoolProfile]);

  if (!isOpen) return null;

  const handleChange = (field: keyof SchoolProfile, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleApplyDemo = () => {
    setFormData(OFFICIAL_DEMO_DATA);
    showToast('Identitas resmi demo SD NEGERI 1 MEDAS Lombok Tengah berhasil dimuat', 'info');
  };

  const handleResetBlank = () => {
    if (window.confirm('Kosongkan formulir untuk memasukkan data sekolah baru secara manual?')) {
      setFormData({
        namaSekolah: '',
        npsn: '',
        alamat: '',
        desaKelurahan: '',
        kecamatan: '',
        kabupatenKota: '',
        provinsi: 'Nusa Tenggara Barat',
        kodePos: '',
        namaProgram: 'Revitalisasi Satuan Pendidikan',
        tahunAnggaran: '2026',
        namaKepalaSekolah: '',
        nipKepalaSekolah: '',
        namaBendahara: '',
        nipBendahara: '',
        namaPpk: '',
        nipPpk: '-',
        noTelp: '',
        email: '',
      });
      showToast('Formulir profil sekolah telah dikosongkan', 'info');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.namaSekolah.trim()) {
      showToast('Nama sekolah tidak boleh kosong', 'error');
      return;
    }

    if (!formData.namaKepalaSekolah.trim()) {
      showToast('Nama Kepala Sekolah wajib diisi', 'error');
      return;
    }

    if (!formData.namaBendahara.trim()) {
      showToast('Nama Bendahara wajib diisi', 'error');
      return;
    }

    updateSchoolProfile(formData);
    showToast('Profil dan data awal sekolah berhasil disimpan & diterapkan ke seluruh dokumen');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-4xl w-full flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md">
              <School className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold tracking-tight">
                  Isi Data Awal Sekolah & Profil Satpen
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-700/60 rounded">
                  TA 2026
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Sesuaikan identitas sekolah, pemda, alamat, dan pejabat sekolah untuk seluruh cetakan SPJ, BAST & BKU
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            aria-label="Tutup jendela"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preset Action Bar */}
        <div className="px-4 sm:px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Shortcut Data Cepat:</span>
            </span>
            <button
              type="button"
              onClick={handleApplyDemo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold shadow-xs transition-all border border-emerald-600"
              title="Isi otomatis dengan identitas resmi SD NEGERI 1 MEDAS, Pemkab Lombok Tengah"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
              <span>Pakai Data Demo Resmi (SD NEGERI 1 MEDAS)</span>
            </button>
            <button
              type="button"
              onClick={handleResetBlank}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-600 rounded-lg font-medium border border-slate-200 transition-colors"
              title="Kosongkan form untuk mengisi sekolah baru"
            >
              <RotateCcw className="w-3 h-3 text-slate-400" />
              <span>Kosongkan Form</span>
            </button>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center bg-white p-0.5 rounded-lg border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('FORM')}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${
                activeTab === 'FORM'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Formulir Input
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('PREVIEW')}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${
                activeTab === 'PREVIEW'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pratinjau Kop & Dokumen
            </button>
          </div>
        </div>

        {/* Modal Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {activeTab === 'FORM' ? (
            <form id="school-profile-form" onSubmit={handleSubmit} className="space-y-6">
              {/* SECTION 1: Identitas Satuan Pendidikan & Administrasi Wilayah */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-4 shadow-2xs">
                <div className="flex items-center gap-2 border-b border-slate-200 pb-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                    1
                  </div>
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      Identitas Satuan Pendidikan & Pemerintah Daerah
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Nama resmi sekolah, pemerintah kabupaten/kota, dan nomor pokok sekolah
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-800 mb-1">
                      Nama Resmi Satuan Pendidikan <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.namaSekolah}
                      onChange={(e) => handleChange('namaSekolah', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="Contoh: SD NEGERI 1 MEDAS"
                      required
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Ditulis lengkap huruf kapital, tercetak di seluruh kop surat, kwitansi, dan BAST.
                    </p>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">
                      Nomor Pokok Sekolah Nasional (NPSN)
                    </label>
                    <input
                      type="text"
                      value={formData.npsn}
                      onChange={(e) => handleChange('npsn', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="50200871"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-800 mb-1">
                      Pemerintah Kabupaten / Kota <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.kabupatenKota}
                      onChange={(e) => handleChange('kabupatenKota', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-lg font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="Contoh: Kabupaten Lombok Tengah"
                      required
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Dicantumkan pada baris pertama kop surat resmi instansi (Pemerintah Kabupaten Lombok Tengah).
                    </p>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Provinsi</label>
                    <input
                      type="text"
                      value={formData.provinsi}
                      onChange={(e) => handleChange('provinsi', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="Nusa Tenggara Barat"
                    />
                  </div>
                </div>

                {/* Sub-grid: Alamat Lengkap */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs pt-2 border-t border-slate-100">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-800 mb-1">
                      Alamat / Dusun / Jalan <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.alamat}
                      onChange={(e) => handleChange('alamat', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="Dusun Bagu Dasan"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">
                      Desa / Kelurahan <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.desaKelurahan}
                      onChange={(e) => handleChange('desaKelurahan', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="Desa Bagu"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">
                      Kecamatan <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.kecamatan}
                      onChange={(e) => handleChange('kecamatan', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="Kecamatan Pringgarata"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Kode Pos</label>
                    <input
                      type="text"
                      value={formData.kodePos}
                      onChange={(e) => handleChange('kodePos', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="83562"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">No. Telp / HP Sekolah</label>
                    <input
                      type="text"
                      value={formData.noTelp}
                      onChange={(e) => handleChange('noTelp', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="0819-0789-2244"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-800 mb-1">Email Resmi Sekolah</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="sdn1medas.official@gmail.com"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: Program Kegiatan & Tahun Anggaran */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-4 shadow-2xs">
                <div className="flex items-center gap-2 border-b border-slate-200 pb-2.5">
                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-xs">
                    2
                  </div>
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      Program Bantuan / Revitalisasi & Tahun Anggaran
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Nama paket program revitalisasi dan periode tahun pembukuan anggaran
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-800 mb-1">
                      Nama Program / Bantuan <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.namaProgram}
                      onChange={(e) => handleChange('namaProgram', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-lg font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="Revitalisasi SD NEGERI 1 MEDAS"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">
                      Tahun Anggaran <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.tahunAnggaran}
                      onChange={(e) => handleChange('tahunAnggaran', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="2026"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: Pejabat Penandatangan Dokumen Resmi (Kepala Sekolah, Bendahara, Pelaksana) */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-4 shadow-2xs">
                <div className="flex items-center gap-2 border-b border-slate-200 pb-2.5">
                  <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-xs">
                    3
                  </div>
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      Pejabat Penandatangan Dokumen Resmi (SPJ, BKU & BAST)
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Data Kepala Sekolah, Bendahara Pengeluaran, dan Pelaksana untuk pengesahan hukum
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  {/* Kepala Sekolah */}
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                      <span className="font-bold text-slate-900 uppercase text-[11px] tracking-wide text-emerald-800">
                        1. Kepala Sekolah
                      </span>
                      <span className="text-[10px] text-slate-500">Penanggung Jawab</span>
                    </div>
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">
                        Nama Lengkap & Gelar <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.namaKepalaSekolah}
                        onChange={(e) => handleChange('namaKepalaSekolah', e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        placeholder="MUHAMAD HAKIM, S. Pd.I"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">NIP Kepala Sekolah</label>
                      <input
                        type="text"
                        value={formData.nipKepalaSekolah}
                        onChange={(e) => handleChange('nipKepalaSekolah', e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        placeholder="197112312006041119"
                      />
                    </div>
                  </div>

                  {/* Ketua Panitia Pembangunan Satuan Pendidikan (P2SP) */}
                  <div className="p-3.5 bg-amber-50/70 rounded-xl border border-amber-200 space-y-2.5">
                    <div className="flex items-center justify-between border-b border-amber-200 pb-1.5">
                      <span className="font-bold text-amber-950 uppercase text-[11px] tracking-wide">
                        2. Ketua Panitia Pembangunan (P2SP)
                      </span>
                      <span className="text-[10px] text-amber-700 font-medium">Pengesahan Pembukuan</span>
                    </div>
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">
                        Nama Ketua P2SP <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.namaKetuaP2sp || ''}
                        onChange={(e) => handleChange('namaKetuaP2sp', e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                        placeholder="Lalu Dedi Kurniawan"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">NIP / Identitas (Opsional)</label>
                      <input
                        type="text"
                        value={formData.nipKetuaP2sp || ''}
                        onChange={(e) => handleChange('nipKetuaP2sp', e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg font-mono text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                        placeholder="-"
                      />
                    </div>
                  </div>

                  {/* Bendahara Pengeluaran */}
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                      <span className="font-bold text-slate-900 uppercase text-[11px] tracking-wide text-blue-800">
                        3. Bendahara Pengeluaran
                      </span>
                      <span className="text-[10px] text-slate-500">Pengelola Kas</span>
                    </div>
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">
                        Nama Lengkap & Gelar <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.namaBendahara}
                        onChange={(e) => handleChange('namaBendahara', e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        placeholder="MAHZAL HADI, S. Pd. M. Pd"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">NIP Bendahara</label>
                      <input
                        type="text"
                        value={formData.nipBendahara}
                        onChange={(e) => handleChange('nipBendahara', e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        placeholder="198607212019031001"
                      />
                    </div>
                  </div>

                  {/* Pelaksana Revitalisasi */}
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                      <span className="font-bold text-slate-900 uppercase text-[11px] tracking-wide text-purple-800">
                        4. Pelaksana Revitalisasi
                      </span>
                      <span className="text-[10px] text-slate-500">Tim Teknis / Pemeriksa</span>
                    </div>
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">
                        Nama Pelaksana <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.namaPpk}
                        onChange={(e) => handleChange('namaPpk', e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        placeholder="LALU SUHERMAN"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">NIP (Opsional / Non-PNS)</label>
                      <input
                        type="text"
                        value={formData.nipPpk}
                        onChange={(e) => handleChange('nipPpk', e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        placeholder="-"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            /* PREVIEW TAB */
            <div className="space-y-6">
              <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-amber-900 text-xs flex items-center gap-2.5">
                <Info className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  Pratinjau berikut menampilkan bagaimana data yang Anda isi di atas akan secara otomatis diformat ke
                  dalam <strong>Kop Surat Resmi</strong> dan <strong>Lembar Penandatanganan Dokumen (BAST / SPJ)</strong>.
                </span>
              </div>

              {/* Sample Kop Surat Card */}
              <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-300 shadow-sm">
                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-3">
                  Pratinjau Kop Surat Resmi Dokumen SPJ (Dengan Logo Kemdikdasmen)
                </div>

                <KopSurat schoolProfile={formData} />

                {/* Sample Signing Block */}
                <div className="mt-8 pt-4">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">
                    Pratinjau Blok Tanda Tangan Resmi Pembukuan Kas (BKU / Bank / Tunai / Pajak)
                  </div>
                  <div className="text-[11px] text-slate-600 mb-4 italic">
                    Format resmi 3 pihak dengan posisi Ketua Panitia Pembangunan (P2SP) diantara Kepala Sekolah dan Bendahara:
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center text-xs">
                    {/* 1. Kepala Sekolah (Kiri) */}
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex flex-col justify-between">
                      <div>
                        <div className="font-semibold text-slate-800">Mengetahui,</div>
                        <div className="font-medium text-slate-600">Kepala Satuan Pendidikan</div>
                      </div>
                      <div className="h-14 flex items-center justify-center text-slate-300 italic text-[11px]">
                        (Tanda Tangan & Cap)
                      </div>
                      <div>
                        <div className="font-bold underline text-slate-900 uppercase">
                          {formData.namaKepalaSekolah || 'MUHAMAD HAKIM, S. Pd.I'}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          NIP. {formData.nipKepalaSekolah || '197112312006041119'}
                        </div>
                      </div>
                    </div>

                    {/* 2. Ketua Panitia Pembangunan (Tengah) */}
                    <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-200 flex flex-col justify-between">
                      <div>
                        <div className="font-semibold text-amber-950">Menyetujui,</div>
                        <div className="font-medium text-amber-800">Ketua Panitia Pembangunan (P2SP)</div>
                      </div>
                      <div className="h-14 flex items-center justify-center text-amber-400 italic text-[11px]">
                        (Tanda Tangan)
                      </div>
                      <div>
                        <div className="font-bold underline text-slate-900 uppercase">
                          {formData.namaKetuaP2sp || 'Lalu Dedi Kurniawan'}
                        </div>
                        <div className="text-[10px] text-slate-600 font-mono">
                          {formData.nipKetuaP2sp && formData.nipKetuaP2sp !== '-' ? `NIP. ${formData.nipKetuaP2sp}` : 'Ketua P2SP'}
                        </div>
                      </div>
                    </div>

                    {/* 3. Bendahara Pengeluaran (Kanan) */}
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex flex-col justify-between">
                      <div>
                        <div className="font-semibold text-slate-800">Lombok Tengah, ...</div>
                        <div className="font-medium text-slate-600">Bendahara Pengeluaran</div>
                      </div>
                      <div className="h-14 flex items-center justify-center text-slate-300 italic text-[11px]">
                        (Tanda Tangan)
                      </div>
                      <div>
                        <div className="font-bold underline text-slate-900 uppercase">
                          {formData.namaBendahara || 'MAHZAL HADI, S. Pd. M. Pd'}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          NIP. {formData.nipBendahara || '198607212019031001'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-200 flex items-center justify-between bg-slate-50 rounded-b-2xl">
          <div className="text-[11px] text-slate-500 hidden sm:flex items-center gap-1.5">
            <span>Pengembang Aplikasi:</span>
            <strong className="text-slate-700">{APP_DEVELOPER.nama}</strong>
            <span className="text-slate-300">·</span>
            <a
              href={APP_DEVELOPER.waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 hover:text-emerald-900 font-bold underline"
            >
              HP/WA {APP_DEVELOPER.hpWa}
            </a>
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold border border-slate-300 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              form="school-profile-form"
              onClick={(e) => {
                if (activeTab === 'PREVIEW') {
                  handleSubmit(e);
                }
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Simpan & Terapkan Data Profil</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
