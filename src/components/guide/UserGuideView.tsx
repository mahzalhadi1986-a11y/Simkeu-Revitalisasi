import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Phone,
  MessageCircle,
  HelpCircle,
  FileCheck2,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Building2,
  Calculator,
  Landmark,
  Receipt,
  FileText,
  Printer,
  Calendar,
  AlertTriangle,
  Info,
  Download,
  ExternalLink,
  Search,
  School,
  Database,
  ArrowDownUp,
  Layers,
  Sparkles,
  ClipboardList,
  CheckSquare,
  Square,
  FileSpreadsheet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { APP_DEVELOPER } from '../../data/developerInfo';
import {
  REVITALISASI_REFERENCE,
  TAHAPAN_PENYALURAN_DANA,
  TARIF_PAJAK_JUKNIS,
  APPLICATION_GUIDE_STEPS,
  TECHNICAL_SUPPORT_FAQS,
  SPJ_DOCUMENT_CHECKLIST,
} from '../../data/revitalisasiGuideData';

type GuideTab = 'WALKTHROUGH' | 'JUKNIS_REF' | 'TAX_MATRIX' | 'SPJ_CHECKLIST' | 'FAQ_SUPPORT';

export const UserGuideView: React.FC = () => {
  const {
    setCurrentView,
    openSchoolProfileModal,
    openPrintCenter,
    openTaxMenu,
    schoolProfile,
  } = useApp();

  const [activeTab, setActiveTab] = useState<GuideTab>('WALKTHROUGH');
  const [searchQuery, setSearchQuery] = useState('');
  const [checklistFilter, setChecklistFilter] = useState<string>('ALL');
  const [checkedDocIds, setCheckedDocIds] = useState<Record<string, boolean>>(() => {
    // Initial checked state from default checklist
    const initial: Record<string, boolean> = {};
    SPJ_DOCUMENT_CHECKLIST.forEach((item) => {
      initial[item.id] = item.statusKetersediaanDefault;
    });
    return initial;
  });

  const toggleChecklistDoc = (id: string) => {
    setCheckedDocIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Filtered FAQs
  const filteredFaqs = useMemo(() => {
    if (!searchQuery.trim()) return TECHNICAL_SUPPORT_FAQS;
    const query = searchQuery.toLowerCase();
    return TECHNICAL_SUPPORT_FAQS.filter(
      (f) =>
        f.question.toLowerCase().includes(query) ||
        f.answer.toLowerCase().includes(query) ||
        f.category.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  // Filtered Checklist
  const filteredChecklist = useMemo(() => {
    return SPJ_DOCUMENT_CHECKLIST.filter((doc) => {
      if (checklistFilter !== 'ALL' && doc.kategori !== checklistFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        doc.namaDokumen.toLowerCase().includes(q) ||
        doc.keterangan.toLowerCase().includes(q) ||
        doc.penerbit.toLowerCase().includes(q)
      );
    });
  }, [checklistFilter, searchQuery]);

  const checkedCount = useMemo(() => {
    return Object.values(checkedDocIds).filter(Boolean).length;
  }, [checkedDocIds]);

  const handleStepAction = (targetView: string) => {
    if (targetView === 'profile_modal') {
      openSchoolProfileModal();
    } else if (targetView === 'print_center') {
      openPrintCenter('KWITANSI');
    } else if (targetView === 'tax_calculator_perencana') {
      openTaxMenu('KALKULATOR_PPH_JASA', 'PERENCANA');
    } else {
      setCurrentView(targetView as any);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-850 to-emerald-950 text-white p-6 sm:p-8 border border-emerald-900/60 shadow-xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500 text-slate-950 shadow-xs">
                <BookOpen className="w-3.5 h-3.5" />
                PANDUAN RESMI JUKNIS
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-emerald-200 border border-white/20">
                TA 2026 · {schoolProfile.namaSekolah}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Panduan Penggunaan Aplikasi & Dukungan Teknis SIMKEU
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Buku panduan digital dan standar operasional SPJ berpedoman pada{' '}
              <strong className="text-emerald-300">
                "Panduan Pelaksanaan dan Laporan Bantuan Pemerintah Program Revitalisasi Satuan Pendidikan SD"
              </strong>
              , Kemendikbudristek.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold backdrop-blur-xs border border-white/20 shadow-xs transition-all"
              title="Cetak Halaman Panduan"
            >
              <Printer className="w-4 h-4 text-emerald-300" />
              <span>Cetak Panduan (A4)</span>
            </button>
            <a
              href={APP_DEVELOPER.waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md hover:shadow-emerald-600/30 transition-all border border-emerald-400/40"
              title="Hubungi Pengembang Aplikasi via WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Dukungan Teknis: {APP_DEVELOPER.hpWa}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Developer & Technical Support Card */}
      <div className="print:hidden rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-red-600 via-red-700 to-slate-900 flex items-center justify-center text-white shadow-md border-2 border-red-400/30 shrink-0 font-extrabold text-xl sm:text-2xl">
              MH
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-[10px] font-extrabold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-red-600 text-white">
                  PENGEMBANG APLIKASI
                </span>
                <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                  Konsultasi & Asistensi Resmi
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                {APP_DEVELOPER.nama}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                Pengembang Sistem Informasi Manajemen Keuangan (SIMKEU) Revitalisasi SDN 1 Medas · Layanan Pendampingan Teknis SPJ, Pembukuan BKU, Pajak PPh/PPN/MBLB & Format Cetak A4.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
            <a
              href={APP_DEVELOPER.waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat WhatsApp: {APP_DEVELOPER.hpWa}</span>
            </a>
            <a
              href={APP_DEVELOPER.telLink}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all border border-slate-200"
            >
              <Phone className="w-3.5 h-3.5 text-red-600" />
              <span>Telepon Langsung</span>
            </a>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          {
            id: 'WALKTHROUGH' as GuideTab,
            label: '1. Panduan Langkah Aplikasi',
            icon: BookOpen,
            badge: '8 Langkah',
          },
          {
            id: 'JUKNIS_REF' as GuideTab,
            label: '2. Intisari Juknis Revitalisasi',
            icon: ShieldCheck,
            badge: 'Juknis Kemendikbud',
          },
          {
            id: 'TAX_MATRIX' as GuideTab,
            label: '3. Tarif Pajak & Retribusi',
            icon: Calculator,
            badge: 'PPh 3% & 4%',
          },
          {
            id: 'SPJ_CHECKLIST' as GuideTab,
            label: '4. Checklist Berkas SPJ',
            icon: ClipboardList,
            badge: `${checkedCount}/${SPJ_DOCUMENT_CHECKLIST.length}`,
          },
          {
            id: 'FAQ_SUPPORT' as GuideTab,
            label: '5. Tanya Jawab & Kendala Teknis',
            icon: HelpCircle,
            badge: 'FAQ',
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-emerald-700 text-white shadow-sm ring-2 ring-emerald-700/20'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-emerald-700'}`} />
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: WALKTHROUGH ================= */}
      {activeTab === 'WALKTHROUGH' && (
        <div className="space-y-6">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-950 flex items-start gap-3">
            <Info className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-emerald-900 mb-0.5">
                Alur Kerja Penatausahaan Keuangan Revitalisasi (8 Tahapan)
              </div>
              <p className="text-emerald-800 leading-relaxed">
                Ikuti alur berikut secara runtut untuk menjamin SPJ, BKU, Kwitansi, Berita Acara, dan penyetoran pajak memenuhi standar pertanggungjawaban Bantuan Pemerintah Revitalisasi Satuan Pendidikan SD.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {APPLICATION_GUIDE_STEPS.map((step) => (
              <div
                key={step.stepNumber}
                className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs hover:border-emerald-300 transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-xs">
                      {step.stepNumber}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Tahap {step.stepNumber}
                        </span>
                        <h3 className="text-base font-extrabold text-slate-900">
                          {step.title}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-600 font-medium">
                        {step.shortDesc}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleStepAction(step.targetView)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold transition-all shadow-2xs self-start lg:self-auto"
                  >
                    <span>{step.buttonLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Langkah & Tindakan:
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {step.details.map((detail, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 mb-1 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>Petunjuk Praktis:</span>
                      </div>
                      <p className="text-xs text-slate-600 italic leading-relaxed">
                        "{step.tips}"
                      </p>
                    </div>
                    <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between">
                      <span>SDN 1 Medas · TA 2026</span>
                      <span className="font-semibold text-emerald-700">Tersinkronisasi Otomatis</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 2: JUKNIS REFERENCE ================= */}
      {activeTab === 'JUKNIS_REF' && (
        <div className="space-y-6">
          {/* Reference Meta Box */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 shrink-0">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  Rujukan Resmi Pelaksanaan
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-1">
                  {REVITALISASI_REFERENCE.judulPanduan}
                </h3>
                <p className="text-xs text-slate-500">
                  {REVITALISASI_REFERENCE.kementerian} · {REVITALISASI_REFERENCE.direktorat}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
              {REVITALISASI_REFERENCE.prinsipUtama.map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="font-bold text-xs text-slate-900 mb-1 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{item.judul}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {item.deskripsi}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Tahapan Penyaluran Dana */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TAHAPAN_PENYALURAN_DANA.map((tahap, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                      Mekanisme Penyaluran
                    </span>
                    <h3 className="text-base font-extrabold text-slate-900 mt-1">
                      {tahap.tahap}
                    </h3>
                  </div>
                  <span className="text-sm font-extrabold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-xl">
                    {tahap.persentase}
                  </span>
                </div>

                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Syarat Pencairan:
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {tahap.syaratPencairan.map((syarat, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                        <span>{syarat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Fokus Penggunaan Anggaran:
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {tahap.fokusPenggunaan.map((fokus, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-1.5" />
                        <span>{fokus}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* Tim Pelaksana P2SP Structure */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <School className="w-5 h-5 text-emerald-700" />
              <span>Struktur Tim Pelaksana Panitia Pembangunan Satuan Pendidikan (P2SP)</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-900 text-sm mb-1">Penanggung Jawab</div>
                <div className="text-emerald-700 font-bold mb-1">Kepala Satuan Pendidikan</div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Bertanggung jawab mutlak (SPTJM) atas pengelolaan dana, keabsahan bukti administrasi, dan serah terima pekerjaan (BAST).
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-900 text-sm mb-1">Ketua Tim P2SP</div>
                <div className="text-emerald-700 font-bold mb-1">Ketua Panitia Pelaksana</div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Mengkoordinasikan pelaksanaan fisik harian di lapangan, pengadaan bahan bangunan, dan penugasan tukang/pekerja.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-900 text-sm mb-1">Bendahara P2SP</div>
                <div className="text-emerald-700 font-bold mb-1">Pengelola Kas & Pajak</div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Mengelola rekening bank, mencatat BKU, Buku Pembantu Bank/Tunai, memotong/menyetor PPN/PPh, serta mencetak Kwitansi resmi.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-900 text-sm mb-1">Tim Perencana & Pengawas</div>
                <div className="text-blue-700 font-bold mb-1">Tenaga Ahli Konstruksi</div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Menyusun gambar/RAB (PPh 3%) dan melakukan supervisi teknis kemajuan fisik (PPh 4%) serta menandatangani Berita Acara Fisik.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: TAX MATRIX ================= */}
      {activeTab === 'TAX_MATRIX' && (
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-amber-900 mb-0.5">
                Kepatuhan Pemotongan & Penyetoran Pajak Bantuan Pemerintah
              </div>
              <p className="text-amber-800 leading-relaxed">
                Bendahara P2SP wajib memotong dan memungut pajak sesuai regulasi terbaru. Khusus jasa konstruksi perencana dan pengawas mengacu pada <strong>PP No. 9 Tahun 2021</strong>, belanja barang pada <strong>PMK 59/2022</strong>, dan galian C pada <strong>Perda Pajak MBLB Kab. Lombok Tengah</strong>.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {TARIF_PAJAK_JUKNIS.map((tax, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono font-extrabold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      Tarif: {tax.tarif}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Akun: {tax.kodeAkun}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 mb-1">
                    {tax.jenis}
                  </h3>
                  <div className="text-[11px] font-semibold text-emerald-700 mb-2">
                    {tax.dasarHukum}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {tax.ketentuan}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>KJS: {tax.kodeJenisSetoran}</span>
                  {tax.jenis.includes('Perencana') && (
                    <button
                      type="button"
                      onClick={() => openTaxMenu('KALKULATOR_PPH_JASA', 'PERENCANA')}
                      className="text-blue-700 hover:text-blue-900 font-bold underline"
                    >
                      Buka Kalkulator 3%
                    </button>
                  )}
                  {tax.jenis.includes('Pengawas') && (
                    <button
                      type="button"
                      onClick={() => openTaxMenu('KALKULATOR_PPH_JASA', 'PENGAWAS')}
                      className="text-indigo-700 hover:text-indigo-900 font-bold underline"
                    >
                      Buka Kalkulator 4%
                    </button>
                  )}
                  {tax.jenis.includes('MBLB') && (
                    <button
                      type="button"
                      onClick={() => openTaxMenu('KALKULATOR_RETRIBUSI')}
                      className="text-amber-700 hover:text-amber-900 font-bold underline"
                    >
                      Hitung Retribusi MBLB
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Access to Tax Tools */}
          <div className="rounded-2xl bg-slate-900 text-white p-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center md:text-left">
              <h4 className="text-base font-extrabold text-white">
                Perlu Menghitung Pajak Jasa Perencana (3%) atau Jasa Pengawas (4%) Sekarang?
              </h4>
              <p className="text-xs text-slate-300">
                SIMKEU menyediakan kalkulator instan dengan perhitungan DPP, PPh terpotong, dan tanda terima honor resmi.
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => openTaxMenu('KALKULATOR_PPH_JASA', 'PERENCANA')}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-xs"
              >
                Kalkulator PPh Perencana (3%)
              </button>
              <button
                type="button"
                onClick={() => openTaxMenu('KALKULATOR_PPH_JASA', 'PENGAWAS')}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-xs"
              >
                Kalkulator PPh Pengawas (4%)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: SPJ CHECKLIST ================= */}
      {activeTab === 'SPJ_CHECKLIST' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-emerald-700" />
                <span>Checklist Kelengkapan Dokumen SPJ Wajib (Kemendikbudristek)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Progres Kesiapan Dokumen:{' '}
                <strong className="text-emerald-700">
                  {checkedCount} dari {SPJ_DOCUMENT_CHECKLIST.length} Berkas
                </strong>{' '}
                ({Math.round((checkedCount / SPJ_DOCUMENT_CHECKLIST.length) * 100)}%)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Filter Tahap:</span>
              {(['ALL', 'PERSIAPAN', 'TAHAP_1', 'TAHAP_2', 'AKHIR_100'] as const).map((kat) => (
                <button
                  key={kat}
                  type="button"
                  onClick={() => setChecklistFilter(kat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    checklistFilter === kat
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {kat === 'ALL' && 'Semua'}
                  {kat === 'PERSIAPAN' && 'Persiapan'}
                  {kat === 'TAHAP_1' && 'Tahap 1 (70%)'}
                  {kat === 'TAHAP_2' && 'Tahap 2 (30%)'}
                  {kat === 'AKHIR_100' && 'Laporan 100%'}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
            <div className="divide-y divide-slate-100">
              {filteredChecklist.map((item) => {
                const isChecked = !!checkedDocIds[item.id];
                return (
                  <div
                    key={item.id}
                    onClick={() => toggleChecklistDoc(item.id)}
                    className={`p-4 flex items-start gap-3 cursor-pointer transition-colors ${
                      isChecked ? 'bg-emerald-50/40 hover:bg-emerald-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <button
                      type="button"
                      className="mt-0.5 text-emerald-700 shrink-0 focus:outline-none"
                      aria-label="Toggle Dokumen"
                    >
                      {isChecked ? (
                        <CheckSquare className="w-5 h-5 text-emerald-700" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-400" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-200 text-slate-700">
                          {item.id}
                        </span>
                        <span
                          className={`text-xs font-bold ${
                            isChecked ? 'text-slate-900' : 'text-slate-700'
                          }`}
                        >
                          {item.namaDokumen}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                          {item.penerbit}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {item.keterangan}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          isChecked
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {isChecked ? 'Tersedia' : 'Belum Ada'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 5: FAQ & SUPPORT ================= */}
      {activeTab === 'FAQ_SUPPORT' && (
        <div className="space-y-6">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kendala, cara cetak BKU, aturan pajak, backup data..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="space-y-3">
            {filteredFaqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-2 hover:border-emerald-300 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <HelpCircle className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200">
                        {faq.category}
                      </span>
                      <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
                        {faq.question}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-slate-100">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Help Desk Footer Contact */}
          <div className="print:hidden rounded-2xl bg-emerald-950 text-white p-6 border border-emerald-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-extrabold text-white">
                Belum Menemukan Jawaban atas Masalah Anda?
              </h4>
              <p className="text-xs text-emerald-200 mt-0.5">
                Hubungi langsung Bapak Mahzal Hadi, S. Pd. M. Pd untuk panduan teknis langsung.
              </p>
            </div>
            <a
              href={APP_DEVELOPER.waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all shadow-md shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Hubungi Pengembang Sekarang</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
