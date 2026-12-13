import React, { useState, useEffect } from 'react';
import {
  Scale,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  SlidersHorizontal,
  ArrowRight,
  RotateCcw,
  Save,
  Lock,
  Unlock,
  Package,
  Hammer,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BudgetBalanceConfig } from '../../types';
import { formatRupiah } from '../../utils/formatters';
import { DEFAULT_BUDGET_BALANCE_CONFIG } from '../../utils/budgetBalance';

interface BudgetBalanceControlPanelProps {
  compact?: boolean;
  defaultOpenSettings?: boolean;
}

export const BudgetBalanceControlPanel: React.FC<BudgetBalanceControlPanelProps> = ({
  compact = false,
  defaultOpenSettings = false,
}) => {
  const {
    budgetBalanceReport,
    budgetBalanceConfig,
    updateBudgetBalanceConfig,
    setCurrentView,
    currentRole,
  } = useApp();

  const [showSettings, setShowSettings] = useState(defaultOpenSettings);
  const [draftConfig, setDraftConfig] = useState<BudgetBalanceConfig>(budgetBalanceConfig);

  useEffect(() => {
    setDraftConfig(budgetBalanceConfig);
  }, [budgetBalanceConfig]);

  const r = budgetBalanceReport;

  const isDanger = r.status === 'MELEBIHI_BATAS';
  const isWarning = r.status === 'WASPADA';

  const containerBorder = isDanger
    ? 'border-rose-300 bg-rose-50/30'
    : isWarning
    ? 'border-amber-300 bg-amber-50/20'
    : 'border-emerald-200 bg-white';

  const statusBadgeClass = isDanger
    ? 'bg-rose-600 text-white border-rose-700'
    : isWarning
    ? 'bg-amber-500 text-slate-950 border-amber-600'
    : 'bg-emerald-700 text-white border-emerald-800';

  // Gauge scale for Upah bar: show 0% to max(50%, upahPct + 5) so the 35% cap marker is prominent
  const upahScaleMax = Math.max(50, Math.ceil((r.upahTerhadapAnggaranPct + 5) / 10) * 10);
  const upahMarkerPosPct = Math.min(100, (r.maxUpahPct / upahScaleMax) * 100);
  const upahFillPct = Math.min(100, (r.upahTerhadapAnggaranPct / upahScaleMax) * 100);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const maxUpah = Math.min(99, Math.max(1, Number(draftConfig.maxUpahPct) || 35));
    const targetMat = Math.min(100, Math.max(1, Number(draftConfig.targetMaterialPct) || 100 - maxUpah));
    updateBudgetBalanceConfig({
      ...draftConfig,
      maxUpahPct: maxUpah,
      targetMaterialPct: targetMat,
      customPaguAnggaran: Math.max(0, Number(draftConfig.customPaguAnggaran) || 0),
    });
    setShowSettings(false);
  };

  const handleResetDefaultRatio = () => {
    setDraftConfig((prev) => ({
      ...prev,
      maxUpahPct: DEFAULT_BUDGET_BALANCE_CONFIG.maxUpahPct,
      targetMaterialPct: DEFAULT_BUDGET_BALANCE_CONFIG.targetMaterialPct,
    }));
  };

  return (
    <div className={`rounded-xl border shadow-xs p-4 sm:p-5 space-y-4 transition-colors ${containerBorder}`}>
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${
              isDanger
                ? 'bg-rose-600 text-white'
                : isWarning
                ? 'bg-amber-500 text-slate-950'
                : 'bg-emerald-700 text-white'
            }`}
          >
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Kontrol Keseimbangan Anggaran: Material ({r.targetMaterialPct}%) vs Upah Tukang (Maks. {r.maxUpahPct}%)
              </h2>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${statusBadgeClass}`}
              >
                {isDanger ? (
                  <ShieldAlert className="w-3 h-3" />
                ) : isWarning ? (
                  <AlertTriangle className="w-3 h-3" />
                ) : (
                  <ShieldCheck className="w-3 h-3" />
                )}
                <span>{r.statusLabel}</span>
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              Basis seluruh anggaran: <strong className="text-slate-900 font-mono">{formatRupiah(r.totalAnggaran)}</strong>{' '}
              <span className="text-slate-500">({r.anggaranSourceLabel})</span>
              {' · '}
              <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                {r.config.strictBlockOnExceed ? (
                  <>
                    <Lock className="w-3 h-3 text-emerald-700" />
                    <span>Blokir otomatis aktif jika upah &gt; {r.maxUpahPct}%</span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-3 h-3 text-amber-600" />
                    <span>Mode peringatan (tidak memblokir)</span>
                  </>
                )}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {!compact && currentRole !== 'VIEWER' && (
            <button
              type="button"
              onClick={() => setShowSettings((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-lg text-xs font-semibold transition-all shadow-2xs"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700" />
              <span>{showSettings ? 'Tutup Pengaturan' : `Atur Pagu & Batas ${r.targetMaterialPct}:${r.maxUpahPct}`}</span>
            </button>
          )}
          {compact && (
            <button
              type="button"
              onClick={() => setCurrentView('material-analysis')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded-lg text-xs font-semibold transition-all shadow-xs"
            >
              <span>Rincian & Kontrol {r.targetMaterialPct}:{r.maxUpahPct}</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
            </button>
          )}
        </div>
      </div>

      {/* Inline Configuration Drawer (Full Mode) */}
      {!compact && showSettings && (
        <form
          onSubmit={handleSaveConfig}
          className="bg-slate-50 border border-slate-300 rounded-xl p-4 space-y-4 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
            <span className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Pengaturan Pagu Anggaran & Aturan Keseimbangan Material vs Upah
            </span>
            <button
              type="button"
              onClick={handleResetDefaultRatio}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-900"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Standar (Material 65% : Upah Maks 35%)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            <div className="md:col-span-4">
              <label className="block font-semibold text-slate-700 mb-1">Sumber Nilai Seluruh Anggaran</label>
              <select
                value={draftConfig.paguAnggaranMode}
                onChange={(e) =>
                  setDraftConfig((prev) => ({
                    ...prev,
                    paguAnggaranMode: e.target.value as 'AUTO_PENERIMAAN' | 'CUSTOM_PAGU',
                    customPaguAnggaran:
                      e.target.value === 'CUSTOM_PAGU' && prev.customPaguAnggaran <= 0
                        ? r.totalAnggaran
                        : prev.customPaguAnggaran,
                  }))
                }
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="AUTO_PENERIMAAN">
                  Otomatis dari Penerimaan Dana ({formatRupiah(r.totalPenerimaanDana)})
                </option>
                <option value="CUSTOM_PAGU">Tetapkan Pagu Anggaran Total (RAB)</option>
              </select>
            </div>

            {draftConfig.paguAnggaranMode === 'CUSTOM_PAGU' && (
              <div className="md:col-span-3">
                <label className="block font-semibold text-slate-700 mb-1">Total Pagu Anggaran (Rp)</label>
                <input
                  type="number"
                  min={0}
                  step={100000}
                  value={draftConfig.customPaguAnggaran}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      customPaguAnggaran: Number(e.target.value) || 0,
                    }))
                  }
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  required
                />
              </div>
            )}

            <div className={draftConfig.paguAnggaranMode === 'CUSTOM_PAGU' ? 'md:col-span-2' : 'md:col-span-3'}>
              <label className="block font-semibold text-slate-700 mb-1">Batas Maks. Upah (%)</label>
              <input
                type="number"
                min={1}
                max={99}
                value={draftConfig.maxUpahPct}
                onChange={(e) => {
                  const val = Math.min(99, Math.max(1, Number(e.target.value) || 35));
                  setDraftConfig((prev) => ({
                    ...prev,
                    maxUpahPct: val,
                    targetMaterialPct: 100 - val,
                  }));
                }}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono font-bold text-amber-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className={draftConfig.paguAnggaranMode === 'CUSTOM_PAGU' ? 'md:col-span-3' : 'md:col-span-2'}>
              <label className="block font-semibold text-slate-700 mb-1">Alokasi Material (%)</label>
              <input
                type="number"
                min={1}
                max={99}
                value={draftConfig.targetMaterialPct}
                onChange={(e) => {
                  const val = Math.min(99, Math.max(1, Number(e.target.value) || 65));
                  setDraftConfig((prev) => ({
                    ...prev,
                    targetMaterialPct: val,
                    maxUpahPct: 100 - val,
                  }));
                }}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono font-bold text-emerald-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className={draftConfig.paguAnggaranMode === 'CUSTOM_PAGU' ? 'md:col-span-12' : 'md:col-span-3 flex items-end'}>
              <label className="flex items-center gap-2 p-2 bg-white border border-slate-300 rounded-lg cursor-pointer w-full">
                <input
                  type="checkbox"
                  checked={draftConfig.strictBlockOnExceed}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({ ...prev, strictBlockOnExceed: e.target.checked }))
                  }
                  className="rounded text-emerald-600"
                />
                <span className="font-semibold text-slate-800">
                  Blokir simpan transaksi upah jika melebihi {draftConfig.maxUpahPct}% anggaran
                </span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                setDraftConfig(budgetBalanceConfig);
                setShowSettings(false);
              }}
              className="px-3.5 py-1.5 text-slate-600 hover:bg-slate-200 rounded-lg font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Terapkan Kontrol Anggaran</span>
            </button>
          </div>
        </form>
      )}

      {/* 4 Summary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* 1. Target Material 65% */}
        <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-900">
            <span>BELANJA MATERIAL ({r.targetMaterialPct}%)</span>
            <Package className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-lg font-black font-mono text-slate-950 mt-1">
            {formatRupiah(r.realisasiMaterialBruto)}
          </div>
          <div className="text-[11px] text-emerald-800 mt-1 flex items-center justify-between">
            <span className="font-bold">{r.materialTerhadapAnggaranPct}% dari anggaran</span>
            <span className="font-mono text-slate-600">Target: {formatRupiah(r.targetMaterialRp, false)}</span>
          </div>
        </div>

        {/* 2. Batas Upah 35% */}
        <div
          className={`rounded-xl p-3.5 border ${
            isDanger
              ? 'bg-rose-50 border-rose-300'
              : isWarning
              ? 'bg-amber-50 border-amber-300'
              : 'bg-amber-50/50 border-amber-200'
          }`}
        >
          <div
            className={`flex items-center justify-between text-[11px] font-bold ${
              isDanger ? 'text-rose-900' : 'text-amber-900'
            }`}
          >
            <span>UPAH TUKANG (MAKS. {r.maxUpahPct}%)</span>
            <Hammer className={`w-4 h-4 ${isDanger ? 'text-rose-600' : 'text-amber-600'}`} />
          </div>
          <div className={`text-lg font-black font-mono mt-1 ${isDanger ? 'text-rose-700' : 'text-slate-950'}`}>
            {formatRupiah(r.realisasiUpahBruto)}
          </div>
          <div className="text-[11px] mt-1 flex items-center justify-between">
            <span className={`font-bold ${isDanger ? 'text-rose-700' : 'text-amber-800'}`}>
              {r.upahTerhadapAnggaranPct}% dari anggaran
            </span>
            <span className="font-mono text-slate-600">Maks: {formatRupiah(r.batasMaksUpahRp, false)}</span>
          </div>
        </div>

        {/* 3. Sisa Plafon Upah / Kelebihan */}
        <div
          className={`rounded-xl p-3.5 border ${
            r.sisaPlafonUpahRp < 0 ? 'bg-rose-100/70 border-rose-300' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
            <span>{r.sisaPlafonUpahRp < 0 ? 'KELEBIHAN BATAS UPAH' : 'SISA PLAFON UPAH TUKANG'}</span>
            <Wallet className={`w-4 h-4 ${r.sisaPlafonUpahRp < 0 ? 'text-rose-600' : 'text-slate-500'}`} />
          </div>
          <div
            className={`text-lg font-black font-mono mt-1 ${
              r.sisaPlafonUpahRp < 0 ? 'text-rose-700' : 'text-emerald-800'
            }`}
          >
            {r.sisaPlafonUpahRp < 0
              ? `-${formatRupiah(Math.abs(r.sisaPlafonUpahRp))}`
              : formatRupiah(r.sisaPlafonUpahRp)}
          </div>
          <div className="text-[11px] text-slate-600 mt-1">
            {r.sisaPlafonUpahRp < 0
              ? `Melebihi plafon ${r.maxUpahPct}% anggaran`
              : `Sisa alokasi material: ${formatRupiah(r.sisaTargetMaterialRp, false)}`}
          </div>
        </div>

        {/* 4. Rasio Keseimbangan Langsung */}
        <div className="bg-slate-900 text-white rounded-xl p-3.5 border border-slate-800">
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-300">
            <span>RASIO REALISASI MAT : UPAH</span>
            <Scale className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-lg font-black font-mono mt-1 flex items-baseline gap-1.5">
            {r.kombinasiMaterialUpahBruto > 0 ? (
              <>
                <span className="text-emerald-400">{r.rasioMaterialVsUpahPct}%</span>
                <span className="text-slate-400 text-xs">:</span>
                <span className={r.isRasioTidakSeimbang ? 'text-rose-400' : 'text-amber-300'}>
                  {r.rasioUpahVsMaterialPct}%
                </span>
              </>
            ) : (
              <span className="text-slate-400 text-sm">Belum ada realisasi</span>
            )}
          </div>
          <div className="text-[11px] text-slate-300 mt-1">
            Standar ideal: <strong className="text-white">{r.targetMaterialPct}% : {r.maxUpahPct}%</strong>
          </div>
        </div>
      </div>

      {/* Dual Visual Progress Gauges */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
        {/* Gauge A: Upah Tukang vs Batas Maksimal 35% */}
        <div className="bg-white/90 rounded-xl p-3.5 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800">
              Posisi Upah Tukang terhadap Batas Maksimal {r.maxUpahPct}% Anggaran
            </span>
            <span className={`font-mono font-black ${isDanger ? 'text-rose-600' : 'text-amber-700'}`}>
              {r.upahTerhadapAnggaranPct}% / {r.maxUpahPct}%
            </span>
          </div>

          <div className="relative w-full h-4 bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
            {/* Safe zone highlight up to 35% */}
            <div
              className="absolute inset-y-0 left-0 bg-emerald-50/70"
              style={{ width: `${upahMarkerPosPct}%` }}
            />
            {/* Actual fill */}
            <div
              className={`relative h-full transition-all duration-300 ${
                isDanger ? 'bg-rose-600' : isWarning ? 'bg-amber-500' : 'bg-amber-400'
              }`}
              style={{ width: `${upahFillPct}%` }}
            />
            {/* Threshold 35% Vertical Marker */}
            <div
              className="absolute inset-y-0 w-0.5 bg-rose-700 z-10"
              style={{ left: `${upahMarkerPosPct}%` }}
              title={`Batas Maksimal Upah Tukang: ${r.maxUpahPct}% (${formatRupiah(r.batasMaksUpahRp)})`}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-500">
            <span>0%</span>
            <span className="font-bold text-rose-700">
              Batas Maks. {r.maxUpahPct}% = {formatRupiah(r.batasMaksUpahRp)}
            </span>
            <span>Skala {upahScaleMax}%</span>
          </div>
        </div>

        {/* Gauge B: Belanja Material vs Target 65% + Komposisi Total */}
        <div className="bg-white/90 rounded-xl p-3.5 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800">
              Realisasi Material terhadap Alokasi {r.targetMaterialPct}% Anggaran
            </span>
            <span className="font-mono font-black text-emerald-700">
              {r.materialTerhadapAnggaranPct}% / {r.targetMaterialPct}%
            </span>
          </div>

          <div className="relative w-full h-4 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 flex">
            <div
              className="bg-emerald-600 h-full transition-all duration-300"
              style={{ width: `${Math.min(100, r.materialTerhadapAnggaranPct)}%` }}
              title={`Material: ${formatRupiah(r.realisasiMaterialBruto)} (${r.materialTerhadapAnggaranPct}%)`}
            />
            <div
              className={`${isDanger ? 'bg-rose-600' : 'bg-amber-500'} h-full transition-all duration-300`}
              style={{
                width: `${Math.min(
                  Math.max(0, 100 - r.materialTerhadapAnggaranPct),
                  r.upahTerhadapAnggaranPct
                )}%`,
              }}
              title={`Upah Tukang: ${formatRupiah(r.realisasiUpahBruto)} (${r.upahTerhadapAnggaranPct}%)`}
            />
            <div
              className="bg-blue-500 h-full transition-all duration-300"
              style={{
                width: `${Math.min(
                  Math.max(0, 100 - r.materialTerhadapAnggaranPct - r.upahTerhadapAnggaranPct),
                  r.lainnyaTerhadapAnggaranPct
                )}%`,
              }}
              title={`Jasa/Alat/Lainnya: ${formatRupiah(r.realisasiLainnyaBruto)} (${r.lainnyaTerhadapAnggaranPct}%)`}
            />
            {/* Target 65% marker */}
            <div
              className="absolute inset-y-0 w-0.5 bg-emerald-950/70 z-10"
              style={{ left: `${Math.min(100, r.targetMaterialPct)}%` }}
              title={`Target Alokasi Material: ${r.targetMaterialPct}% (${formatRupiah(r.targetMaterialRp)})`}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-600">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-emerald-600 inline-block" />
                <span>Material {r.materialTerhadapAnggaranPct}%</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className={`w-2 h-2 rounded-xs inline-block ${isDanger ? 'bg-rose-600' : 'bg-amber-500'}`} />
                <span>Upah {r.upahTerhadapAnggaranPct}%</span>
              </span>
              {r.realisasiLainnyaBruto > 0 && (
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-xs bg-blue-500 inline-block" />
                  <span>Jasa/Lain {r.lainnyaTerhadapAnggaranPct}%</span>
                </span>
              )}
            </div>
            <span className="font-bold text-emerald-800">
              Target {r.targetMaterialPct}% = {formatRupiah(r.targetMaterialRp)}
            </span>
          </div>
        </div>
      </div>

      {/* Recommendation Footer Banner */}
      <div
        className={`rounded-lg px-3.5 py-2.5 text-xs flex items-start gap-2.5 border ${
          isDanger
            ? 'bg-rose-100/80 border-rose-300 text-rose-950'
            : isWarning
            ? 'bg-amber-50 border-amber-300 text-amber-950'
            : 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
        }`}
      >
        {isDanger ? (
          <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
        ) : isWarning ? (
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        ) : (
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        )}
        <p className="leading-relaxed">{r.recommendation}</p>
      </div>
    </div>
  );
};
