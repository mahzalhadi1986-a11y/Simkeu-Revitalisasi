import React, { useState, useEffect } from 'react';
import {
  Database,
  Building2,
  Users,
  Store,
  Layers,
  Landmark,
  Wallet,
  Briefcase,
  Hash,
  Plus,
  Trash2,
  Edit2,
  Save,
  CheckCircle2,
  Calculator,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  SchoolProfile,
  Vendor,
  ExpenseType,
  TaxSetting,
  FundSource,
  ActivityProject,
  NumberingConfig,
} from '../../types';
import { TaxDisclaimerNotice } from '../common/TaxDisclaimerNotice';
import { NumberingConfigPanel } from '../common/NumberingConfigPanel';

type SubTab =
  | 'SEKOLAH'
  | 'PEJABAT'
  | 'PENYEDIA'
  | 'JENIS_BELANJA'
  | 'JENIS_PAJAK'
  | 'SUMBER_DANA'
  | 'KEGIATAN'
  | 'PENOMORAN';

export const MasterDataView: React.FC = () => {
  const {
    schoolProfile,
    updateSchoolProfile,
    vendors,
    addVendor,
    updateVendor,
    deleteVendor,
    expenseTypes,
    addExpenseType,
    updateExpenseType,
    deleteExpenseType,
    taxSettings,
    addTaxSetting,
    updateTaxSetting,
    deleteTaxSetting,
    fundSources,
    addFundSource,
    updateFundSource,
    deleteFundSource,
    activities,
    addActivity,
    updateActivity,
    deleteActivity,
    numberingConfig,
    updateNumberingConfig,
    reapplyAllSpjNumbers,
    transactions,
    currentRole,
    showToast,
    setCurrentView,
  } = useApp();

  const [activeTab, setActiveTab] = useState<SubTab>('SEKOLAH');

  // Local state for School Profile form
  const [profileForm, setProfileForm] = useState<SchoolProfile>(schoolProfile);

  // Local state for Numbering form
  const [numberingForm, setNumberingForm] = useState<NumberingConfig>(numberingConfig);

  useEffect(() => {
    setProfileForm(schoolProfile);
  }, [schoolProfile]);

  useEffect(() => {
    setNumberingForm(numberingConfig);
  }, [numberingConfig]);

  // Modals / forms for adds
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const [vendorEditId, setVendorEditId] = useState<string | null>(null);
  const [vendorForm, setVendorForm] = useState({
    namaToko: '',
    namaPemilik: '',
    npwpNik: '',
    nitku: '',
    alamat: '',
    noHp: '',
    namaBank: '',
    noRekening: '',
    keterangan: '',
  });

  // Modal for Tax Setting
  const [isTaxModalOpen, setIsTaxModalOpen] = useState(false);
  const [taxEditId, setTaxEditId] = useState<string | null>(null);
  const [taxForm, setTaxForm] = useState<{
    kodePajak: string;
    namaPajak: string;
    dasarPengenaan: 'BRUTO' | 'DPP_100_111' | 'DPP_100_112' | 'CUSTOM';
    tarifPersen: number;
    sifatPajak: 'POTONGAN' | 'PUNGUTAN' | 'TIDAK_DIPOTONG';
    keterangan: string;
    statusAktif: boolean;
  }>({
    kodePajak: '',
    namaPajak: '',
    dasarPengenaan: 'BRUTO',
    tarifPersen: 1.5,
    sifatPajak: 'POTONGAN',
    keterangan: '',
    statusAktif: true,
  });

  // Simple item forms
  const [newExpenseName, setNewExpenseName] = useState('');
  const [newExpenseCode, setNewExpenseCode] = useState('');

  const [newFundName, setNewFundName] = useState('');
  const [newFundCode, setNewFundCode] = useState('');

  const [newActName, setNewActName] = useState('');
  const [newActCode, setNewActCode] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolProfile(profileForm);
  };

  const handleSaveNumbering = (e: React.FormEvent) => {
    e.preventDefault();
    updateNumberingConfig(numberingForm);
  };

  // Vendor handlers
  const handleOpenAddVendor = () => {
    setVendorEditId(null);
    setVendorForm({
      namaToko: '',
      namaPemilik: '',
      npwpNik: '',
      nitku: '',
      alamat: '',
      noHp: '',
      namaBank: '',
      noRekening: '',
      keterangan: '',
    });
    setIsVendorModalOpen(true);
  };

  const handleOpenEditVendor = (v: Vendor) => {
    setVendorEditId(v.id);
    setVendorForm({
      namaToko: v.namaToko,
      namaPemilik: v.namaPemilik,
      npwpNik: v.npwpNik,
      nitku: v.nitku || '',
      alamat: v.alamat,
      noHp: v.noHp,
      namaBank: v.namaBank || '',
      noRekening: v.noRekening || '',
      keterangan: v.keterangan || '',
    });
    setIsVendorModalOpen(true);
  };

  const handleSaveVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorForm.namaToko.trim()) return;

    if (vendorEditId) {
      updateVendor(vendorEditId, vendorForm);
    } else {
      addVendor(vendorForm);
    }
    setIsVendorModalOpen(false);
  };

  // Tax handlers
  const handleOpenAddTax = () => {
    setTaxEditId(null);
    setTaxForm({
      kodePajak: '',
      namaPajak: '',
      dasarPengenaan: 'BRUTO',
      tarifPersen: 1.5,
      sifatPajak: 'POTONGAN',
      keterangan: '',
      statusAktif: true,
    });
    setIsTaxModalOpen(true);
  };

  const handleOpenEditTax = (t: TaxSetting) => {
    setTaxEditId(t.id);
    setTaxForm({
      kodePajak: t.kodePajak,
      namaPajak: t.namaPajak,
      dasarPengenaan: t.dasarPengenaan,
      tarifPersen: t.tarifPersen,
      sifatPajak: t.sifatPajak,
      keterangan: t.keterangan,
      statusAktif: t.statusAktif,
    });
    setIsTaxModalOpen(true);
  };

  const handleSaveTax = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taxForm.kodePajak.trim() || !taxForm.namaPajak.trim()) return;

    if (taxEditId) {
      updateTaxSetting(taxEditId, taxForm);
    } else {
      addTaxSetting(taxForm);
    }
    setIsTaxModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-700" />
            <span>Master Data & Parameter Aplikasi</span>
          </h1>
          <p className="text-xs text-slate-500">
            Kelola identitas satuan pendidikan, pejabat penandatangan, rekanan toko, jenis belanja, tarif pajak, dan format penomoran
          </p>
        </div>
      </div>

      {/* Sub-Tabs Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('SEKOLAH')}
          className={`px-3 py-2 rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'SEKOLAH'
              ? 'bg-white border-t-2 border-emerald-600 text-emerald-900 font-bold border-x border-slate-200 -mb-px'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>A. Identitas Sekolah</span>
        </button>

        <button
          onClick={() => setActiveTab('PEJABAT')}
          className={`px-3 py-2 rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'PEJABAT'
              ? 'bg-white border-t-2 border-emerald-600 text-emerald-900 font-bold border-x border-slate-200 -mb-px'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>B. Pejabat / Pengelola</span>
        </button>

        <button
          onClick={() => setActiveTab('PENYEDIA')}
          className={`px-3 py-2 rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'PENYEDIA'
              ? 'bg-white border-t-2 border-emerald-600 text-emerald-900 font-bold border-x border-slate-200 -mb-px'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Store className="w-3.5 h-3.5" />
          <span>C. Rekanan / Toko ({vendors.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('JENIS_BELANJA')}
          className={`px-3 py-2 rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'JENIS_BELANJA'
              ? 'bg-white border-t-2 border-emerald-600 text-emerald-900 font-bold border-x border-slate-200 -mb-px'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>D. Jenis Belanja</span>
        </button>

        <button
          onClick={() => setActiveTab('JENIS_PAJAK')}
          className={`px-3 py-2 rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'JENIS_PAJAK'
              ? 'bg-white border-t-2 border-emerald-600 text-emerald-900 font-bold border-x border-slate-200 -mb-px'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Landmark className="w-3.5 h-3.5" />
          <span>E. Pengaturan Pajak</span>
        </button>

        <button
          onClick={() => setActiveTab('SUMBER_DANA')}
          className={`px-3 py-2 rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'SUMBER_DANA'
              ? 'bg-white border-t-2 border-emerald-600 text-emerald-900 font-bold border-x border-slate-200 -mb-px'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>F. Sumber Dana</span>
        </button>

        <button
          onClick={() => setActiveTab('KEGIATAN')}
          className={`px-3 py-2 rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'KEGIATAN'
              ? 'bg-white border-t-2 border-emerald-600 text-emerald-900 font-bold border-x border-slate-200 -mb-px'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>G. Kegiatan / Pekerjaan</span>
        </button>

        <button
          onClick={() => setActiveTab('PENOMORAN')}
          className={`px-3 py-2 rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'PENOMORAN'
              ? 'bg-white border-t-2 border-emerald-600 text-emerald-900 font-bold border-x border-slate-200 -mb-px'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Hash className="w-3.5 h-3.5" />
          <span>H. Format Penomoran</span>
        </button>
      </div>

      {/* Tab A: Identitas Sekolah */}
      {activeTab === 'SEKOLAH' && (
        <form onSubmit={handleSaveProfile} className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4 max-w-4xl">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Identitas Satuan Pendidikan</h2>
              <p className="text-xs text-slate-500">Data ini muncul pada kop kwitansi, laporan, dan buku pajak</p>
            </div>
            {currentRole === 'ADMIN' && (
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-semibold hover:bg-emerald-800 transition-colors flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan Perubahan</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Nama Satuan Pendidikan / Sekolah</label>
              <input
                type="text"
                value={profileForm.namaSekolah}
                onChange={(e) => setProfileForm({ ...profileForm, namaSekolah: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">NPSN</label>
              <input
                type="text"
                value={profileForm.npsn}
                onChange={(e) => setProfileForm({ ...profileForm, npsn: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Nama Program</label>
              <input
                type="text"
                value={profileForm.namaProgram}
                onChange={(e) => setProfileForm({ ...profileForm, namaProgram: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-semibold text-emerald-800"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Tahun Anggaran</label>
              <input
                type="text"
                value={profileForm.tahunAnggaran}
                onChange={(e) => setProfileForm({ ...profileForm, tahunAnggaran: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1">Alamat Jalan / Dusun</label>
              <input
                type="text"
                value={profileForm.alamat}
                onChange={(e) => setProfileForm({ ...profileForm, alamat: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Desa / Kelurahan</label>
              <input
                type="text"
                value={profileForm.desaKelurahan}
                onChange={(e) => setProfileForm({ ...profileForm, desaKelurahan: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Kecamatan</label>
              <input
                type="text"
                value={profileForm.kecamatan}
                onChange={(e) => setProfileForm({ ...profileForm, kecamatan: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Kabupaten / Kota</label>
              <input
                type="text"
                value={profileForm.kabupatenKota}
                onChange={(e) => setProfileForm({ ...profileForm, kabupatenKota: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Provinsi</label>
              <input
                type="text"
                value={profileForm.provinsi}
                onChange={(e) => setProfileForm({ ...profileForm, provinsi: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </form>
      )}

      {/* Tab B: Pejabat / Pengelola */}
      {activeTab === 'PEJABAT' && (
        <form onSubmit={handleSaveProfile} className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4 max-w-4xl">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Pejabat & Pengelola Keuangan Revitalisasi</h2>
              <p className="text-xs text-slate-500">Penandatangan resmi dokumen kwitansi, SPJ, dan buku pajak</p>
            </div>
            {currentRole === 'ADMIN' && (
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-semibold hover:bg-emerald-800 transition-colors flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan Pejabat</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Kepala Sekolah */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <span className="font-bold text-slate-800 block text-xs uppercase tracking-wider text-emerald-800">
                1. Kepala Sekolah / Penanggung Jawab
              </span>
              <div>
                <label className="block text-slate-600 mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={profileForm.namaKepalaSekolah}
                  onChange={(e) => setProfileForm({ ...profileForm, namaKepalaSekolah: e.target.value })}
                  className="w-full px-3 py-2 bg-white border rounded-lg font-semibold"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">NIP Kepala Sekolah</label>
                <input
                  type="text"
                  value={profileForm.nipKepalaSekolah}
                  onChange={(e) => setProfileForm({ ...profileForm, nipKepalaSekolah: e.target.value })}
                  className="w-full px-3 py-2 bg-white border rounded-lg font-mono"
                />
              </div>
            </div>

            {/* Ketua Panitia Pembangunan (P2SP) */}
            <div className="p-4 bg-amber-50/70 rounded-xl border border-amber-200 space-y-3">
              <span className="font-bold text-amber-950 block text-xs uppercase tracking-wider">
                2. Ketua Panitia Pembangunan (P2SP)
              </span>
              <div>
                <label className="block text-slate-600 mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={profileForm.namaKetuaP2sp || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, namaKetuaP2sp: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg font-semibold"
                  placeholder="Lalu Dedi Kurniawan"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">NIP / Identitas (Opsional)</label>
                <input
                  type="text"
                  value={profileForm.nipKetuaP2sp || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, nipKetuaP2sp: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg font-mono"
                  placeholder="-"
                />
              </div>
            </div>

            {/* Bendahara */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <span className="font-bold text-slate-800 block text-xs uppercase tracking-wider text-emerald-800">
                3. Bendahara Pengeluaran / SPJ
              </span>
              <div>
                <label className="block text-slate-600 mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={profileForm.namaBendahara}
                  onChange={(e) => setProfileForm({ ...profileForm, namaBendahara: e.target.value })}
                  className="w-full px-3 py-2 bg-white border rounded-lg font-semibold"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">NIP Bendahara</label>
                <input
                  type="text"
                  value={profileForm.nipBendahara}
                  onChange={(e) => setProfileForm({ ...profileForm, nipBendahara: e.target.value })}
                  className="w-full px-3 py-2 bg-white border rounded-lg font-mono"
                />
              </div>
            </div>

            {/* Pelaksana Revitalisasi */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 sm:col-span-2">
              <span className="font-bold text-slate-800 block text-xs uppercase tracking-wider text-emerald-800">
                4. Pelaksana Revitalisasi
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 mb-1">Nama Pelaksana</label>
                  <input
                    type="text"
                    value={profileForm.namaPpk || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, namaPpk: e.target.value })}
                    className="w-full px-3 py-2 bg-white border rounded-lg font-semibold"
                    placeholder="LALU SUHERMAN"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">NIP Pelaksana (Opsional / Non-PNS)</label>
                  <input
                    type="text"
                    value={profileForm.nipPpk || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, nipPpk: e.target.value })}
                    className="w-full px-3 py-2 bg-white border rounded-lg font-mono"
                    placeholder="-"
                  />
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Tab C: Rekanan / Toko */}
      {activeTab === 'PENYEDIA' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Master Data Rekanan / Toko Penyedia</h2>
              <p className="text-xs text-slate-500">Penyedia barang material, sewa alat, dan tenaga kerja lokal</p>
            </div>
            {currentRole !== 'VIEWER' && (
              <button
                onClick={handleOpenAddVendor}
                className="px-3.5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-semibold hover:bg-emerald-800 transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Toko / Rekanan</span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border border-slate-200">
              <thead className="bg-slate-100 text-slate-800 font-semibold border-b">
                <tr>
                  <th className="p-2.5 border-r text-center w-8">No</th>
                  <th className="p-2.5 border-r">Nama Toko / Usaha</th>
                  <th className="p-2.5 border-r">Nama Pemilik</th>
                  <th className="p-2.5 border-r">NPWP / NIK</th>
                  <th className="p-2.5 border-r">Alamat Domisili</th>
                  <th className="p-2.5 border-r">Nomor Kontak / HP</th>
                  <th className="p-2.5 border-r">Rekening Bank</th>
                  <th className="p-2.5 text-center w-24">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendors.map((v, i) => (
                  <tr key={v.id} className="hover:bg-slate-50">
                    <td className="p-2.5 text-center text-slate-400 border-r">{i + 1}</td>
                    <td className="p-2.5 font-bold text-slate-900 border-r">
                      {v.namaToko}
                      {v.isDemo && (
                        <span className="block text-[10px] text-rose-600 font-normal">Demo</span>
                      )}
                    </td>
                    <td className="p-2.5 font-medium text-slate-800 border-r">{v.namaPemilik}</td>
                    <td className="p-2.5 font-mono border-r">{v.npwpNik}</td>
                    <td className="p-2.5 border-r max-w-xs truncate">{v.alamat}</td>
                    <td className="p-2.5 border-r font-mono">{v.noHp}</td>
                    <td className="p-2.5 border-r font-mono text-[11px]">
                      {v.namaBank} {v.noRekening ? `(${v.noRekening})` : '-'}
                    </td>
                    <td className="p-2.5 text-center">
                      {currentRole !== 'VIEWER' && (
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEditVendor(v)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {currentRole === 'ADMIN' && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Hapus toko ${v.namaToko}?`)) {
                                  deleteVendor(v.id);
                                }
                              }}
                              className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab D: Jenis Belanja */}
      {activeTab === 'JENIS_BELANJA' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4 max-w-3xl">
          <div className="border-b pb-3">
            <h2 className="text-sm font-bold text-slate-900">Master Jenis Belanja</h2>
            <p className="text-xs text-slate-500">Klasifikasi akun pengeluaran dalam pembukuan revitalisasi</p>
          </div>

          {currentRole !== 'VIEWER' && (
            <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
              <input
                type="text"
                placeholder="Kode (misal: MAT)"
                value={newExpenseCode}
                onChange={(e) => setNewExpenseCode(e.target.value)}
                className="w-24 px-3 py-1.5 bg-white border rounded font-mono uppercase"
              />
              <input
                type="text"
                placeholder="Nama Jenis Belanja (misal: Pengadaan Kayu Scaffolding)"
                value={newExpenseName}
                onChange={(e) => setNewExpenseName(e.target.value)}
                className="flex-1 px-3 py-1.5 bg-white border rounded"
              />
              <button
                type="button"
                onClick={() => {
                  if (newExpenseName.trim()) {
                    addExpenseType({
                      kode: newExpenseCode.toUpperCase() || 'EXP',
                      nama: newExpenseName.trim(),
                    });
                    setNewExpenseName('');
                    setNewExpenseCode('');
                  }
                }}
                className="px-3.5 py-1.5 bg-emerald-700 text-white rounded font-semibold hover:bg-emerald-800"
              >
                Tambah
              </button>
            </div>
          )}

          <div className="divide-y border rounded-lg text-xs">
            {expenseTypes.map((et) => (
              <div key={et.id} className="p-3 flex items-center justify-between hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <span className="font-mono bg-slate-100 px-2 py-0.5 rounded font-bold text-slate-700">
                    {et.kode}
                  </span>
                  <div>
                    <span className="font-semibold text-slate-900">{et.nama}</span>
                    {et.keterangan && <p className="text-[11px] text-slate-400">{et.keterangan}</p>}
                  </div>
                </div>
                {currentRole === 'ADMIN' && (
                  <button
                    onClick={() => deleteExpenseType(et.id)}
                    className="text-rose-500 hover:text-rose-700 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab E: Jenis Pajak */}
      {activeTab === 'JENIS_PAJAK' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Pengaturan Fleksibel Jenis & Tarif Pajak</h2>
              <p className="text-xs text-slate-500">
                Konfigurasikan tarif pajak, dasar pengenaan (DPP), dan sifat potongan sesuai ketentuan juknis
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setCurrentView('taxbook')}
                className="px-3 py-2 bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-colors flex items-center gap-1.5"
                title="Buka Menu Pajak & Kalkulator Retribusi MBLB Lombok Tengah"
              >
                <Calculator className="w-3.5 h-3.5 text-emerald-700" />
                <span>Kalkulator & Katalog Retribusi MBLB</span>
              </button>
              {currentRole === 'ADMIN' && (
                <button
                  onClick={handleOpenAddTax}
                  className="px-3.5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-semibold hover:bg-emerald-800 transition-colors flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Jenis Pajak</span>
                </button>
              )}
            </div>
          </div>

          <TaxDisclaimerNotice />

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border border-slate-200">
              <thead className="bg-slate-100 text-slate-800 font-semibold border-b">
                <tr>
                  <th className="p-2.5 border-r text-center w-8">No</th>
                  <th className="p-2.5 border-r">Kode Pajak</th>
                  <th className="p-2.5 border-r">Nama Pajak</th>
                  <th className="p-2.5 border-r">Dasar Pengenaan (DPP)</th>
                  <th className="p-2.5 border-r text-right">Tarif (%)</th>
                  <th className="p-2.5 border-r">Sifat Pajak</th>
                  <th className="p-2.5 border-r text-center">Status</th>
                  <th className="p-2.5 border-r">Keterangan</th>
                  <th className="p-2.5 text-center w-20">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {taxSettings.map((t, idx) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="p-2.5 text-center text-slate-400 border-r">{idx + 1}</td>
                    <td className="p-2.5 font-bold font-mono text-slate-900 border-r">{t.kodePajak}</td>
                    <td className="p-2.5 font-semibold text-slate-800 border-r">{t.namaPajak}</td>
                    <td className="p-2.5 border-r font-mono text-[11px] text-slate-600">
                      {t.dasarPengenaan}
                    </td>
                    <td className="p-2.5 border-r text-right font-mono font-bold text-amber-800">
                      {t.tarifPersen}%
                    </td>
                    <td className="p-2.5 border-r text-slate-700">{t.sifatPajak}</td>
                    <td className="p-2.5 border-r text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          t.statusAktif ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {t.statusAktif ? 'Aktif' : 'Non-Aktif'}
                      </span>
                    </td>
                    <td className="p-2.5 border-r text-[11px] text-slate-500">{t.keterangan}</td>
                    <td className="p-2.5 text-center">
                      {currentRole === 'ADMIN' && (
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEditTax(t)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {t.kodePajak !== 'NON' && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Hapus pengaturan pajak ${t.namaPajak}?`)) {
                                  deleteTaxSetting(t.id);
                                }
                              }}
                              className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab F: Sumber Dana */}
      {activeTab === 'SUMBER_DANA' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4 max-w-3xl">
          <div className="border-b pb-3">
            <h2 className="text-sm font-bold text-slate-900">Master Sumber Dana</h2>
            <p className="text-xs text-slate-500">Daftar alokasi anggaran revitalisasi sekolah</p>
          </div>

          {currentRole !== 'VIEWER' && (
            <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
              <input
                type="text"
                placeholder="Kode"
                value={newFundCode}
                onChange={(e) => setNewFundCode(e.target.value)}
                className="w-24 px-3 py-1.5 bg-white border rounded font-mono uppercase"
              />
              <input
                type="text"
                placeholder="Nama Sumber Dana (misal: Bantuan Pemerintah Revitalisasi TA 2026)"
                value={newFundName}
                onChange={(e) => setNewFundName(e.target.value)}
                className="flex-1 px-3 py-1.5 bg-white border rounded"
              />
              <button
                type="button"
                onClick={() => {
                  if (newFundName.trim()) {
                    addFundSource({
                      kode: newFundCode.toUpperCase() || 'FND',
                      nama: newFundName.trim(),
                    });
                    setNewFundName('');
                    setNewFundCode('');
                  }
                }}
                className="px-3.5 py-1.5 bg-emerald-700 text-white rounded font-semibold hover:bg-emerald-800"
              >
                Tambah
              </button>
            </div>
          )}

          <div className="divide-y border rounded-lg text-xs">
            {fundSources.map((f) => (
              <div key={f.id} className="p-3 flex items-center justify-between hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <span className="font-mono bg-slate-100 px-2 py-0.5 rounded font-bold text-slate-700">
                    {f.kode}
                  </span>
                  <div>
                    <span className="font-semibold text-slate-900">{f.nama}</span>
                    {f.keterangan && <p className="text-[11px] text-slate-400">{f.keterangan}</p>}
                  </div>
                </div>
                {currentRole === 'ADMIN' && (
                  <button
                    onClick={() => deleteFundSource(f.id)}
                    className="text-rose-500 hover:text-rose-700 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab G: Kegiatan / Pekerjaan */}
      {activeTab === 'KEGIATAN' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4 max-w-3xl">
          <div className="border-b pb-3">
            <h2 className="text-sm font-bold text-slate-900">Master Kegiatan / Sub-Pekerjaan Fisik</h2>
            <p className="text-xs text-slate-500">Objek pekerjaan konstruksi / rehabilitasi sekolah</p>
          </div>

          {currentRole !== 'VIEWER' && (
            <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
              <input
                type="text"
                placeholder="Kode"
                value={newActCode}
                onChange={(e) => setNewActCode(e.target.value)}
                className="w-24 px-3 py-1.5 bg-white border rounded font-mono uppercase"
              />
              <input
                type="text"
                placeholder="Nama Kegiatan (misal: Pembangunan Pagar Keliling & Gapura)"
                value={newActName}
                onChange={(e) => setNewActName(e.target.value)}
                className="flex-1 px-3 py-1.5 bg-white border rounded"
              />
              <button
                type="button"
                onClick={() => {
                  if (newActName.trim()) {
                    addActivity({
                      kode: newActCode.toUpperCase() || 'ACT',
                      nama: newActName.trim(),
                    });
                    setNewActName('');
                    setNewActCode('');
                  }
                }}
                className="px-3.5 py-1.5 bg-emerald-700 text-white rounded font-semibold hover:bg-emerald-800"
              >
                Tambah
              </button>
            </div>
          )}

          <div className="divide-y border rounded-lg text-xs">
            {activities.map((a) => (
              <div key={a.id} className="p-3 flex items-center justify-between hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <span className="font-mono bg-slate-100 px-2 py-0.5 rounded font-bold text-slate-700">
                    {a.kode}
                  </span>
                  <div>
                    <span className="font-semibold text-slate-900">{a.nama}</span>
                    {a.keterangan && <p className="text-[11px] text-slate-400">{a.keterangan}</p>}
                  </div>
                </div>
                {currentRole === 'ADMIN' && (
                  <button
                    onClick={() => deleteActivity(a.id)}
                    className="text-rose-500 hover:text-rose-700 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab H: Format Penomoran Dokumen */}
      {activeTab === 'PENOMORAN' && (
        <form onSubmit={handleSaveNumbering} className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4 max-w-5xl">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Pengaturan Penomoran Otomatis Kwitansi & BAST</h2>
              <p className="text-xs text-slate-500">
                Konfigurasikan format nomor Kwitansi dan BAST berdasarkan bulan, kode kegiatan, atau urut global untuk mempermudah pelacakan SPJ
              </p>
            </div>
            {currentRole === 'ADMIN' && (
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-semibold hover:bg-emerald-800 transition-colors flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan Format</span>
              </button>
            )}
          </div>

          <NumberingConfigPanel
            value={numberingForm}
            onChange={setNumberingForm}
            activities={activities}
            canEdit={currentRole === 'ADMIN'}
            transactionCount={transactions.length}
            onReapplyAll={(cfg) => {
              setNumberingForm(cfg);
              reapplyAllSpjNumbers(cfg);
            }}
          />
        </form>
      )}

      {/* Modal Add/Edit Vendor */}
      {isVendorModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveVendor} className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-5 border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">
              {vendorEditId ? 'Edit Toko / Rekanan' : 'Tambah Toko / Rekanan Baru'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nama Toko / Usaha *</label>
                <input
                  type="text"
                  value={vendorForm.namaToko}
                  onChange={(e) => setVendorForm({ ...vendorForm, namaToko: e.target.value })}
                  placeholder="UD Mitra Medas"
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nama Pemilik / Direktur</label>
                <input
                  type="text"
                  value={vendorForm.namaPemilik}
                  onChange={(e) => setVendorForm({ ...vendorForm, namaPemilik: e.target.value })}
                  placeholder="Nama pemilik"
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">NPWP / NIK</label>
                <input
                  type="text"
                  value={vendorForm.npwpNik}
                  onChange={(e) => setVendorForm({ ...vendorForm, npwpNik: e.target.value })}
                  placeholder="01.234.567.8-901.000"
                  className="w-full px-3 py-2 border rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">NITKU (Jika ada)</label>
                <input
                  type="text"
                  value={vendorForm.nitku}
                  onChange={(e) => setVendorForm({ ...vendorForm, nitku: e.target.value })}
                  placeholder="22 digit NITKU"
                  className="w-full px-3 py-2 border rounded-lg font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Alamat Domisili</label>
                <input
                  type="text"
                  value={vendorForm.alamat}
                  onChange={(e) => setVendorForm({ ...vendorForm, alamat: e.target.value })}
                  placeholder="Alamat lengkap toko"
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nomor HP / WhatsApp</label>
                <input
                  type="text"
                  value={vendorForm.noHp}
                  onChange={(e) => setVendorForm({ ...vendorForm, noHp: e.target.value })}
                  placeholder="0819..."
                  className="w-full px-3 py-2 border rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nama Bank</label>
                <input
                  type="text"
                  value={vendorForm.namaBank}
                  onChange={(e) => setVendorForm({ ...vendorForm, namaBank: e.target.value })}
                  placeholder="Bank NTB Syariah / BRI"
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Nomor Rekening</label>
                <input
                  type="text"
                  value={vendorForm.noRekening}
                  onChange={(e) => setVendorForm({ ...vendorForm, noRekening: e.target.value })}
                  placeholder="Nomor rekening bank"
                  className="w-full px-3 py-2 border rounded-lg font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setIsVendorModalOpen(false)}
                className="px-3.5 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg"
              >
                Simpan Rekanan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Add/Edit Tax Setting */}
      {isTaxModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveTax} className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-5 border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">
              {taxEditId ? 'Edit Pengaturan Pajak' : 'Tambah Pengaturan Pajak Baru'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Kode Pajak *</label>
                <input
                  type="text"
                  value={taxForm.kodePajak}
                  onChange={(e) => setTaxForm({ ...taxForm, kodePajak: e.target.value })}
                  placeholder="PPh 22 / PPN 11%"
                  className="w-full px-3 py-2 border rounded-lg font-mono"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tarif Pajak (%) *</label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={taxForm.tarifPersen}
                  onChange={(e) => setTaxForm({ ...taxForm, tarifPersen: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border rounded-lg font-mono font-bold"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Nama / Uraian Pajak *</label>
                <input
                  type="text"
                  value={taxForm.namaPajak}
                  onChange={(e) => setTaxForm({ ...taxForm, namaPajak: e.target.value })}
                  placeholder="PPh Pasal 22 Belanja Material"
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Dasar Pengenaan (DPP)</label>
                <select
                  value={taxForm.dasarPengenaan}
                  onChange={(e) => setTaxForm({ ...taxForm, dasarPengenaan: e.target.value as any })}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="BRUTO">Nilai Bruto Penuh</option>
                  <option value="DPP_100_111">DPP 100/111 (Termasuk PPN 11%)</option>
                  <option value="DPP_100_112">DPP 100/112 (Termasuk PPN 12%)</option>
                  <option value="CUSTOM">Kustom / Nilai Bersih</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Sifat Pajak</label>
                <select
                  value={taxForm.sifatPajak}
                  onChange={(e) => setTaxForm({ ...taxForm, sifatPajak: e.target.value as any })}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="POTONGAN">Potongan (Mengurangi Kas Rekanan)</option>
                  <option value="PUNGUTAN">Pungutan Bendahara</option>
                  <option value="TIDAK_DIPOTONG">Tidak Dipotong</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Keterangan / Landasan Juknis</label>
                <input
                  type="text"
                  value={taxForm.keterangan}
                  onChange={(e) => setTaxForm({ ...taxForm, keterangan: e.target.value })}
                  placeholder="Berdasarkan PMK dan Petunjuk Teknis Revitalisasi 2026"
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setIsTaxModalOpen(false)}
                className="px-3.5 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg"
              >
                Simpan Ketentuan Pajak
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
