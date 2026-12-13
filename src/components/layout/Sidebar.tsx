import React from 'react';
import {
  LayoutDashboard,
  Receipt,
  FileText,
  Landmark,
  TableProperties,
  FileSpreadsheet,
  Database,
  ArrowDownUp,
  History,
  Settings,
  X,
  Building2,
  Calendar,
  BookOpen,
  Wallet,
  FileCheck,
  Printer,
  School,
  MapPin,
  SlidersHorizontal,
  Phone,
  MessageCircle,
  Code2,
  Briefcase,
  Percent,
  ChevronRight,
  HelpCircle,
  Boxes,
} from 'lucide-react';
import { useApp, ViewType } from '../../context/AppContext';
import { APP_DEVELOPER } from '../../data/developerInfo';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const {
    currentView,
    setCurrentView,
    taxViewTab,
    taxPphSubTab,
    openTaxMenu,
    schoolProfile,
    transactions,
    openPrintCenter,
    openSchoolProfileModal,
  } = useApp();

  // Count uncompleted transactions for badge
  const uncompletedCount = transactions.filter((t) => t.statusDokumen !== 'LENGKAP').length;

  const navItems: { id: ViewType; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard Awal', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transaksi Belanja', icon: Receipt, badge: uncompletedCount },
    { id: 'receipts', label: 'Kwitansi & Berita Acara', icon: FileText },
    { id: 'bku', label: 'Buku Kas Umum (BKU)', icon: BookOpen },
    { id: 'bankbook', label: 'Buku Pembantu Bank', icon: Landmark },
    { id: 'cashbook', label: 'Buku Kas Tunai', icon: Wallet },
    { id: 'taxbook', label: 'Buku Pembantu Pajak', icon: Landmark },
    { id: 'recap', label: 'Rekap Belanja', icon: TableProperties },
    { id: 'material-analysis', label: 'Analisis Material & Upah', icon: Boxes },
    { id: 'reports', label: 'Laporan Keuangan', icon: FileSpreadsheet },
    { id: 'master', label: 'Master Data', icon: Database },
    { id: 'import-export', label: 'Import / Export & Backup', icon: ArrowDownUp },
    { id: 'audit', label: 'Log Aktivitas (Audit)', icon: History },
    { id: 'settings', label: 'Pengaturan Sistem', icon: Settings },
    { id: 'guide', label: 'Panduan & Dukungan Teknis', icon: HelpCircle },
  ];

  const handleSelectView = (view: ViewType) => {
    setCurrentView(view);
    onClose();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="print:hidden fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`print:hidden fixed top-0 bottom-0 left-0 z-50 w-72 bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleSelectView('dashboard')}
            className="flex items-center gap-3 text-left group hover:opacity-90 transition-opacity focus:outline-none"
            title="Kembali ke Dashboard Awal"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold shadow-md group-hover:bg-emerald-500 transition-colors">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm tracking-tight text-white flex items-center gap-1.5 group-hover:text-emerald-300 transition-colors">
                <span>SIMKEU</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 bg-emerald-950 text-emerald-300 border border-emerald-700/50 rounded">
                  REVITALISASI
                </span>
              </div>
              <div className="text-xs text-slate-400 font-medium">SDN 1 Medas · TA 2026</div>
            </div>
          </button>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            aria-label="Tutup menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* School Info Pill & Quick Edit */}
        <div className="px-4 py-3 bg-slate-850/60 border-b border-slate-800/80 text-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold">
              Satuan Pendidikan
            </span>
            <button
              type="button"
              onClick={() => {
                openSchoolProfileModal();
                onClose();
              }}
              className="text-[10px] text-emerald-400 hover:text-emerald-300 font-semibold underline flex items-center gap-1"
              title="Isi atau sesuaikan profil data sekolah"
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>
          <div className="font-semibold text-slate-200 truncate">{schoolProfile.namaSekolah}</div>
          <div className="text-slate-400 text-[11px] truncate flex items-center gap-1.5 mt-0.5">
            <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="truncate">{schoolProfile.desaKelurahan}, {schoolProfile.kecamatan}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              openSchoolProfileModal();
              onClose();
            }}
            className="mt-2 w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 text-[11px] font-semibold transition-all shadow-xs"
          >
            <School className="w-3.5 h-3.5 text-emerald-400" />
            <span>Isi Data Awal Sekolah</span>
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;

            if (item.id === 'taxbook') {
              const isTaxActive = currentView === 'taxbook';
              return (
                <div key={item.id} className="space-y-1">
                  <button
                    onClick={() => {
                      openTaxMenu('BUKU_PAJAK');
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                      isTaxActive && taxViewTab === 'BUKU_PAJAK'
                        ? 'bg-emerald-600 text-white font-semibold shadow-xs'
                        : isTaxActive
                        ? 'bg-slate-800 text-emerald-300 font-semibold'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isTaxActive ? 'text-emerald-300' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-900/60 text-purple-200 border border-purple-700/50">
                      Pajak
                    </span>
                  </button>

                  {/* Sub-menu Pajak: PPh Perencana 3% & PPh Pengawas 4% */}
                  <div className="ml-4 pl-3 border-l border-slate-800 space-y-1 py-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        openTaxMenu('KALKULATOR_PPH_JASA', 'PERENCANA');
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${
                        isTaxActive && taxViewTab === 'KALKULATOR_PPH_JASA' && taxPphSubTab === 'PERENCANA'
                          ? 'bg-blue-600 text-white font-bold shadow-2xs'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                      title="Kalkulator & Pembukuan PPh Perencana Konstruksi (3%)"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Briefcase className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span className="truncate">PPh Perencana</span>
                      </div>
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-bold font-mono bg-blue-950 text-blue-300 border border-blue-700/60">
                        3%
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        openTaxMenu('KALKULATOR_PPH_JASA', 'PENGAWAS');
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${
                        isTaxActive && taxViewTab === 'KALKULATOR_PPH_JASA' && taxPphSubTab === 'PENGAWAS'
                          ? 'bg-indigo-600 text-white font-bold shadow-2xs'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                      title="Kalkulator & Pembukuan PPh Pengawas Konstruksi (4%)"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Briefcase className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="truncate">PPh Pengawas</span>
                      </div>
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-bold font-mono bg-indigo-950 text-indigo-300 border border-indigo-700/60">
                        4%
                      </span>
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <button
                key={item.id}
                onClick={() => handleSelectView(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-600 text-white font-semibold shadow-xs'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      isActive ? 'bg-white text-emerald-800' : 'bg-rose-900/80 text-rose-200 border border-rose-700/60'
                    }`}
                    title={`${item.badge} berkas perlu dilengkapi`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Quick Print Menus - BAST & Dokumen SPJ */}
          <div className="pt-3 mt-3 border-t border-slate-800 space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Dokumen Berita Acara & SPJ
            </div>
            <button
              type="button"
              onClick={() => {
                openPrintCenter('BAST');
                onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold text-emerald-300 bg-emerald-950/70 border border-emerald-800/80 hover:bg-emerald-900 transition-colors shadow-xs"
            >
              <div className="flex items-center gap-3">
                <FileCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Berita Acara (BAST)</span>
              </div>
              <span className="text-[10px] bg-emerald-800/70 text-emerald-200 px-1.5 py-0.5 rounded font-mono font-bold">
                Cetak
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                openSchoolProfileModal();
                onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold text-slate-300 bg-slate-800/70 border border-slate-700/80 hover:bg-slate-800 hover:text-white transition-colors shadow-xs"
            >
              <div className="flex items-center gap-3">
                <School className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Isi Data Awal Sekolah</span>
              </div>
              <span className="text-[10px] bg-slate-700 text-slate-200 px-1.5 py-0.5 rounded font-mono font-bold">
                Profil
              </span>
            </button>
          </div>
        </nav>

        {/* Developer & App Footer Info */}
        <div className="p-3 border-t border-slate-800 text-[11px] text-slate-400 bg-slate-950/70 space-y-2">
          {/* Developer Card */}
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800/80 shadow-xs">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1">
              <Code2 className="w-3 h-3 text-emerald-400" />
              <span>Pengembang Aplikasi</span>
            </div>
            <div className="font-semibold text-slate-100 text-xs tracking-tight">
              {APP_DEVELOPER.nama}
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] pt-1 border-t border-slate-800">
              <div className="text-slate-300 flex items-center gap-1 font-mono">
                <Phone className="w-3 h-3 text-emerald-400" />
                <span>{APP_DEVELOPER.hpWa}</span>
              </div>
              <a
                href={APP_DEVELOPER.waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                title="Hubungi Pengembang via WhatsApp"
              >
                <MessageCircle className="w-2.5 h-2.5" />
                <span>WA</span>
              </a>
            </div>
            <button
              type="button"
              onClick={() => handleSelectView('guide')}
              className="mt-2 w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 text-[10px] font-bold transition-colors"
              title="Buka Buku Panduan Penggunaan & Juknis SPJ"
            >
              <HelpCircle className="w-3 h-3 text-emerald-400" />
              <span>Buka Panduan & Juknis SPJ</span>
            </button>
          </div>

          <div className="text-[10px] text-slate-500 flex items-center justify-between px-0.5">
            <span>SDN 1 Medas · TA 2026</span>
            <span>v2.6 SPJ</span>
          </div>
        </div>
      </aside>
    </>
  );
};
