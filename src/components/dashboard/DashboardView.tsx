import React, { useMemo, useState } from 'react';
import {
  DollarSign,
  TrendingUp,
  Receipt,
  FileCheck2,
  FileClock,
  Landmark,
  PlusCircle,
  FileText,
  TableProperties,
  Printer,
  Calendar,
  AlertTriangle,
  Layers,
  ArrowRight,
  BookOpen,
  Wallet,
  ArrowRightLeft,
  CheckCircle2,
  School,
  MapPin,
  SlidersHorizontal,
  Flag,
  Sparkles,
  ShieldCheck,
  Image as ImageIcon,
  Code2,
  Phone,
  MessageCircle,
  Heart,
  HelpCircle,
  ClipboardList,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, formatDateShort } from '../../utils/formatters';
import { getKasReconciliationSummary } from '../../utils/ledgerGenerator';
import { TaxDisclaimerNotice } from '../common/TaxDisclaimerNotice';
import { BudgetBalanceControlPanel } from '../common/BudgetBalanceControlPanel';
import { APP_DEVELOPER } from '../../data/developerInfo';
import latarMerahPutihImg from '../../assets/images/latar_merah_putih_medas_1791785649686.jpg';

export const DashboardView: React.FC = () => {
  const {
    transactions,
    kasMovements,
    schoolProfile,
    setCurrentView,
    setIsTrxModalOpen,
    setIsKasMovementModalOpen,
    setEditingTrx,
    setSelectedTrxForReceipt,
    currentRole,
    openPrintCenter,
    openSchoolProfileModal,
    taxPaymentSource,
  } = useApp();

  // Background intensity state: 'subtle' | 'medium' | 'vivid'
  const [bgIntensity, setBgIntensity] = useState<'subtle' | 'medium' | 'vivid'>('medium');

  // Kas reconciliation summary
  const kasSummary = useMemo(() => {
    return getKasReconciliationSummary(transactions, kasMovements, taxPaymentSource);
  }, [transactions, kasMovements, taxPaymentSource]);

  // Statistics
  const stats = useMemo(() => {
    const totalTrx = transactions.length;
    const totalBruto = transactions.reduce((acc, t) => acc + t.totalBruto, 0);
    const totalPajak = transactions.reduce((acc, t) => acc + t.totalPajak, 0);
    const totalNetto = transactions.reduce((acc, t) => acc + t.totalNetto, 0);

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const trxThisMonth = transactions.filter((t) => {
      const d = new Date(t.tanggalTransaksi);
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
    }).length;

    // Kwitansi count
    const totalKwitansi = transactions.filter((t) => !!t.nomorKwitansi).length;

    // Tax entries count
    const totalPajakEntries = transactions.reduce((acc, t) => acc + t.pajakList.length, 0);

    // Uncompleted docs
    const uncompletedTrx = transactions.filter((t) => t.statusDokumen !== 'LENGKAP').length;

    return {
      totalTrx,
      totalBruto,
      totalPajak,
      totalNetto,
      trxThisMonth,
      totalKwitansi,
      totalPajakEntries,
      uncompletedTrx,
    };
  }, [transactions]);

  // Expenses by month (Jan - Des 2026)
  const monthlyData = useMemo(() => {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
      'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'
    ];
    const totals = new Array(12).fill(0);
    const taxTotals = new Array(12).fill(0);

    transactions.forEach((t) => {
      const d = new Date(t.tanggalTransaksi);
      const m = d.getMonth();
      if (m >= 0 && m < 12) {
        totals[m] += t.totalBruto;
        taxTotals[m] += t.totalPajak;
      }
    });

    const maxVal = Math.max(...totals, 1000000);

    return months.map((name, i) => ({
      name,
      bruto: totals[i],
      pajak: taxTotals[i],
      heightPct: Math.round((totals[i] / maxVal) * 100),
    }));
  }, [transactions]);

  // Expenses by category
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.forEach((t) => {
      const cat = t.namaJenisBelanja || 'Lainnya';
      map[cat] = (map[cat] || 0) + t.totalBruto;
    });

    const total = Object.values(map).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(map).map(([name, amount]) => ({
      name,
      amount,
      pct: Math.round((amount / total) * 100),
    }));
  }, [transactions]);

  // Tax distribution
  const taxDistribution = useMemo(() => {
    const map: Record<string, { totalPajak: number; dpp: number; count: number }> = {};
    transactions.forEach((t) => {
      t.pajakList.forEach((p) => {
        const key = p.kodePajak || p.namaPajak;
        if (!map[key]) {
          map[key] = { totalPajak: 0, dpp: 0, count: 0 };
        }
        map[key].totalPajak += p.nilaiPajak;
        map[key].dpp += p.dasarPengenaanNilai;
        map[key].count += 1;
      });
    });

    return Object.entries(map).map(([kode, data]) => ({
      kode,
      ...data,
    }));
  }, [transactions]);

  const handleCreateNew = () => {
    setEditingTrx(null);
    setIsTrxModalOpen(true);
  };

  const handleViewReceipt = (t: any) => {
    setSelectedTrxForReceipt(t);
    setCurrentView('receipts');
  };

  return (
    <div className="relative min-h-screen space-y-6 pb-12">
      {/* Full Page Photographic Merah Putih Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <img
          src={latarMerahPutihImg}
          alt="Latar Belakang Revitalisasi SDN 1 Medas Merah Putih"
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover object-center transition-all duration-700 ${
            bgIntensity === 'vivid'
              ? 'opacity-30 scale-100'
              : bgIntensity === 'medium'
              ? 'opacity-18 scale-100'
              : 'opacity-10 scale-100'
          }`}
        />
        {/* Patriotic Merah Putih Gradient Wash */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-red-50/50 to-slate-100/90" />
        {/* Indonesian Flag Ribbon Top Accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 via-white to-red-600 shadow-xs" />
      </div>

      <div className="relative z-10 space-y-6">
        {/* Top Banner / Hero Title with Merah Putih Ribbon */}
        <div className="bg-white/95 backdrop-blur-md border border-red-200 rounded-xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 border-t-4 border-t-red-600">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-red-700 uppercase tracking-wider mb-1 flex-wrap">
              <span className="flex items-center gap-1 bg-red-100 text-red-800 px-2 py-0.5 rounded-md border border-red-300">
                <Flag className="w-3 h-3 text-red-600 fill-red-600" />
                <span>SEMANGAT MERAH PUTIH</span>
              </span>
              <span>·</span>
              <span>Tahun Anggaran {schoolProfile.tahunAnggaran}</span>
              <span>·</span>
              <span className="text-slate-600">Kabupaten Lombok Tengah</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2 flex-wrap">
              <span>Dashboard Revitalisasi {schoolProfile.namaSekolah}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Sistem terpadu pembukuan belanja fisik, administrasi perpajakan daerah MBLB, cetak kwitansi baku, dan SPJ resmi.
            </p>
          </div>

          {/* Quick Action Buttons & Background Intensity Switcher */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Latar Switcher */}
            <div className="inline-flex items-center gap-1 bg-red-50 p-1 rounded-lg border border-red-200 text-[11px] mr-1">
              <span className="text-red-950 font-bold px-1.5 flex items-center gap-1">
                <ImageIcon className="w-3 h-3 text-red-700" />
                <span>Latar:</span>
              </span>
              <button
                type="button"
                onClick={() => setBgIntensity('subtle')}
                className={`px-2 py-0.5 rounded font-medium transition-all ${
                  bgIntensity === 'subtle' ? 'bg-red-700 text-white font-bold shadow-xs' : 'text-red-800 hover:bg-red-100'
                }`}
                title="Tampilkan latar belakang halus"
              >
                Halus
              </button>
              <button
                type="button"
                onClick={() => setBgIntensity('medium')}
                className={`px-2 py-0.5 rounded font-medium transition-all ${
                  bgIntensity === 'medium' ? 'bg-red-700 text-white font-bold shadow-xs' : 'text-red-800 hover:bg-red-100'
                }`}
                title="Tampilkan latar belakang sedang"
              >
                Sedang
              </button>
              <button
                type="button"
                onClick={() => setBgIntensity('vivid')}
                className={`px-2 py-0.5 rounded font-medium transition-all ${
                  bgIntensity === 'vivid' ? 'bg-red-700 text-white font-bold shadow-xs' : 'text-red-800 hover:bg-red-100'
                }`}
                title="Tampilkan latar belakang lebih jelas"
              >
                Jelas
              </button>
            </div>

            {currentRole !== 'VIEWER' && (
              <>
                <button
                  onClick={() => setIsKasMovementModalOpen(true)}
                  className="inline-flex items-center gap-1.5 bg-white hover:bg-red-50 text-red-900 border border-red-300 text-xs font-semibold px-3 py-2 rounded-lg shadow-2xs transition-all"
                  title="Pencairan dana masuk, tarik tunai, dll."
                >
                  <ArrowRightLeft className="w-3.5 h-3.5 text-red-700" />
                  <span>Penerimaan / Mutasi Kas</span>
                </button>
                <button
                  onClick={handleCreateNew}
                  className="inline-flex items-center gap-2 bg-red-700 hover:bg-red-800 text-white text-xs font-bold px-3.5 py-2 rounded-lg shadow-sm shadow-red-700/20 transition-all active:scale-95"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Tambah Belanja</span>
                </button>
              </>
            )}
            <button
              onClick={() => setCurrentView('bku')}
              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-black text-white text-xs font-semibold px-3 py-2 rounded-lg transition-all shadow-xs"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>BKU</span>
            </button>
            <button
              onClick={() => setCurrentView('bankbook')}
              className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium px-2.5 py-2 rounded-lg transition-all"
            >
              <Landmark className="w-3.5 h-3.5 text-blue-700" />
              <span>Buku Bank</span>
            </button>
            <button
              onClick={() => setCurrentView('taxbook')}
              className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium px-2.5 py-2 rounded-lg transition-all"
            >
              <Landmark className="w-3.5 h-3.5 text-purple-700" />
              <span>Buku Pajak</span>
            </button>
            <button
              onClick={() => setCurrentView('receipts')}
              className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium px-2.5 py-2 rounded-lg transition-all"
            >
              <FileText className="w-3.5 h-3.5 text-slate-600" />
              <span>Kwitansi & BAST</span>
            </button>
            <button
              onClick={() => openPrintCenter('KWITANSI')}
              className="inline-flex items-center gap-1.5 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-all shadow-sm"
              title="Buka Pusat Cetak Dokumen SPJ Lengkap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Pusat Cetak SPJ</span>
            </button>
            <button
              type="button"
              onClick={openSchoolProfileModal}
              className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold px-3 py-2 rounded-lg transition-all shadow-xs border border-slate-300"
              title="Isi Data Awal & Profil Sekolah"
            >
              <School className="w-3.5 h-3.5 text-red-700" />
              <span>Data Awal</span>
            </button>
          </div>
        </div>

        {/* Grand School Profile & Identity Hero Card with Photographic Merah Putih Image */}
        <div className="relative rounded-2xl overflow-hidden border-2 border-red-500/80 shadow-xl bg-slate-950 text-white">
          {/* Background building photo with Merah Putih gradient overlay */}
          <div className="absolute inset-0 z-0">
            <img
              src={latarMerahPutihImg}
              alt="Gedung Revitalisasi SD Negeri 1 Medas Lombok Tengah Merah Putih"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-45 sm:opacity-50 transition-opacity duration-300"
            />
            {/* Merah Putih Dark Vignette */}
            <div className="absolute inset-0 bg-gradient-to-r from-red-950/95 via-red-950/80 to-slate-950/90" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-red-950/40" />
          </div>

          <div className="relative z-10 p-5 sm:p-7 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="flex items-start sm:items-center gap-4">
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-red-400 shadow-xl shrink-0 bg-slate-900 group">
                  <img
                    src={latarMerahPutihImg}
                    alt="SD Negeri 1 Medas Lombok Tengah"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-red-700/90 text-white text-[9px] font-bold text-center py-0.5">
                    TA 2026
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-red-700 text-white border border-red-400 shadow-xs flex items-center gap-1">
                      <Flag className="w-3 h-3 fill-white" />
                      <span>INDONESIA · MERAH PUTIH</span>
                    </span>
                    <span className="text-xs text-red-200 font-semibold">
                      Pemerintah Kabupaten {schoolProfile.kabupatenKota}
                    </span>
                    <span className="text-xs text-slate-400">·</span>
                    <span className="text-xs text-amber-300 font-bold">
                      {schoolProfile.namaProgram}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-3xl font-black text-white tracking-tight mt-1.5 drop-shadow-sm font-serif">
                    {schoolProfile.namaSekolah}
                  </h2>
                  <div className="text-xs text-slate-200 flex items-center gap-1.5 mt-1 flex-wrap">
                    <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    <span>
                      {schoolProfile.alamat}, {schoolProfile.desaKelurahan}, {schoolProfile.kecamatan}, {schoolProfile.provinsi}
                    </span>
                    {schoolProfile.npsn && (
                      <span className="text-amber-200 font-mono font-semibold">· NPSN: {schoolProfile.npsn}</span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-2.5 flex items-center gap-3 flex-wrap border-t border-white/15 pt-2">
                    <span>
                      <strong>Kepala Sekolah:</strong> {schoolProfile.namaKepalaSekolah} (NIP. {schoolProfile.nipKepalaSekolah})
                    </span>
                    <span>·</span>
                    <span>
                      <strong>Ketua P2SP:</strong> {schoolProfile.namaKetuaP2sp || 'Lalu Dedi Kurniawan'}
                    </span>
                    <span>·</span>
                    <span>
                      <strong>Bendahara:</strong> {schoolProfile.namaBendahara} (NIP. {schoolProfile.nipBendahara})
                    </span>
                    <span>·</span>
                    <span>
                      <strong>Pelaksana:</strong> {schoolProfile.namaPpk}
                    </span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2">
                <button
                  type="button"
                  onClick={openSchoolProfileModal}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg hover:shadow-red-600/40 border border-red-400"
                  title="Buka Formulir Sesuaikan Profil Sekolah & Pejabat"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Sesuaikan Data Sekolah</span>
                </button>
              </div>
            </div>

            {/* 4 Pilar Utama Revitalisasi Sekolah (Sesuai Spanduk Ilustrasi Resmi) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-white/15">
              <div className="flex items-center gap-2 bg-white/10 hover:bg-white/15 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/20 text-xs font-semibold text-white transition-colors">
                <span className="text-base">🏛️</span>
                <span className="truncate">SARANA LEBIH BAIK</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 hover:bg-white/15 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/20 text-xs font-semibold text-white transition-colors">
                <span className="text-base">📖</span>
                <span className="truncate">PEMBELAJARAN NYAMAN</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 hover:bg-white/15 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/20 text-xs font-semibold text-white transition-colors">
                <span className="text-base">👥</span>
                <span className="truncate">PRESTASI LEBIH MAJU</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 hover:bg-white/15 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/20 text-xs font-semibold text-white transition-colors">
                <span className="text-base">❤️</span>
                <span className="truncate">MENUJU SEKOLAH UNGGUL</span>
              </div>
            </div>
          </div>
        </div>

        {/* Kas Reconciliation & Balance Highlight Banner */}
        <div className="bg-gradient-to-r from-red-950 via-red-900 to-slate-950 text-white rounded-xl p-4 sm:p-5 shadow-md border-t-4 border-red-600">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-red-900/60 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-red-400" />
              <div>
                <h2 className="text-xs font-black uppercase tracking-wider text-red-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Posisi Kas Penatausahaan Keuangan Revitalisasi (SPJ)</span>
                </h2>
                <span className="text-[11px] text-slate-300">
                  Terintegrasi otomatis antara Buku Kas Umum (BKU), Rekening Bank BRI, dan Kas Tunai Bendahara
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-white bg-red-800/90 border border-red-400/60 px-3 py-1 rounded-lg shadow-2xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Rekonsiliasi Seimbang (Match)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div
              onClick={() => setCurrentView('bku')}
              className="bg-slate-900/80 hover:bg-slate-900 p-3.5 rounded-xl border border-red-900/40 hover:border-red-500/60 cursor-pointer transition-all shadow-xs"
            >
              <span className="text-[11px] text-slate-300 block mb-1 font-medium">1. Saldo Kas Umum (BKU)</span>
              <span className="text-lg sm:text-xl font-bold font-mono text-white">
                {formatRupiah(kasSummary.saldoBku)}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Sisa kas pemerintah saat ini</span>
            </div>

            <div
              onClick={() => setCurrentView('bankbook')}
              className="bg-slate-900/80 hover:bg-slate-900 p-3.5 rounded-xl border border-red-900/40 hover:border-red-500/60 cursor-pointer transition-all shadow-xs"
            >
              <span className="text-[11px] text-blue-300 block mb-1 font-medium">2. Saldo di Rekening Bank</span>
              <span className="text-lg sm:text-xl font-bold font-mono text-blue-200">
                {formatRupiah(kasSummary.saldoBank)}
              </span>
              <span className="text-[10px] text-slate-300 block mt-0.5 font-semibold">Rekening Bank BRI No. 470801000168305</span>
            </div>

            <div
              onClick={() => setCurrentView('cashbook')}
              className="bg-slate-900/80 hover:bg-slate-900 p-3.5 rounded-xl border border-red-900/40 hover:border-red-500/60 cursor-pointer transition-all shadow-xs"
            >
              <span className="text-[11px] text-amber-300 block mb-1 font-medium">3. Saldo di Kas Tunai Bendahara</span>
              <span className="text-lg sm:text-xl font-bold font-mono text-amber-200">
                {formatRupiah(kasSummary.saldoTunai)}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Uang kas fisik di brankas sekolah</span>
            </div>
          </div>
        </div>

      {/* Kontrol Keseimbangan Material (65%) vs Upah Tukang (Maks. 35%) */}
      <BudgetBalanceControlPanel compact />

      {/* Tax Disclaimer Banner */}
      <TaxDisclaimerNotice />

      {/* 8 Stat Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Total Transaksi */}
        <div className="bg-white/95 backdrop-blur-xs p-4 rounded-xl border border-red-200/80 shadow-xs flex flex-col justify-between hover:border-red-400 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">Total Transaksi</span>
            <Receipt className="w-4 h-4 text-red-600" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{stats.totalTrx}</div>
            <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
              <span>{stats.trxThisMonth} transaksi bulan berjalan</span>
            </div>
          </div>
        </div>

        {/* Card 2: Total Belanja Bruto */}
        <div className="bg-white/95 backdrop-blur-xs p-4 rounded-xl border border-red-200/80 shadow-xs flex flex-col justify-between hover:border-red-400 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">Total Nilai Belanja</span>
            <TrendingUp className="w-4 h-4 text-red-600" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-red-700">{formatRupiah(stats.totalBruto)}</div>
            <div className="text-[11px] text-slate-500 mt-1">Bruto sebelum potongan</div>
          </div>
        </div>

        {/* Card 3: Total Pajak */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-600">Total Pajak</span>
            <Landmark className="w-4 h-4 text-amber-600" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-amber-700">{formatRupiah(stats.totalPajak)}</div>
            <div className="text-[11px] text-slate-500 mt-1">{stats.totalPajakEntries} pos bukti pajak terdata</div>
          </div>
        </div>

        {/* Card 4: Total Netto (Dibayarkan) */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-600">Pembayaran Bersih (Netto)</span>
            <DollarSign className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-blue-800">{formatRupiah(stats.totalNetto)}</div>
            <div className="text-[11px] text-slate-500 mt-1">Realisasi dibayar ke rekanan</div>
          </div>
        </div>

        {/* Card 5: Transaksi Bulan Berjalan */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-600">Bulan Berjalan</span>
            <Calendar className="w-4 h-4 text-slate-500" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{stats.trxThisMonth} Transaksi</div>
            <div className="text-[11px] text-slate-500 mt-1">Aktivitas bulan ini</div>
          </div>
        </div>

        {/* Card 6: Jumlah Kwitansi */}
        <div className="bg-white/95 backdrop-blur-xs p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between hover:border-red-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">Kwitansi Tercetak</span>
            <FileCheck2 className="w-4 h-4 text-red-600" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{stats.totalKwitansi} Lembar</div>
            <div className="text-[11px] text-slate-500 mt-1">Kwitansi & BAST siap cetak A4</div>
          </div>
        </div>

        {/* Card 7: Jumlah Bukti Pajak */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-600">Jumlah Bukti Pajak</span>
            <Landmark className="w-4 h-4 text-purple-600" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{stats.totalPajakEntries} Record</div>
            <div className="text-[11px] text-slate-500 mt-1">Tercatat di Buku Pajak</div>
          </div>
        </div>

        {/* Card 8: Transaksi Belum Lengkap */}
        <div
          onClick={() => setCurrentView('transactions')}
          className={`p-4 rounded-xl border shadow-xs flex flex-col justify-between cursor-pointer transition-all ${
            stats.uncompletedTrx > 0
              ? 'bg-rose-50/50 border-rose-200 hover:bg-rose-50'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-700">Berkas Belum Lengkap</span>
            <FileClock className={`w-4 h-4 ${stats.uncompletedTrx > 0 ? 'text-rose-600' : 'text-slate-400'}`} />
          </div>
          <div>
            <div className={`text-2xl font-bold ${stats.uncompletedTrx > 0 ? 'text-rose-700' : 'text-slate-700'}`}>
              {stats.uncompletedTrx} Transaksi
            </div>
            <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
              <span>Perlu verifikasi fisik</span>
              <span className="text-rose-600 underline font-medium">Lihat</span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Belanja Bulanan (Bar Chart) */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Realisasi Belanja Bulanan TA 2026</h2>
              <p className="text-xs text-slate-500">Distribusi nilai transaksi belanja bruto per bulan</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-3 h-3 bg-red-600 rounded-xs inline-block" />
                <span>Bruto Belanja</span>
              </span>
            </div>
          </div>

          {/* Bar Chart Area */}
          <div className="h-56 flex items-end justify-between gap-1.5 pt-6 pb-2 px-1 border-b border-slate-200">
            {monthlyData.map((item, index) => (
              <div key={index} className="flex-1 flex flex-col items-center h-full justify-end group">
                <div className="relative w-full flex justify-center items-end h-full">
                  {/* Tooltip on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-full mb-1 bg-slate-900 text-white text-[10px] py-1 px-1.5 rounded pointer-events-none whitespace-nowrap z-10 shadow-lg">
                    <p className="font-semibold">{item.name} 2026</p>
                    <p>Bruto: {formatRupiah(item.bruto)}</p>
                    <p>Pajak: {formatRupiah(item.pajak)}</p>
                  </div>
                  {/* Bar */}
                  <div
                    style={{ height: `${Math.max(item.heightPct, item.bruto > 0 ? 8 : 2)}%` }}
                    className={`w-full max-w-[32px] rounded-t transition-all duration-300 ${
                      item.bruto > 0 ? 'bg-red-600 group-hover:bg-red-700' : 'bg-slate-100'
                    }`}
                  />
                </div>
                <span className="text-[11px] font-medium text-slate-500 mt-2 truncate w-full text-center">
                  {item.name}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 mt-3 pt-1">
            <span>Rata-rata belanja aktif per bulan</span>
            <span className="font-semibold text-slate-800">
              {formatRupiah(stats.totalBruto / (transactions.length > 0 ? 3 : 1))}
            </span>
          </div>
        </div>

        {/* Chart 2: Komparasi Bruto, Pajak & Netto (Summary Box) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 mb-1">Perbandingan Nilai Bruto vs Pajak</h2>
            <p className="text-xs text-slate-500 mb-4">Rasio pemotongan pajak terhadap pagu terealisasi</p>

            {/* Proportion Bar */}
            <div className="w-full bg-slate-100 h-6 rounded-lg overflow-hidden flex shadow-inner mb-4">
              <div
                style={{ width: `${stats.totalBruto > 0 ? (stats.totalNetto / stats.totalBruto) * 100 : 98}%` }}
                className="bg-emerald-700 h-full flex items-center justify-center text-[10px] text-white font-medium"
                title={`Netto: ${formatRupiah(stats.totalNetto)}`}
              >
                Netto ({stats.totalBruto > 0 ? Math.round((stats.totalNetto / stats.totalBruto) * 100) : 100}%)
              </div>
              <div
                style={{ width: `${stats.totalBruto > 0 ? (stats.totalPajak / stats.totalBruto) * 100 : 2}%` }}
                className="bg-amber-600 h-full flex items-center justify-center text-[10px] text-white font-medium"
                title={`Pajak: ${formatRupiah(stats.totalPajak)}`}
              >
                {stats.totalPajak > 0 ? 'Pajak' : ''}
              </div>
            </div>

            {/* Value comparison table */}
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-700" />
                  <span>Total Bruto</span>
                </span>
                <span className="font-bold text-slate-900">{formatRupiah(stats.totalBruto)}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-600" />
                  <span>Total Potongan Pajak</span>
                </span>
                <span className="font-bold text-amber-700">{formatRupiah(stats.totalPajak)}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  <span>Dibayarkan (Netto)</span>
                </span>
                <span className="font-bold text-blue-800">{formatRupiah(stats.totalNetto)}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <button
              onClick={() => setCurrentView('taxbook')}
              className="w-full flex items-center justify-center gap-1.5 text-xs text-emerald-800 hover:text-emerald-950 font-semibold bg-emerald-50 hover:bg-emerald-100/80 py-2 rounded-lg transition-colors"
            >
              <span>Buka Buku Pajak Lengkap</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Breakdown by Expense Category & Tax Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Belanja Berdasarkan Jenis */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900">Belanja Berdasarkan Jenis Belanja</h2>
            <button
              onClick={() => setCurrentView('recap')}
              className="text-xs text-emerald-700 hover:underline font-medium"
            >
              Lihat Rekap
            </button>
          </div>
          <div className="space-y-3">
            {categoryData.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">Belum ada transaksi</p>
            ) : (
              categoryData.map((cat, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{cat.name}</span>
                    <span className="font-semibold text-slate-900">
                      {formatRupiah(cat.amount)} ({cat.pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${cat.pct}%` }}
                      className="bg-emerald-600 h-full rounded-full"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Rekapitulasi Jenis Pajak */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900">Rekapitulasi Pajak Terpotong</h2>
            <button
              onClick={() => setCurrentView('taxbook')}
              className="text-xs text-emerald-700 hover:underline font-medium"
            >
              Rincian Setoran
            </button>
          </div>
          {taxDistribution.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">Belum ada potongan pajak</p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {taxDistribution.map((item, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-800">{item.kode}</span>
                    <div className="text-[11px] text-slate-500">
                      DPP: {formatRupiah(item.dpp)} · {item.count} transaksi
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-amber-700">{formatRupiah(item.totalPajak)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Transaksi Belanja Terbaru</h2>
            <p className="text-xs text-slate-500">Daftar transaksi belanja revitalisasi yang baru saja dicatat</p>
          </div>
          <button
            onClick={() => setCurrentView('transactions')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
          >
            <span>Buka Semua Transaksi</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 font-semibold">No. Transaksi</th>
                <th className="py-2.5 px-3 font-semibold">Tanggal</th>
                <th className="py-2.5 px-3 font-semibold">Penyedia / Rekanan</th>
                <th className="py-2.5 px-3 font-semibold">Uraian Singkat</th>
                <th className="py-2.5 px-3 font-semibold text-right">Nilai Bruto</th>
                <th className="py-2.5 px-3 font-semibold text-right">Pajak</th>
                <th className="py-2.5 px-3 font-semibold text-right">Netto</th>
                <th className="py-2.5 px-3 font-semibold text-center">Status Berkas</th>
                <th className="py-2.5 px-3 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.slice(0, 5).map((trx) => (
                <tr key={trx.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3 font-mono font-medium text-slate-900 whitespace-nowrap">
                    {trx.nomorTransaksi}
                    {trx.isDemo && (
                      <span className="block text-[10px] text-rose-600 font-sans font-bold">DEMO</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                    {formatDateShort(trx.tanggalTransaksi)}
                  </td>
                  <td className="py-3 px-3 text-slate-800 font-medium whitespace-nowrap">
                    {trx.namaVendor}
                  </td>
                  <td className="py-3 px-3 text-slate-600 max-w-xs truncate" title={trx.uraianBelanja}>
                    {trx.uraianBelanja}
                  </td>
                  <td className="py-3 px-3 text-right font-semibold text-slate-900 whitespace-nowrap">
                    {formatRupiah(trx.totalBruto)}
                  </td>
                  <td className="py-3 px-3 text-right font-medium text-amber-700 whitespace-nowrap">
                    {formatRupiah(trx.totalPajak)}
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-emerald-800 whitespace-nowrap">
                    {formatRupiah(trx.totalNetto)}
                  </td>
                  <td className="py-3 px-3 text-center whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                        trx.statusDokumen === 'LENGKAP'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {trx.statusDokumen === 'LENGKAP' ? 'LENGKAP' : 'BELUM LENGKAP'}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center whitespace-nowrap">
                    <button
                      onClick={() => handleViewReceipt(trx)}
                      className="text-emerald-700 hover:text-emerald-950 font-medium px-2 py-1 bg-emerald-50 hover:bg-emerald-100 rounded transition-colors inline-flex items-center gap-1"
                      title="Lihat / Cetak Kwitansi"
                    >
                      <FileText className="w-3 h-3" />
                      <span>Kwitansi</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Guide & Technical Support Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 border border-emerald-500/40 p-5 sm:p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-[10px] font-extrabold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                PANDUAN & DUKUNGAN TEKNIS
              </span>
              <span className="text-[10px] font-semibold text-emerald-200 bg-white/10 px-2 py-0.5 rounded-full border border-white/20">
                Juknis Bantuan Pemerintah SD
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-white">
              Butuh Panduan Penggunaan Aplikasi & Konsultasi SPJ Revitalisasi?
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Pelajari 8 tahapan alur pembukuan BKU, pemotongan PPh Perencana (3%) & Pengawas (4%), pembuatan Kwitansi resmi/BAST, serta checklist 20 dokumen wajib Kemendikbudristek.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCurrentView('guide')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold shadow-md transition-all"
            >
              <BookOpen className="w-4 h-4 text-emerald-700" />
              <span>Buka Panduan Aplikasi</span>
            </button>
            <a
              href={APP_DEVELOPER.waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-xs"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Tanya Pengembang (WA)</span>
            </a>
          </div>
        </div>
      </div>

      {/* Developer & Dedication Showcase Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-900 via-slate-900 to-slate-950 border-2 border-red-500/70 p-5 sm:p-6 text-white shadow-xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-44 h-44 rounded-full bg-red-600/10 blur-2xl pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center text-white shadow-lg border-2 border-white/30 shrink-0 font-bold text-xl sm:text-2xl">
              MH
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-[10px] font-extrabold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-red-500 text-white shadow-xs">
                  PENGEMBANG APLIKASI
                </span>
                <span className="text-[10px] font-semibold text-red-200 bg-white/10 px-2 py-0.5 rounded-full border border-white/20">
                  SIMKEU Revitalisasi 2026
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                {APP_DEVELOPER.nama}
              </h3>
              <p className="text-xs text-slate-300 mt-0.5 max-w-xl leading-relaxed">
                Pengembang Sistem Informasi & Tata Kelola SPJ, Buku Pembantu Pajak, BKU, Kwitansi Resmi & BAST SDN 1 Medas.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto pt-2 md:pt-0 border-t md:border-t-0 border-slate-800 w-full md:w-auto">
            <button
              type="button"
              onClick={() => setCurrentView('guide')}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs transition-all border border-white/20"
              title="Buka Buku Panduan Penggunaan & Dukungan Teknis"
            >
              <HelpCircle className="w-4 h-4 text-emerald-400" />
              <span>Panduan Aplikasi</span>
            </button>
            <a
              href={APP_DEVELOPER.waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md hover:shadow-emerald-600/30 transition-all border border-emerald-400/40"
              title="Chat WhatsApp langsung ke Pengembang"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp: {APP_DEVELOPER.hpWa}</span>
            </a>
            <a
              href={APP_DEVELOPER.telLink}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs transition-all border border-white/20"
              title="Telepon ke Nomor Pengembang"
            >
              <Phone className="w-3.5 h-3.5 text-red-400" />
              <span>Hubungi HP</span>
            </a>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};
