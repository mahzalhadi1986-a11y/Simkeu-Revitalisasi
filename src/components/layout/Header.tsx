import React from 'react';
import {
  Menu,
  PlusCircle,
  Trash2,
  UserCheck,
  Shield,
  Eye,
  FileSpreadsheet,
  AlertCircle,
  Printer,
  FileCheck,
  LayoutDashboard,
  School,
  HelpCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const {
    schoolProfile,
    currentRole,
    setCurrentRole,
    setIsTrxModalOpen,
    setEditingTrx,
    hasDemoData,
    clearDemoData,
    currentView,
    setCurrentView,
    openPrintCenter,
    openSchoolProfileModal,
  } = useApp();

  const handleNewTransaction = () => {
    setEditingTrx(null);
    setIsTrxModalOpen(true);
  };

  return (
    <header className="print:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-2.5 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile trigger & School Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 -ml-1 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            aria-label="Buka menu navigasi"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('dashboard')}
            className="flex flex-col text-left group hover:opacity-85 transition-opacity focus:outline-none"
            title="Klik untuk kembali ke Dashboard awal"
          >
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-sm sm:text-base tracking-tight leading-tight group-hover:text-emerald-700 transition-colors">
                SIMKEU
              </span>
              <span className="hidden sm:inline-block text-xs font-semibold px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                TA 2026
              </span>
              <span className="text-slate-400 hidden md:inline">|</span>
              <span className="text-xs sm:text-sm font-medium text-slate-600 truncate max-w-[200px] sm:max-w-[320px] md:max-w-none">
                {schoolProfile.namaSekolah} · {schoolProfile.namaProgram}
              </span>
            </div>
            <span className="text-[11px] text-slate-500 hidden sm:block">
              {schoolProfile.alamat}, {schoolProfile.desaKelurahan}
            </span>
          </button>
        </div>

        {/* Right: Actions, Demo indicator, Role switcher */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Menu Kembali ke Dashboard Awal */}
          <button
            type="button"
            onClick={() => setCurrentView('dashboard')}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-lg border transition-all ${
              currentView === 'dashboard'
                ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200 hover:border-emerald-300 shadow-xs'
            }`}
            title="Kembali ke Dashboard Utama / Halaman Awal"
          >
            <LayoutDashboard className={`w-4 h-4 shrink-0 ${currentView === 'dashboard' ? 'text-white' : 'text-emerald-700'}`} />
            <span className="font-bold">Dashboard Awal</span>
          </button>

          {/* Menu Isi Data Awal Sekolah */}
          <button
            type="button"
            onClick={openSchoolProfileModal}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 shadow-2xs transition-all"
            title="Isi Data Awal & Profil Sekolah"
          >
            <School className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="hidden md:inline">Data Awal Sekolah</span>
          </button>

          {/* Menu Panduan & Dukungan Teknis */}
          <button
            type="button"
            onClick={() => setCurrentView('guide')}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-lg border transition-all ${
              currentView === 'guide'
                ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300 shadow-2xs'
            }`}
            title="Buku Panduan Penggunaan & Dukungan Teknis SIMKEU"
          >
            <HelpCircle className={`w-4 h-4 shrink-0 ${currentView === 'guide' ? 'text-white' : 'text-emerald-700'}`} />
            <span className="hidden lg:inline">Panduan & Bantuan</span>
          </button>
          {hasDemoData && (
            <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 text-rose-800 px-2 sm:px-2.5 py-1 rounded-md text-xs">
              <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span className="font-medium hidden md:inline">DATA DEMO AKTIF</span>
              <button
                onClick={() => {
                  if (window.confirm('Hapus seluruh data demo? Data demo akan dibersihkan tanpa menghapus master data sekolah.')) {
                    clearDemoData();
                  }
                }}
                className="text-rose-700 hover:text-rose-950 font-semibold underline ml-1 flex items-center gap-1"
                title="Hapus data demo sebelum penggunaan resmi"
              >
                <Trash2 className="w-3 h-3" />
                <span>Hapus Demo</span>
              </button>
            </div>
          )}

          {/* Cetak BAST Quick Button */}
          <button
            type="button"
            onClick={() => openPrintCenter('BAST')}
            className="inline-flex items-center gap-1.5 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg shadow-xs transition-all border border-emerald-700"
            title="Cetak Berita Acara Serah Terima (BAST)"
          >
            <FileCheck className="w-3.5 h-3.5 text-emerald-300" />
            <span className="hidden md:inline">Cetak BAST</span>
          </button>

          {/* Print Center Button */}
          <button
            type="button"
            onClick={() => openPrintCenter('KWITANSI')}
            className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-black text-white text-xs sm:text-sm font-medium px-3 py-1.5 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-slate-700"
            title="Buka Pusat Cetak Dokumen SPJ Siap Pakai (Kwitansi, BKU, Rincian, Pajak)"
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Cetak Dokumen</span>
            <span className="sm:hidden">Cetak</span>
          </button>

          {/* New Transaction Button (Disabled for VIEWER) */}
          {currentRole !== 'VIEWER' && (
            <button
              onClick={handleNewTransaction}
              className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-medium px-3 py-1.5 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Tambah Transaksi</span>
              <span className="sm:hidden">Tambah</span>
            </button>
          )}

          {/* Role selector for audit & access preview */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            <span className="text-slate-500 px-1.5 font-medium hidden xl:inline text-[11px]">Peran:</span>
            {(['ADMIN', 'OPERATOR', 'VIEWER'] as UserRole[]).map((role) => (
              <button
                key={role}
                onClick={() => setCurrentRole(role)}
                title={`Ganti peran ke ${role}`}
                className={`px-2 py-1 rounded font-medium text-[11px] transition-all ${
                  currentRole === role
                    ? role === 'ADMIN'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : role === 'OPERATOR'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                {role === 'ADMIN' && 'Admin'}
                {role === 'OPERATOR' && 'Operator'}
                {role === 'VIEWER' && 'Viewer'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};
