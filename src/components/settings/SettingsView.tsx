import React, { useState, useEffect } from 'react';
import { Settings, Building2, Hash, ShieldCheck, Printer, Save, CheckCircle2, Code2, Phone, MessageCircle, Scale, RotateCcw, Wallet, Landmark } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SchoolProfile, NumberingConfig, BudgetBalanceConfig, TaxPaymentSourceMode } from '../../types';
import { TaxDisclaimerNotice } from '../common/TaxDisclaimerNotice';
import { NumberingConfigPanel } from '../common/NumberingConfigPanel';
import { APP_DEVELOPER } from '../../data/developerInfo';
import { DEFAULT_BUDGET_BALANCE_CONFIG } from '../../utils/budgetBalance';
import { formatRupiah } from '../../utils/formatters';
import { getKasReconciliationSummary, generateBkuEntries } from '../../utils/ledgerGenerator';

export const SettingsView: React.FC = () => {
  const {
    schoolProfile,
    updateSchoolProfile,
    numberingConfig,
    updateNumberingConfig,
    budgetBalanceConfig,
    updateBudgetBalanceConfig,
    budgetBalanceReport,
    taxPaymentSource,
    updateTaxPaymentSource,
    reapplyAllSpjNumbers,
    activities,
    transactions,
    kasMovements,
    currentRole,
    setCurrentView,
  } = useApp();

  const [profile, setProfile] = useState<SchoolProfile>(schoolProfile);
  const [numbering, setNumbering] = useState<NumberingConfig>(numberingConfig);
  const [balanceCfg, setBalanceCfg] = useState<BudgetBalanceConfig>(budgetBalanceConfig);
  const [taxPayMode, setTaxPayMode] = useState<TaxPaymentSourceMode>(taxPaymentSource);

  const kasSummary = React.useMemo(
    () => getKasReconciliationSummary(transactions, kasMovements, taxPayMode),
    [transactions, kasMovements, taxPayMode]
  );

  const taxAccountPreview = React.useMemo(() => {
    const entries = generateBkuEntries(transactions, kasMovements, taxPayMode);
    let viaTunai = 0;
    let viaBank = 0;
    let countTunai = 0;
    let countBank = 0;
    entries.forEach((e) => {
      if (e.kategori === 'SETOR_PAJAK') {
        if (e.akunKas === 'TUNAI') {
          viaTunai += e.pengeluaran;
          countTunai += 1;
        } else {
          viaBank += e.pengeluaran;
          countBank += 1;
        }
      }
    });
    return { viaTunai, viaBank, countTunai, countBank };
  }, [transactions, kasMovements, taxPayMode]);

  useEffect(() => {
    setProfile(schoolProfile);
  }, [schoolProfile]);

  useEffect(() => {
    setNumbering(numberingConfig);
  }, [numberingConfig]);

  useEffect(() => {
    setBalanceCfg(budgetBalanceConfig);
  }, [budgetBalanceConfig]);

  useEffect(() => {
    setTaxPayMode(taxPaymentSource);
  }, [taxPaymentSource]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolProfile(profile);
    updateNumberingConfig(numbering);
    updateBudgetBalanceConfig(balanceCfg);
    updateTaxPaymentSource(taxPayMode);
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl">
      {/* Top Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-emerald-700" />
            <span>Pengaturan Sistem SIMKEU Revitalisasi 2026</span>
          </h1>
          <p className="text-xs text-slate-500">
            Konfigurasi identitas lembaga, kepala sekolah, bendahara, format penomoran, dan preferensi cetak
          </p>
        </div>
      </div>

      <TaxDisclaimerNotice />

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card 1: Identitas Sekolah & Program */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="border-b pb-2 flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
            <Building2 className="w-4 h-4 text-emerald-700" />
            <span>Identitas Sekolah & Program Revitalisasi</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Satuan Pendidikan</label>
              <input
                type="text"
                value={profile.namaSekolah}
                onChange={(e) => setProfile({ ...profile, namaSekolah: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg font-medium"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Program Anggaran</label>
              <input
                type="text"
                value={profile.namaProgram}
                onChange={(e) => setProfile({ ...profile, namaProgram: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg font-semibold text-emerald-800"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tahun Anggaran</label>
              <input
                type="text"
                value={profile.tahunAnggaran}
                onChange={(e) => setProfile({ ...profile, tahunAnggaran: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg font-mono font-bold"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">NPSN</label>
              <input
                type="text"
                value={profile.npsn}
                onChange={(e) => setProfile({ ...profile, npsn: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Alamat Lembaga (Dusun / Jalan)</label>
              <input
                type="text"
                value={profile.alamat}
                onChange={(e) => setProfile({ ...profile, alamat: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Desa / Kelurahan</label>
              <input
                type="text"
                value={profile.desaKelurahan}
                onChange={(e) => setProfile({ ...profile, desaKelurahan: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kabupaten / Kota</label>
              <input
                type="text"
                value={profile.kabupatenKota}
                onChange={(e) => setProfile({ ...profile, kabupatenKota: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Card 2: Penandatangan Resmi Dokumen */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="border-b pb-2 flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>Pejabat Penandatangan Resmi (Kwitansi & Laporan)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border space-y-2">
              <span className="font-bold text-slate-900 block text-xs">Kepala Sekolah</span>
              <div>
                <label className="block text-slate-600 mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={profile.namaKepalaSekolah}
                  onChange={(e) => setProfile({ ...profile, namaKepalaSekolah: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white border rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">NIP</label>
                <input
                  type="text"
                  value={profile.nipKepalaSekolah}
                  onChange={(e) => setProfile({ ...profile, nipKepalaSekolah: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white border rounded font-mono"
                />
              </div>
            </div>

            <div className="p-3 bg-amber-50/70 rounded-lg border border-amber-200 space-y-2">
              <span className="font-bold text-amber-950 block text-xs">Ketua Panitia Pembangunan (P2SP)</span>
              <div>
                <label className="block text-slate-600 mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={profile.namaKetuaP2sp || ''}
                  onChange={(e) => setProfile({ ...profile, namaKetuaP2sp: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white border border-amber-300 rounded font-bold"
                  placeholder="Lalu Dedi Kurniawan"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">NIP / Identitas</label>
                <input
                  type="text"
                  value={profile.nipKetuaP2sp || ''}
                  onChange={(e) => setProfile({ ...profile, nipKetuaP2sp: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white border border-amber-300 rounded font-mono"
                  placeholder="-"
                />
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border space-y-2">
              <span className="font-bold text-slate-900 block text-xs">Bendahara Pengeluaran / SPJ</span>
              <div>
                <label className="block text-slate-600 mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  value={profile.namaBendahara}
                  onChange={(e) => setProfile({ ...profile, namaBendahara: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white border rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">NIP</label>
                <input
                  type="text"
                  value={profile.nipBendahara}
                  onChange={(e) => setProfile({ ...profile, nipBendahara: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white border rounded font-mono"
                />
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border space-y-2 sm:col-span-2">
              <span className="font-bold text-slate-900 block text-xs">Pelaksana Revitalisasi</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    value={profile.namaPpk || ''}
                    onChange={(e) => setProfile({ ...profile, namaPpk: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white border rounded"
                    placeholder="LALU SUHERMAN"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">NIP (Opsional / Non-PNS)</label>
                  <input
                    type="text"
                    value={profile.nipPpk || ''}
                    onChange={(e) => setProfile({ ...profile, nipPpk: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white border rounded font-mono"
                    placeholder="-"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Format Penomoran Otomatis Kwitansi & BAST */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="border-b pb-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
              <Hash className="w-4 h-4 text-emerald-700" />
              <span>Format Penomoran Otomatis Kwitansi & BAST (Pelacakan SPJ)</span>
            </div>
          </div>

          <NumberingConfigPanel
            value={numbering}
            onChange={setNumbering}
            activities={activities}
            canEdit={currentRole === 'ADMIN'}
            transactionCount={transactions.length}
            onReapplyAll={(cfg) => {
              setNumbering(cfg);
              reapplyAllSpjNumbers(cfg);
            }}
          />
        </div>

        {/* Card 4: Kontrol Keseimbangan Material (65%) vs Upah Tukang (Maks. 35%) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="border-b pb-2 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
              <Scale className="w-4 h-4 text-emerald-700" />
              <span>Kontrol Keseimbangan Belanja Material (65%) vs Upah Tukang (Maks. 35%)</span>
            </div>
            <button
              type="button"
              onClick={() =>
                setBalanceCfg((prev) => ({
                  ...prev,
                  maxUpahPct: DEFAULT_BUDGET_BALANCE_CONFIG.maxUpahPct,
                  targetMaterialPct: DEFAULT_BUDGET_BALANCE_CONFIG.targetMaterialPct,
                }))
              }
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-900"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Standar 65% : 35%</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Sumber Basis Seluruh Anggaran</label>
              <select
                value={balanceCfg.paguAnggaranMode}
                onChange={(e) =>
                  setBalanceCfg((prev) => ({
                    ...prev,
                    paguAnggaranMode: e.target.value as 'AUTO_PENERIMAAN' | 'CUSTOM_PAGU',
                    customPaguAnggaran:
                      e.target.value === 'CUSTOM_PAGU' && prev.customPaguAnggaran <= 0
                        ? budgetBalanceReport.totalAnggaran
                        : prev.customPaguAnggaran,
                  }))
                }
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg"
              >
                <option value="AUTO_PENERIMAAN">
                  Otomatis dari Penerimaan Dana Bantuan ({formatRupiah(budgetBalanceReport.totalPenerimaanDana)})
                </option>
                <option value="CUSTOM_PAGU">Tetapkan Pagu Anggaran Total (RAB)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Batas Maks. Upah Tukang (%)</label>
              <input
                type="number"
                min={1}
                max={99}
                value={balanceCfg.maxUpahPct}
                onChange={(e) => {
                  const val = Math.min(99, Math.max(1, Number(e.target.value) || 35));
                  setBalanceCfg((prev) => ({ ...prev, maxUpahPct: val, targetMaterialPct: 100 - val }));
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold text-amber-800"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Alokasi Belanja Material (%)</label>
              <input
                type="number"
                min={1}
                max={99}
                value={balanceCfg.targetMaterialPct}
                onChange={(e) => {
                  const val = Math.min(99, Math.max(1, Number(e.target.value) || 65));
                  setBalanceCfg((prev) => ({ ...prev, targetMaterialPct: val, maxUpahPct: 100 - val }));
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold text-emerald-800"
              />
            </div>

            {balanceCfg.paguAnggaranMode === 'CUSTOM_PAGU' && (
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Nilai Pagu Anggaran Total RAB (Rp)</label>
                <input
                  type="number"
                  min={0}
                  step={100000}
                  value={balanceCfg.customPaguAnggaran}
                  onChange={(e) =>
                    setBalanceCfg((prev) => ({ ...prev, customPaguAnggaran: Number(e.target.value) || 0 }))
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold"
                />
              </div>
            )}

            <div className={balanceCfg.paguAnggaranMode === 'CUSTOM_PAGU' ? 'sm:col-span-2 flex items-end' : 'sm:col-span-4'}>
              <label className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer w-full">
                <input
                  type="checkbox"
                  checked={balanceCfg.strictBlockOnExceed}
                  onChange={(e) => setBalanceCfg((prev) => ({ ...prev, strictBlockOnExceed: e.target.checked }))}
                  className="rounded text-emerald-600"
                />
                <span className="font-semibold text-slate-800">
                  Blokir otomatis penyimpanan transaksi upah tukang jika melampaui batas maksimal {balanceCfg.maxUpahPct}% dari seluruh anggaran
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Card 5: Sumber Kas Pengambilan Potongan & Setoran Pajak */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="border-b pb-2 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
              <Wallet className="w-4 h-4 text-amber-600" />
              <span>Pengambilan Dana Potongan &amp; Penyetoran Pajak (Kas Tunai Bendahara)</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono flex-wrap">
              <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 font-bold">
                Kas Tunai Tersedia: {formatRupiah(kasSummary.saldoTunai)}
              </span>
              <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-900 border border-blue-200 font-bold">
                Kas Bank: {formatRupiah(kasSummary.saldoBank)}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Atur agar dana <strong>potongan &amp; penyetoran pajak</strong> (NTPN/NTPD) diambil dari <strong>Kas Tunai yang ada di Bendahara</strong> (bukan dari Rekening Bank), sehingga mutasi pengeluaran pajak langsung tercatat pada <strong>Buku Kas Tunai</strong> serta tersinkron ke <strong>BKU</strong> &amp; <strong>Buku Pembantu Bank</strong>.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <label
              className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-2.5 ${
                taxPayMode === 'AUTO_TUNAI'
                  ? 'bg-amber-50/80 border-amber-400 shadow-2xs ring-1 ring-amber-300'
                  : 'bg-slate-50 border-slate-200 hover:bg-white'
              }`}
            >
              <input
                type="radio"
                name="taxPayMode"
                value="AUTO_TUNAI"
                checked={taxPayMode === 'AUTO_TUNAI'}
                onChange={() => setTaxPayMode('AUTO_TUNAI')}
                className="mt-0.5 text-amber-600 focus:ring-amber-500"
              />
              <div>
                <div className="font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
                  <span>Kas Tunai Bendahara Tersedia</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                  Mengambil potongan/setoran pajak dari <strong>Kas Tunai Bendahara</strong> selama saldo tunai mencukupi pada tanggal setor; hanya memakai Kas Bank jika kas tunai belum ditarik/kurang.
                </p>
              </div>
            </label>

            <label
              className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-2.5 ${
                taxPayMode === 'TUNAI'
                  ? 'bg-emerald-50/80 border-emerald-400 shadow-2xs ring-1 ring-emerald-300'
                  : 'bg-slate-50 border-slate-200 hover:bg-white'
              }`}
            >
              <input
                type="radio"
                name="taxPayMode"
                value="TUNAI"
                checked={taxPayMode === 'TUNAI'}
                onChange={() => setTaxPayMode('TUNAI')}
                className="mt-0.5 text-emerald-600 focus:ring-emerald-500"
              />
              <div>
                <div className="font-bold text-slate-900">Selalu Kas Tunai Bendahara</div>
                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                  Seluruh potongan &amp; penyetoran pajak wajib diambil dari <strong>Kas Tunai Bendahara</strong> (Buku Kas Tunai), bukan rekening bank.
                </p>
              </div>
            </label>

            <label
              className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-2.5 ${
                taxPayMode === 'BANK'
                  ? 'bg-blue-50/80 border-blue-400 shadow-2xs ring-1 ring-blue-300'
                  : 'bg-slate-50 border-slate-200 hover:bg-white'
              }`}
            >
              <input
                type="radio"
                name="taxPayMode"
                value="BANK"
                checked={taxPayMode === 'BANK'}
                onChange={() => setTaxPayMode('BANK')}
                className="mt-0.5 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <div className="font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
                  <Landmark className="w-3.5 h-3.5 text-blue-700" />
                  <span>Kas Bank / Buku Bank</span>
                  <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">
                    Seimbang di Buku Bank
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                  Mencatat baik <strong>Penerimaan</strong> maupun <strong>Pengeluaran Setor Pajak</strong> di <strong>Buku Pembantu Bank</strong> sehingga saldo Buku Bank &amp; BKU tetap seimbang.
                </p>
              </div>
            </label>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-3 font-mono">
              <span className="text-slate-700 font-sans font-semibold">Simulasi Pajak Disetor saat ini:</span>
              <span className="px-2 py-0.5 rounded bg-amber-100/70 text-amber-900 border border-amber-200">
                Kas Tunai ({taxAccountPreview.countTunai} item): <strong>{formatRupiah(taxAccountPreview.viaTunai)}</strong>
              </span>
              <span className="px-2 py-0.5 rounded bg-blue-100/70 text-blue-900 border border-blue-200">
                Kas Bank ({taxAccountPreview.countBank} item): <strong>{formatRupiah(taxAccountPreview.viaBank)}</strong>
              </span>
            </div>

            {currentRole === 'ADMIN' && taxPayMode !== taxPaymentSource && (
              <button
                type="button"
                onClick={() => updateTaxPaymentSource(taxPayMode)}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Terapkan Sumber Kas Pajak Sekarang</span>
              </button>
            )}
          </div>
        </div>

        {/* Submit */}
        {currentRole === 'ADMIN' ? (
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-sm transition-all flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Seluruh Pengaturan</span>
            </button>
          </div>
        ) : (
          <div className="text-xs text-slate-500 italic text-right">
            Pengaturan hanya dapat diubah oleh peran Admin.
          </div>
        )}
      </form>

      {/* Card Informasi Pengembang Aplikasi */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="border-b pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
            <Code2 className="w-4 h-4 text-emerald-700" />
            <span>Pengembang Aplikasi</span>
          </div>
          <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
            Dukungan Teknis
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-600 to-red-800 text-white flex items-center justify-center font-bold text-lg shadow-sm border border-red-400">
              MH
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Pengembang & Konsultan Aplikasi
              </div>
              <div className="text-sm font-bold text-slate-900">
                {APP_DEVELOPER.nama}
              </div>
              <div className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5">
                <span className="font-semibold text-slate-700">HP / WhatsApp:</span>
                <span className="font-mono font-bold text-emerald-800">{APP_DEVELOPER.hpWa}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={APP_DEVELOPER.waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat WhatsApp</span>
            </a>
            <a
              href={APP_DEVELOPER.telLink}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors border border-slate-300"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Hubungi HP</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
