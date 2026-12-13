import React, { useState } from 'react';
import {
  ArrowDownUp,
  FileSpreadsheet,
  Download,
  Upload,
  AlertCircle,
  CheckCircle2,
  HardDriveDownload,
  HardDriveUpload,
  RotateCcw,
  FileWarning,
  Table,
  Layers,
  Trash2,
  ShieldCheck,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  exportFullExcel,
  downloadImportTemplate,
  parseAndValidateImport,
  ImportParsedRow,
} from '../../utils/excelHelper';
import { StorageService, BackupInspectionResult } from '../../services/storage';
import {
  generateBastNumber,
  generateDocNumber,
  generateKwitansiNumber,
} from '../../utils/numberGenerator';
import { formatRupiah, formatDateShort, formatDateIndo } from '../../utils/formatters';

export const ImportExportView: React.FC = () => {
  const {
    transactions,
    kasMovements,
    vendors,
    taxSettings,
    schoolProfile,
    expenseTypes,
    activities,
    fundSources,
    numberingConfig,
    addTransaction,
    showToast,
    clearDemoData,
    resetAllData,
    currentRole,
    backupStatus,
    downloadFullBackup,
    restoreFullBackup,
    refreshBackupStatus,
  } = useApp();

  // Excel Import State
  const [importRows, setImportRows] = useState<ImportParsedRow[]>([]);
  const [validCount, setValidCount] = useState(0);
  const [invalidCount, setInvalidCount] = useState(0);
  const [isParsing, setIsParsing] = useState(false);
  const [importFileName, setImportFileName] = useState('');

  // Backup state
  const [restoreFeedback, setRestoreFeedback] = useState<{ type: 'error' | 'success' | 'warning'; text: string } | null>(null);
  const [pendingRestore, setPendingRestore] = useState<{
    fileName: string;
    inspection: BackupInspectionResult;
  } | null>(null);
  const [confirmAction, setConfirmAction] = useState<'DEMO' | 'RESET' | null>(null);
  const [resetInputText, setResetInputText] = useState('');

  // Handle Excel file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportFileName(file.name);
    setIsParsing(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const buffer = event.target?.result as ArrayBuffer;
        const existingBukti = transactions.map((t) => t.nomorBukti.trim());
        const result = parseAndValidateImport(buffer, existingBukti);
        setImportRows(result.rows);
        setValidCount(result.validCount);
        setInvalidCount(result.invalidCount);
      } catch (err: any) {
        showToast(`Gagal membaca berkas Excel: ${err.message}`, 'error');
      } finally {
        setIsParsing(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // Execute Import of only valid rows
  const handleExecuteImport = () => {
    const validRows = importRows.filter((r) => r.isValid);
    if (validRows.length === 0) {
      showToast('Tidak ada baris data valid untuk di-import', 'error');
      return;
    }

    let importedSuccess = 0;
    validRows.forEach((r) => {
      // Find or match vendor
      let vendor = vendors.find(
        (v) => v.namaToko.toLowerCase() === r.namaPenyedia.toLowerCase()
      );
      const vendorId = vendor ? vendor.id : `vnd-auto-${Date.now()}`;

      // Find or match expense type
      const expense = expenseTypes.find((e) =>
        e.nama.toLowerCase().includes(r.jenisBelanja.toLowerCase())
      ) || expenseTypes[0];

      // Calculate tax if specified
      let pajakList: any[] = [];
      let totalPajak = 0;
      if (r.tarifPajak > 0) {
        const matchingTax = taxSettings.find((t) => t.tarifPersen === r.tarifPajak) || taxSettings[0];
        const nilaiPjk = Math.round(r.bruto * (r.tarifPajak / 100));
        pajakList.push({
          id: `tax-imp-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          taxSettingId: matchingTax.id,
          kodePajak: r.jenisPajak || matchingTax.kodePajak,
          namaPajak: r.jenisPajak || matchingTax.namaPajak,
          dasarPengenaanType: 'BRUTO',
          dasarPengenaanNilai: r.bruto,
          tarifPersen: r.tarifPajak,
          nilaiPajak: nilaiPjk,
          sifatPajak: 'POTONGAN',
          statusSetor: 'BELUM_SETOR',
        });
        totalPajak = nilaiPjk;
      }

      const totalNetto = Math.max(0, r.bruto - totalPajak);
      const defaultActId = activities[0]?.id || 'act-1';
      const kwSeq = numberingConfig.nextNumberKwitansi + importedSuccess;
      const bastBase =
        numberingConfig.syncBastWithKwitansi !== false
          ? numberingConfig.nextNumberKwitansi
          : (numberingConfig.nextNumberBast ?? numberingConfig.nextNumberKwitansi);
      const bastSeq = bastBase + importedSuccess;

      addTransaction({
        nomorTransaksi: generateDocNumber('TRX', numberingConfig, numberingConfig.nextNumberTrx + importedSuccess),
        nomorBukti: r.nomorBukti,
        nomorKwitansi: generateKwitansiNumber(numberingConfig, {
          tanggalTransaksi: r.tanggal,
          kegiatanId: defaultActId,
          activities,
          customSeq: kwSeq,
        }),
        nomorBast: generateBastNumber(numberingConfig, {
          tanggalTransaksi: r.tanggal,
          kegiatanId: defaultActId,
          activities,
          customSeq: bastSeq,
          fallbackActivityName: activities[0]?.nama,
        }),
        nomorFakturNota: '',
        tanggalTransaksi: r.tanggal,
        vendorId,
        namaVendor: r.namaPenyedia,
        npwpNikVendor: r.npwpNik,
        alamatVendor: 'Sesuai Nota',
        jenisBelanjaId: expense?.id || 'exp-1',
        namaJenisBelanja: expense?.nama || r.jenisBelanja,
        kegiatanId: defaultActId,
        namaKegiatan: activities[0]?.nama || 'Rehabilitasi SDN 1 Medas',
        sumberDanaId: fundSources[0]?.id || 'fnd-1',
        namaSumberDana: fundSources[0]?.nama || 'Revitalisasi SDN 1 Medas TA 2026',
        uraianBelanja: r.uraian,
        items: [
          {
            id: `item-imp-${Date.now()}-${importedSuccess}`,
            uraian: r.uraian,
            volume: r.volume,
            satuan: r.satuan,
            hargaSatuan: r.hargaSatuan,
            jumlah: r.bruto,
          },
        ],
        totalBruto: r.bruto,
        pajakList,
        totalPajak,
        totalNetto,
        metodePembayaran: 'TRANSFER',
        keterangan: 'Hasil import berkas Excel',
        checklist: {
          notaFaktur: true,
          kwitansi: true,
          buktiPembayaran: true,
          buktiPajak: totalPajak === 0,
          dokumenPendukung: false,
          dokumentasiBarang: false,
          dokumenLainnya: false,
        },
        statusDokumen: totalPajak === 0 ? 'LENGKAP' : 'BELUM_LENGKAP',
        catatanKelengkapan: 'Data transaksi diimpor dari file Excel.',
        attachments: [],
        createdBy: 'Import Excel',
      });
      importedSuccess++;
    });

    showToast(`Berhasil mengimpor ${importedSuccess} transaksi dari Excel`);
    setImportRows([]);
  };

  // Download JSON Backup
  const handleDownloadBackup = () => {
    downloadFullBackup();
  };

  // Quick sync last backup timestamp to now
  const handleSyncBackupTimestamp = () => {
    StorageService.setLastBackupDate();
    refreshBackupStatus();
    showToast('Waktu cadangan terakhir berhasil disinkronkan ke format revisi terkini (v2.3)');
  };

  // Restore JSON Backup - Stage 1: Inspect & Preview (no fragile window.confirm)
  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setRestoreFeedback(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = (event.target?.result as string) || '';
        const inspection = StorageService.inspectBackupPayload(text);
        if (!inspection.isValid) {
          setPendingRestore(null);
          setRestoreFeedback({
            type: 'error',
            text: inspection.error || 'Berkas tidak valid: format cadangan SIMKEU tidak sesuai.',
          });
          return;
        }
        setPendingRestore({ fileName: file.name, inspection });
      } catch (err: any) {
        setPendingRestore(null);
        setRestoreFeedback({
          type: 'error',
          text: `Gagal membaca file JSON: ${err?.message || 'Berkas tidak dapat dibaca'}`,
        });
      }
    };
    reader.onerror = () => {
      setPendingRestore(null);
      setRestoreFeedback({
        type: 'error',
        text: 'Browser gagal membaca file backup yang dipilih.',
      });
    };
    reader.readAsText(file, 'utf-8');
  };

  // Stage 2: Execute Restore & Instant Hydrate App State (no forced page reload needed)
  const handleConfirmRestore = () => {
    if (!pendingRestore?.inspection.payload) return;
    const res = restoreFullBackup(pendingRestore.inspection.payload);
    if (res.success) {
      setPendingRestore(null);
      setRestoreFeedback({
        type: res.warning ? 'warning' : 'success',
        text: res.warning
          ? `Data dipulihkan (${res.stats?.transactions ?? 0} transaksi, ${res.stats?.kasMovements ?? 0} mutasi kas). ${res.warning}`
          : `Data berhasil dipulihkan dan langsung aktif! (${res.stats?.transactions ?? 0} transaksi, ${res.stats?.kasMovements ?? 0} mutasi kas, ${res.stats?.vendors ?? 0} rekanan).`,
      });
    } else {
      setRestoreFeedback({
        type: 'error',
        text: res.error || 'Gagal memulihkan cadangan: data tidak valid.',
      });
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ArrowDownUp className="w-5 h-5 text-emerald-700" />
            <span>Pusat Integrasi, Import/Export & Backup Sistem</span>
          </h1>
          <p className="text-xs text-slate-500">
            Ekspor laporan komprehensif ke Excel, import batch transaksi, dan buat salinan cadangan data aman
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Export Multi-Sheet Excel */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wider mb-1">
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span>Export Dokumen Excel Resmi</span>
            </div>
            <h2 className="text-sm font-bold text-slate-900">
              Download Buku Kerja Excel Lengkap (6 Sheet)
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Menghasilkan satu berkas workbook Excel (.xlsx) rapi dengan 6 lembar kerja terpisah:
            </p>

            <ul className="text-xs text-slate-600 space-y-1.5 mt-3 pl-2">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Sheet 1: <strong>Transaksi</strong> (Pencatatan BKU & identitas bukti)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Sheet 2: <strong>Detail Belanja</strong> (Rincian seluruh item volume & harga)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Sheet 3: <strong>Buku Pajak</strong> (Dasar pengenaan DPP, PPh/PPN, dan status setor)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Sheet 4: <strong>Rekap Belanja</strong> (Ringkasan bruto, potongan, dan netto)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Sheet 5: <strong>Penyedia</strong> (Master data rekanan, toko, NPWP & rekening)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Sheet 6: <strong>Pengaturan Pajak</strong> (Konfigurasi tarif & ketentuan)</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => exportFullExcel(transactions, vendors, taxSettings, schoolProfile.namaSekolah, kasMovements)}
            className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download Workbook Excel (6 Sheet)</span>
          </button>
        </div>

        {/* Card 2: Backup & Restore Data JSON */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-800 uppercase tracking-wider">
                <HardDriveDownload className="w-4 h-4 text-blue-700" />
                <span>Cadangan & Pemulihan (Backup / Restore)</span>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                <Sparkles className="w-3 h-3 text-blue-600" />
                <span>Format v2.3 Terbaru</span>
              </span>
            </div>
            <h2 className="text-sm font-bold text-slate-900">
              Salinan Data Lengkap (Format JSON Update Terakhir)
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Amankan seluruh data pembukuan sekolah ke file cadangan lokal. Format terbaru (v2.3) telah mencakup
              BKU 7 Kolom Resmi, Buku Pembantu Pajak Resmi, Penomoran Otomatis Kwitansi &amp; BAST, serta Kontrol 65:35
              (kompatibel penuh dengan file backup versi lama v1.x / v2.0 / v2.1 / v2.2).
            </p>

            <div className="mt-3 p-3 bg-slate-50 rounded-lg border text-xs text-slate-600 space-y-1.5">
              <div className="flex justify-between items-center">
                <span>Versi Format Cadangan:</span>
                <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[11px]">
                  {backupStatus.formatVersion || 'v2.3 (Format Terbaru 2026)'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Waktu Cadangan Terakhir:</span>
                <strong className="text-slate-900 font-mono text-[11px]">
                  {backupStatus.lastBackupDate
                    ? formatDateIndo(backupStatus.lastBackupDate)
                    : 'Baru saja disesuaikan (Siap Unduh)'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Total Transaksi Tersimpan:</span>
                <strong className="text-slate-900">{transactions.length} transaksi</strong>
              </div>
              <div className="flex justify-between">
                <span>Mutasi Kas / Tarik Tunai:</span>
                <strong className="text-slate-900">{kasMovements.length} catatan mutasi</strong>
              </div>
              <div className="flex justify-between">
                <span>Total Master Rekanan:</span>
                <strong className="text-slate-900">{vendors.length} rekanan</strong>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-slate-200 text-[11px]">
                <span className="text-emerald-700 flex items-center gap-1 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Kesesuaian Pembaruan:
                </span>
                <span className="font-semibold text-slate-800 text-right">
                  BKU 7 Kolom · Buku Pajak · Penomoran &amp; 65:35
                </span>
              </div>
            </div>

            {/* Konfirmasi & Pratinjau File Restore */}
            {pendingRestore?.inspection.summary && (
              <div className="mt-3 p-3.5 bg-blue-50 border border-blue-300 rounded-xl space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-blue-950">Pratinjau File Backup Siap Dipulihkan</div>
                    <div className="text-[11px] text-blue-800 font-mono truncate max-w-xs">
                      {pendingRestore.fileName}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-blue-200 text-blue-900 text-[10px] font-bold">
                    v{pendingRestore.inspection.summary.version}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] bg-white/80 p-2.5 rounded-lg border border-blue-200">
                  <div>Sekolah: <strong>{pendingRestore.inspection.summary.schoolName}</strong></div>
                  <div>Tahun: <strong>{pendingRestore.inspection.summary.tahunAnggaran}</strong></div>
                  <div>Transaksi: <strong>{pendingRestore.inspection.summary.transactionsCount} data</strong></div>
                  <div>Mutasi Kas: <strong>{pendingRestore.inspection.summary.kasMovementsCount} data</strong></div>
                </div>
                <p className="text-[11px] text-blue-900">
                  Seluruh data saat ini akan diganti dengan isi file backup ini dan langsung dimuat tanpa memuat ulang halaman.
                </p>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPendingRestore(null)}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmRestore}
                    className="px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-bold shadow-xs"
                  >
                    Terapkan Restore Sekarang
                  </button>
                </div>
              </div>
            )}

            {restoreFeedback && (
              <div
                className={`mt-2 text-xs p-2.5 rounded-lg border ${
                  restoreFeedback.type === 'error'
                    ? 'text-rose-800 bg-rose-50 border-rose-200'
                    : restoreFeedback.type === 'warning'
                    ? 'text-amber-900 bg-amber-50 border-amber-300'
                    : 'text-emerald-800 bg-emerald-50 border-emerald-200'
                }`}
              >
                {restoreFeedback.text}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleDownloadBackup}
                className="py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shadow-sm"
                title="Unduh cadangan data terbaru format v2.3"
              >
                <HardDriveDownload className="w-4 h-4" />
                <span>Download Backup (v2.3)</span>
              </button>

              {currentRole === 'ADMIN' ? (
                <label className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-slate-300">
                  <HardDriveUpload className="w-4 h-4 text-slate-600" />
                  <span>Restore Backup</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleRestoreFile}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="py-2.5 bg-slate-100 text-slate-400 rounded-lg text-xs font-semibold text-center border border-slate-200">
                  Restore (Hanya Admin)
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSyncBackupTimestamp}
              className="w-full py-1.5 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 flex items-center justify-center gap-1 transition-colors"
              title="Perbarui catatan waktu cadangan terakhir ke waktu sekarang"
            >
              <Clock className="w-3 h-3 text-slate-500" />
              <span>Sinkronkan Cap Waktu Backup Terakhir ke Format Terkini</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section 2: Import Transaksi dari Excel */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-purple-800 uppercase tracking-wider mb-0.5">
              <Upload className="w-4 h-4 text-purple-700" />
              <span>Import Transaksi Massal dari Excel / CSV</span>
            </div>
            <h2 className="text-sm font-bold text-slate-900">
              Unggah Berkas Transaksi dengan Validasi Otomatis
            </h2>
            <p className="text-xs text-slate-500">
              Sistem akan memvalidasi kelengkapan nomor bukti, angka volume/harga, dan tarif sebelum dimasukkan.
            </p>
          </div>

          <button
            onClick={downloadImportTemplate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-purple-700" />
            <span>Download Format Template Excel</span>
          </button>
        </div>

        {/* Upload Box */}
        {currentRole !== 'VIEWER' ? (
          <div className="p-6 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50/60 text-center hover:bg-slate-50 transition-colors">
            <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <div className="text-xs font-bold text-slate-800">
              Pilih Berkas Excel (.xlsx, .xls, .csv)
            </div>
            <p className="text-[11px] text-slate-500 mt-1 mb-3">
              Gunakan kolom sesuai template: Tanggal, Nomor Bukti, Nama Penyedia, Uraian, Volume, Harga Satuan, dll.
            </p>
            <label className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-sm">
              <span>Pilih File Excel</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            {importFileName && (
              <p className="text-xs font-mono text-emerald-800 font-semibold mt-2">
                File: {importFileName}
              </p>
            )}
          </div>
        ) : (
          <div className="p-4 bg-slate-50 rounded-lg text-xs text-slate-500 text-center">
            Peran Viewer hanya memiliki hak baca. Beralih ke Admin atau Operator untuk melakukan import.
          </div>
        )}

        {/* Preview of Parsed Rows */}
        {importRows.length > 0 && (
          <div className="space-y-3 pt-3 border-t">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3 text-xs">
                <span className="font-bold text-slate-800">Hasil Analisis Berkas:</span>
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{validCount} Baris Valid</span>
                </span>
                {invalidCount > 0 && (
                  <span className="text-rose-700 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{invalidCount} Baris Bermasalah</span>
                  </span>
                )}
              </div>

              {currentRole !== 'VIEWER' && (
                <button
                  onClick={handleExecuteImport}
                  disabled={validCount === 0}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
                >
                  Import {validCount} Baris Valid ke Sistem
                </button>
              )}
            </div>

            <div className="overflow-x-auto max-h-80 border rounded-lg text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-100 text-slate-700 font-semibold sticky top-0 border-b">
                  <tr>
                    <th className="p-2 text-center w-12">Baris</th>
                    <th className="p-2">Status</th>
                    <th className="p-2">Tanggal</th>
                    <th className="p-2">No. Bukti</th>
                    <th className="p-2">Penyedia</th>
                    <th className="p-2">Uraian</th>
                    <th className="p-2 text-right">Vol</th>
                    <th className="p-2">Sat</th>
                    <th className="p-2 text-right">Harga</th>
                    <th className="p-2 text-right">Bruto</th>
                    <th className="p-2">Pajak</th>
                    <th className="p-2">Keterangan Error</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {importRows.map((r) => (
                    <tr
                      key={r.rowNumber}
                      className={r.isValid ? 'hover:bg-slate-50' : 'bg-rose-50/60 text-rose-900'}
                    >
                      <td className="p-2 text-center font-mono">{r.rowNumber}</td>
                      <td className="p-2 whitespace-nowrap">
                        {r.isValid ? (
                          <span className="text-emerald-700 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Valid</span>
                          </span>
                        ) : (
                          <span className="text-rose-700 font-bold flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            <span>Gagal</span>
                          </span>
                        )}
                      </td>
                      <td className="p-2 whitespace-nowrap">{r.tanggal}</td>
                      <td className="p-2 font-mono">{r.nomorBukti}</td>
                      <td className="p-2 font-semibold">{r.namaPenyedia}</td>
                      <td className="p-2 max-w-xs truncate">{r.uraian}</td>
                      <td className="p-2 text-right">{r.volume}</td>
                      <td className="p-2">{r.satuan}</td>
                      <td className="p-2 text-right font-mono">{r.hargaSatuan.toLocaleString('id-ID')}</td>
                      <td className="p-2 text-right font-mono font-bold">{formatRupiah(r.bruto)}</td>
                      <td className="p-2">{r.jenisPajak} ({r.tarifPajak}%)</td>
                      <td className="p-2 text-[11px] text-rose-700">
                        {r.errors.length > 0 ? r.errors.join('; ') : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Danger Zone: Reset Sistem / Clear Demo */}
      {currentRole === 'ADMIN' && (
        <div className="bg-rose-50/60 border border-rose-200 rounded-xl p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-rose-900 font-bold text-xs uppercase tracking-wider">
            <Trash2 className="w-4 h-4 text-rose-600" />
            <span>Tindakan Pengelolaan Basis Data (Zona Administrator)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-white p-3.5 rounded-lg border border-rose-200 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-slate-900 mb-1">Bersihkan Seluruh Data Demo</h4>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Menghapus semua transaksi contoh bertanda DEMO tanpa merusak profil sekolah dan master belanja.
                </p>
              </div>
              {confirmAction === 'DEMO' ? (
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      clearDemoData();
                      setConfirmAction(null);
                    }}
                    className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 text-white rounded font-bold text-xs"
                  >
                    Ya, Hapus Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-semibold text-xs"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmAction('DEMO');
                    setResetInputText('');
                  }}
                  className="mt-3 px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded font-semibold text-xs"
                >
                  Hapus Data Demo Saja
                </button>
              )}
            </div>

            <div className="bg-white p-3.5 rounded-lg border border-rose-200 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-rose-900 mb-1">Reset Sistem ke Kondisi Kosong</h4>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Menghapus seluruh transaksi, rekanan, dan log audit. Identitas SDN 1 Medas tetap dipertahankan.
                </p>
              </div>
              {confirmAction === 'RESET' ? (
                <div className="mt-3 space-y-2">
                  <input
                    type="text"
                    value={resetInputText}
                    onChange={(e) => setResetInputText(e.target.value)}
                    placeholder='Ketik "RESET" untuk konfirmasi'
                    className="w-full px-2.5 py-1.5 border border-rose-300 rounded text-xs font-mono"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={resetInputText !== 'RESET'}
                      onClick={() => {
                        if (resetInputText === 'RESET') {
                          resetAllData();
                          setConfirmAction(null);
                          setResetInputText('');
                        }
                      }}
                      className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 disabled:bg-slate-300 text-white rounded font-bold text-xs"
                    >
                      Konfirmasi Reset Total
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmAction(null);
                        setResetInputText('');
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-semibold text-xs"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmAction('RESET');
                    setResetInputText('');
                  }}
                  className="mt-3 px-3 py-1.5 bg-rose-700 hover:bg-rose-800 text-white rounded font-semibold text-xs shadow-xs"
                >
                  Reset Total Sistem
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
