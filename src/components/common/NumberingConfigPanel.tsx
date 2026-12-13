import React, { useState, useMemo } from 'react';
import {
  Hash,
  FileText,
  FileCheck,
  Sparkles,
  RefreshCw,
  Calendar,
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { ActivityProject, MonthFormatStyle, NumberingConfig, NumberingMode } from '../../types';
import {
  NUMBERING_MODE_PRESETS,
  TEMPLATE_TOKENS,
  generateBastNumber,
  generateKwitansiNumber,
  getPresetTemplateForMode,
} from '../../utils/numberGenerator';

interface NumberingConfigPanelProps {
  value: NumberingConfig;
  onChange: (next: NumberingConfig) => void;
  activities: ActivityProject[];
  canEdit?: boolean;
  onReapplyAll?: (cfg: NumberingConfig) => void;
  transactionCount?: number;
}

const PREVIEW_MONTHS = [
  { val: '01', label: 'Januari (01 / I)' },
  { val: '02', label: 'Februari (02 / II)' },
  { val: '03', label: 'Maret (03 / III)' },
  { val: '04', label: 'April (04 / IV)' },
  { val: '05', label: 'Mei (05 / V)' },
  { val: '06', label: 'Juni (06 / VI)' },
  { val: '07', label: 'Juli (07 / VII)' },
  { val: '08', label: 'Agustus (08 / VIII)' },
  { val: '09', label: 'September (09 / IX)' },
  { val: '10', label: 'Oktober (10 / X)' },
  { val: '11', label: 'November (11 / XI)' },
  { val: '12', label: 'Desember (12 / XII)' },
];

export const NumberingConfigPanel: React.FC<NumberingConfigPanelProps> = ({
  value,
  onChange,
  activities,
  canEdit = true,
  onReapplyAll,
  transactionCount = 0,
}) => {
  const [previewMonth, setPreviewMonth] = useState('08');
  const [previewActivityId, setPreviewActivityId] = useState<string>(activities[0]?.id || 'act-1');
  const [confirmReapply, setConfirmReapply] = useState(false);

  const kwMode: NumberingMode = value.kwitansiMode || 'BY_MONTH';
  const bastMode: NumberingMode = value.bastMode || 'BY_MONTH_ACTIVITY';
  const kwTemplate = value.kwitansiTemplate ?? getPresetTemplateForMode('KWITANSI', kwMode);
  const bastTemplate = value.bastTemplate ?? getPresetTemplateForMode('BAST', bastMode);

  const handleModeChange = (docType: 'KWITANSI' | 'BAST', nextMode: NumberingMode) => {
    const presetTpl = getPresetTemplateForMode(docType, nextMode);
    if (docType === 'KWITANSI') {
      onChange({
        ...value,
        kwitansiMode: nextMode,
        kwitansiTemplate: presetTpl,
      });
    } else {
      onChange({
        ...value,
        bastMode: nextMode,
        bastTemplate: presetTpl,
      });
    }
  };

  const appendToken = (docType: 'KWITANSI' | 'BAST', token: string) => {
    if (!canEdit) return;
    if (docType === 'KWITANSI') {
      const base = (kwTemplate || '').trim();
      const next = base ? `${base}/${token}` : token;
      onChange({ ...value, kwitansiTemplate: next });
    } else {
      const base = (bastTemplate || '').trim();
      const next = base ? `${base}/${token}` : token;
      onChange({ ...value, bastTemplate: next });
    }
  };

  const previewDate = `${value.tahun || '2026'}-${previewMonth}-15`;

  const previewKwitansi = useMemo(() => {
    return generateKwitansiNumber(
      { ...value, kwitansiTemplate: kwTemplate },
      {
        tanggalTransaksi: previewDate,
        kegiatanId: previewActivityId,
        activities,
        customSeq: 1,
      }
    );
  }, [value, kwTemplate, previewDate, previewActivityId, activities]);

  const previewBast = useMemo(() => {
    return generateBastNumber(
      { ...value, bastTemplate: bastTemplate },
      {
        tanggalTransaksi: previewDate,
        kegiatanId: previewActivityId,
        activities,
        customSeq: 1,
      }
    );
  }, [value, bastTemplate, previewDate, previewActivityId, activities]);

  return (
    <div className="space-y-4">
      {/* Basic Identity & Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Prefix Transaksi</label>
          <input
            type="text"
            value={value.prefixTrx}
            onChange={(e) => onChange({ ...value, prefixTrx: e.target.value })}
            disabled={!canEdit}
            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono uppercase bg-white disabled:bg-slate-100"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Prefix Kwitansi</label>
          <input
            type="text"
            value={value.prefixKwitansi}
            onChange={(e) => onChange({ ...value, prefixKwitansi: e.target.value })}
            disabled={!canEdit}
            placeholder="KW"
            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono uppercase bg-white disabled:bg-slate-100"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Prefix BAST</label>
          <input
            type="text"
            value={value.prefixBast ?? '027/BAST'}
            onChange={(e) => onChange({ ...value, prefixBast: e.target.value })}
            disabled={!canEdit}
            placeholder="027/BAST"
            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono uppercase bg-white disabled:bg-slate-100"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Kode Unit / Program</label>
          <input
            type="text"
            value={value.kodeUnit}
            onChange={(e) => onChange({ ...value, kodeUnit: e.target.value })}
            disabled={!canEdit}
            placeholder="REV-SDN1MEDAS"
            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono uppercase bg-white disabled:bg-slate-100"
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">Tahun Anggaran</label>
          <input
            type="text"
            value={value.tahun}
            onChange={(e) => onChange({ ...value, tahun: e.target.value })}
            disabled={!canEdit}
            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono bg-white disabled:bg-slate-100"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Digit Nomor Urut</label>
          <select
            value={value.seqDigits || 3}
            onChange={(e) => onChange({ ...value, seqDigits: parseInt(e.target.value, 10) || 3 })}
            disabled={!canEdit}
            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono bg-white disabled:bg-slate-100"
          >
            <option value={2}>2 Digit (01, 02, ...)</option>
            <option value={3}>3 Digit (001, 002, ...)</option>
            <option value={4}>4 Digit (0001, 0002, ...)</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Format Token {'{BULAN}'}</label>
          <select
            value={value.monthFormat || 'ROMAN'}
            onChange={(e) => onChange({ ...value, monthFormat: e.target.value as MonthFormatStyle })}
            disabled={!canEdit}
            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
          >
            <option value="ROMAN">Angka Romawi (I, II, ..., VIII, XII)</option>
            <option value="NUMERIC">Dua Digit Angka (01, 02, ..., 08, 12)</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Urutan Global Berikutnya</label>
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="number"
              min={1}
              value={value.nextNumberKwitansi}
              onChange={(e) =>
                onChange({ ...value, nextNumberKwitansi: Math.max(1, parseInt(e.target.value, 10) || 1) })
              }
              disabled={!canEdit}
              title="Nomor urut berikutnya Kwitansi"
              className="w-full px-2 py-1.5 border border-slate-300 rounded-lg font-mono bg-white disabled:bg-slate-100"
            />
            <input
              type="number"
              min={1}
              value={value.syncBastWithKwitansi !== false ? value.nextNumberKwitansi : value.nextNumberBast ?? 1}
              onChange={(e) =>
                onChange({ ...value, nextNumberBast: Math.max(1, parseInt(e.target.value, 10) || 1) })
              }
              disabled={!canEdit || value.syncBastWithKwitansi !== false}
              title="Nomor urut berikutnya BAST"
              className="w-full px-2 py-1.5 border border-slate-300 rounded-lg font-mono bg-white disabled:bg-slate-100"
            />
          </div>
          <span className="text-[10px] text-slate-500">Kiri: Kwitansi · Kanan: BAST</span>
        </div>
      </div>

      {/* Format Kwitansi & BAST Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        {/* Kwitansi Config */}
        <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="font-bold text-emerald-950 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-emerald-700" />
              <span>Format Penomoran Kwitansi SPJ</span>
            </div>
            <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border border-emerald-200 text-emerald-800 font-semibold">
              Otomatis
            </span>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Basis Pola Penomoran:</label>
            <select
              value={kwMode}
              onChange={(e) => handleModeChange('KWITANSI', e.target.value as NumberingMode)}
              disabled={!canEdit}
              className="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded-lg font-medium text-slate-900"
            >
              {NUMBERING_MODE_PRESETS.map((p) => (
                <option key={p.mode} value={p.mode}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Template Pola Nomor Kwitansi:</label>
            <input
              type="text"
              value={kwTemplate}
              onChange={(e) => onChange({ ...value, kwitansiTemplate: e.target.value })}
              disabled={!canEdit}
              placeholder="{PREFIX}/{SEQ}/{UNIT}/{BULAN}/{TAHUN}"
              className="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded-lg font-mono text-slate-900"
            />
            {canEdit && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {TEMPLATE_TOKENS.map((t) => (
                  <button
                    key={`kw-${t.token}`}
                    type="button"
                    onClick={() => appendToken('KWITANSI', t.token)}
                    className="px-1.5 py-0.5 bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded text-[10px] font-mono transition-colors"
                    title={`Sisipkan ${t.label} (Contoh: ${t.example})`}
                  >
                    +{t.token}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* BAST Config */}
        <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/40 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="font-bold text-blue-950 flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-blue-700" />
              <span>Format Penomoran BAST Resmi</span>
            </div>
            <label className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-900 cursor-pointer">
              <input
                type="checkbox"
                checked={value.syncBastWithKwitansi !== false}
                onChange={(e) => onChange({ ...value, syncBastWithKwitansi: e.target.checked })}
                disabled={!canEdit}
                className="rounded border-blue-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Samakan Urutan dgn Kwitansi</span>
            </label>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Basis Pola Penomoran:</label>
            <select
              value={bastMode}
              onChange={(e) => handleModeChange('BAST', e.target.value as NumberingMode)}
              disabled={!canEdit}
              className="w-full px-2.5 py-1.5 bg-white border border-blue-300 rounded-lg font-medium text-slate-900"
            >
              {NUMBERING_MODE_PRESETS.map((p) => (
                <option key={p.mode} value={p.mode}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Template Pola Nomor BAST:</label>
            <input
              type="text"
              value={bastTemplate}
              onChange={(e) => onChange({ ...value, bastTemplate: e.target.value })}
              disabled={!canEdit}
              placeholder="{PREFIX}/{SEQ}/{KEGIATAN}/{BULAN}/{TAHUN}"
              className="w-full px-2.5 py-1.5 bg-white border border-blue-300 rounded-lg font-mono text-slate-900"
            />
            {canEdit && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {TEMPLATE_TOKENS.map((t) => (
                  <button
                    key={`bast-${t.token}`}
                    type="button"
                    onClick={() => appendToken('BAST', t.token)}
                    className="px-1.5 py-0.5 bg-white hover:bg-blue-100 text-blue-800 border border-blue-200 rounded text-[10px] font-mono transition-colors"
                    title={`Sisipkan ${t.label} (Contoh: ${t.example})`}
                  >
                    +{t.token}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Scoped Sequence Reset Options */}
      <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
        <div className="font-bold text-slate-800 flex items-center gap-1.5">
          <Hash className="w-3.5 h-3.5 text-emerald-700" />
          <span>Aturan Reset Nomor Urut Otomatis (Pelacakan SPJ)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="flex items-start gap-2 p-2.5 bg-white rounded-lg border border-slate-200 cursor-pointer hover:border-emerald-300 transition-colors">
            <input
              type="checkbox"
              checked={Boolean(value.resetSeqPerBulan)}
              onChange={(e) => onChange({ ...value, resetSeqPerBulan: e.target.checked })}
              disabled={!canEdit}
              className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <div>
              <div className="font-semibold text-slate-800 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                <span>Reset Nomor Urut Per Bulan</span>
              </div>
              <div className="text-[11px] text-slate-500">
                Nomor urut otomatis dimulai dari 001 lagi pada setiap bulan baru transaksi.
              </div>
            </div>
          </label>

          <label className="flex items-start gap-2 p-2.5 bg-white rounded-lg border border-slate-200 cursor-pointer hover:border-blue-300 transition-colors">
            <input
              type="checkbox"
              checked={Boolean(value.resetSeqPerKegiatan)}
              onChange={(e) => onChange({ ...value, resetSeqPerKegiatan: e.target.checked })}
              disabled={!canEdit}
              className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <div>
              <div className="font-semibold text-slate-800 flex items-center gap-1">
                <FolderKanban className="w-3.5 h-3.5 text-blue-600" />
                <span>Reset Nomor Urut Per Kode Kegiatan</span>
              </div>
              <div className="text-[11px] text-slate-500">
                Setiap kegiatan (misal RKB-01 vs TOILET-02) menghitung urutan mulai 001 sendiri.
              </div>
            </div>
          </label>
        </div>
      </div>

      {/* Live Preview Tester */}
      <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-1.5 font-bold text-emerald-300">
            <Sparkles className="w-4 h-4" />
            <span>Simulasi Pratinjau Hasil Penomoran Otomatis</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={previewMonth}
              onChange={(e) => setPreviewMonth(e.target.value)}
              className="px-2 py-1 bg-slate-800 border border-slate-700 rounded text-[11px] text-white"
            >
              {PREVIEW_MONTHS.map((m) => (
                <option key={m.val} value={m.val}>
                  Bulan: {m.label}
                </option>
              ))}
            </select>
            <select
              value={previewActivityId}
              onChange={(e) => setPreviewActivityId(e.target.value)}
              className="px-2 py-1 bg-slate-800 border border-slate-700 rounded text-[11px] text-white max-w-[210px]"
            >
              {activities.map((a) => (
                <option key={a.id} value={a.id}>
                  [{a.kode}] {a.nama}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-2.5">
            <div className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold mb-1">
              Contoh Nomor Kwitansi Dihasilkan:
            </div>
            <div className="font-mono font-bold text-sm text-white break-all">{previewKwitansi}</div>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-2.5">
            <div className="text-[10px] uppercase tracking-wider text-sky-400 font-semibold mb-1">
              Contoh Nomor BAST Dihasilkan:
            </div>
            <div className="font-mono font-bold text-sm text-white break-all">{previewBast}</div>
          </div>
        </div>

        {canEdit && onReapplyAll && transactionCount > 0 && (
          <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="text-[11px] text-slate-300">
              Ingin memperbarui seluruh <strong>{transactionCount} transaksi SPJ</strong> yang sudah ada agar mengikuti format di atas?
            </div>
            {!confirmReapply ? (
              <button
                type="button"
                onClick={() => setConfirmReapply(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-[11px] font-bold transition-colors shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Terapkan ke Semua Transaksi SPJ</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[11px] text-amber-300 flex items-center gap-1 font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Konfirmasi?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onReapplyAll(value);
                    setConfirmReapply(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-bold"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Ya, Perbarui</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReapply(false)}
                  className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded text-[11px]"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
