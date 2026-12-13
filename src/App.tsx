import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardView } from './components/dashboard/DashboardView';
import { TransactionListView } from './components/transactions/TransactionListView';
import { TransactionFormModal } from './components/transactions/TransactionFormModal';
import { ReceiptsView } from './components/receipts/ReceiptsView';
import { BkuView } from './components/bku/BkuView';
import { BankBookView } from './components/bank/BankBookView';
import { CashBookView } from './components/cash/CashBookView';
import { TaxBookView } from './components/taxbook/TaxBookView';
import { RecapView } from './components/recap/RecapView';
import { MaterialAnalysisView } from './components/analysis/MaterialAnalysisView';
import { ReportsView } from './components/reports/ReportsView';
import { MasterDataView } from './components/master/MasterDataView';
import { ImportExportView } from './components/importExport/ImportExportView';
import { AuditTrailView } from './components/audit/AuditTrailView';
import { SettingsView } from './components/settings/SettingsView';
import { UserGuideView } from './components/guide/UserGuideView';
import { KasMovementModal } from './components/kas/KasMovementModal';
import { PrintCenterModal } from './components/print/PrintCenterModal';
import { SchoolProfileModal } from './components/school/SchoolProfileModal';
import { CheckCircle2, AlertCircle, Info, LayoutDashboard, ChevronRight } from 'lucide-react';
import { APP_DEVELOPER } from './data/developerInfo';

const VIEW_TITLES: Record<string, string> = {
  dashboard: 'Dashboard Utama',
  transactions: 'Transaksi Belanja Revitalisasi',
  receipts: 'Kwitansi Resmi SPJ',
  bku: 'Buku Kas Umum (BKU)',
  bankbook: 'Buku Pembantu Bank',
  cashbook: 'Buku Kas Tunai',
  taxbook: 'Buku Pembantu Pajak',
  recap: 'Rekapitulasi Belanja',
  'material-analysis': 'Analisis Material & Upah Borongan (BKU)',
  reports: 'Laporan Keuangan & Realisasi',
  master: 'Master Data & Profil Satpen',
  'import-export': 'Import / Export & Backup',
  audit: 'Log Aktivitas (Audit)',
  settings: 'Pengaturan Sistem',
  guide: 'Panduan & Dukungan Teknis',
};

const MainLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const {
    currentView,
    setCurrentView,
    schoolProfile,
    isTrxModalOpen,
    setIsTrxModalOpen,
    isKasMovementModalOpen,
    setIsKasMovementModalOpen,
    editingTrx,
    isPrintCenterOpen,
    setIsPrintCenterOpen,
    isSchoolProfileModalOpen,
    setIsSchoolProfileModalOpen,
    openSchoolProfileModal,
    toast,
  } = useApp();

  return (
    <div
      id="app-root"
      data-print-center-open={isPrintCenterOpen ? 'true' : 'false'}
      className={`min-h-screen bg-slate-50 text-slate-900 flex ${
        isPrintCenterOpen ? 'print:block print:p-0 print:m-0' : 'print:block print:p-0 print:m-0'
      }`}
    >
      {/* Sidebar Nav */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content Area */}
      <div
        className={`app-main-layout flex-1 flex flex-col min-w-0 lg:pl-72 ${
          isPrintCenterOpen ? 'print:hidden hidden-on-print' : 'print:block print:w-full print:p-0 print:m-0'
        }`}
      >
        {/* Header */}
        <Header onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

        {/* View Router */}
        <main
          className={`flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto ${
            isPrintCenterOpen ? 'print:hidden' : 'print:p-0 print:m-0 print:w-full print:max-w-none'
          }`}
          data-print-hidden={isPrintCenterOpen ? 'true' : undefined}
        >
          {/* Breadcrumb Bar with Kembali ke Dashboard Awal */}
          {currentView !== 'dashboard' && (
            <div className="print:hidden mb-4 flex items-center justify-between bg-white px-3 sm:px-4 py-2.5 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setCurrentView('dashboard')}
                  className="inline-flex items-center gap-1.5 font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-100 hover:bg-emerald-200 px-2.5 py-1.5 rounded-lg border border-emerald-300 transition-colors shadow-2xs"
                  title="Klik untuk kembali ke Dashboard Awal"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>Kembali ke Dashboard Awal</span>
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-semibold text-slate-700 truncate max-w-[160px] sm:max-w-none">
                  {VIEW_TITLES[currentView] || currentView}
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={openSchoolProfileModal}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 transition-colors"
                  title="Buka Menu Isi Data Awal & Profil Sekolah"
                >
                  <span>Data Sekolah: {schoolProfile.namaSekolah}</span>
                </button>
              </div>
            </div>
          )}

          {currentView === 'dashboard' && <DashboardView />}
          {currentView === 'transactions' && <TransactionListView />}
          {currentView === 'receipts' && <ReceiptsView />}
          {currentView === 'bku' && <BkuView />}
          {currentView === 'bankbook' && <BankBookView />}
          {currentView === 'cashbook' && <CashBookView />}
          {currentView === 'taxbook' && <TaxBookView />}
          {currentView === 'recap' && <RecapView />}
          {currentView === 'material-analysis' && <MaterialAnalysisView />}
          {currentView === 'reports' && <ReportsView />}
          {currentView === 'master' && <MasterDataView />}
          {currentView === 'import-export' && <ImportExportView />}
          {currentView === 'audit' && <AuditTrailView />}
          {currentView === 'settings' && <SettingsView />}
          {currentView === 'guide' && <UserGuideView />}

          {/* Global Footer with Developer & Institution Credit (Hidden on Print) */}
          <footer className="print:hidden mt-10 pt-4 pb-2 border-t border-slate-200 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-700">SIMKEU Revitalisasi 2026</span>
              <span>·</span>
              <span>SDN 1 Medas, NTB</span>
              <button
                type="button"
                onClick={() => setCurrentView('guide')}
                className="ml-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200 transition-colors"
                title="Buka Buku Panduan Penggunaan & Dukungan Teknis"
              >
                Buku Panduan & Juknis
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-slate-600">
              <span className="text-[11px] font-medium">Pengembang Aplikasi:</span>
              <span className="font-bold text-slate-900">{APP_DEVELOPER.nama}</span>
              <span className="text-slate-300">|</span>
              <a
                href={APP_DEVELOPER.waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 font-bold bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200 transition-colors"
                title="Hubungi Pengembang via WhatsApp"
              >
                <span>HP/WA: {APP_DEVELOPER.hpWa}</span>
              </a>
            </div>
          </footer>
        </main>
      </div>

      {/* Global Transaction Modal */}
      <TransactionFormModal
        isOpen={isTrxModalOpen}
        onClose={() => setIsTrxModalOpen(false)}
        initialData={editingTrx}
      />

      {/* Global Kas Movement Modal */}
      <KasMovementModal
        isOpen={isKasMovementModalOpen}
        onClose={() => setIsKasMovementModalOpen(false)}
      />

      {/* Global Print Center Modal (A4 Siap Pakai) */}
      <PrintCenterModal
        isOpen={isPrintCenterOpen}
        onClose={() => setIsPrintCenterOpen(false)}
      />

      {/* Global School Profile Setup Modal (Isi Data Awal Sekolah) */}
      <SchoolProfileModal
        isOpen={isSchoolProfileModalOpen}
        onClose={() => setIsSchoolProfileModalOpen(false)}
      />

      {/* Toast Notification Alert (Hidden on Print) */}
      {toast && (
        <div className="print:hidden fixed bottom-5 right-5 z-50 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold ${
              toast.type === 'success'
                ? 'bg-emerald-900 text-white border-emerald-700'
                : toast.type === 'error'
                ? 'bg-rose-900 text-white border-rose-700'
                : 'bg-slate-900 text-white border-slate-700'
            }`}
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
            {toast.type === 'info' && <Info className="w-4 h-4 text-blue-400 shrink-0" />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
