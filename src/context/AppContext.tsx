import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  SchoolProfile,
  Vendor,
  ExpenseType,
  TaxSetting,
  FundSource,
  ActivityProject,
  NumberingConfig,
  Transaction,
  AuditLog,
  UserRole,
  KasMovement,
  BudgetBalanceConfig,
  TaxPaymentSourceMode,
} from '../types';
import { StorageService, RestoreBackupResult } from '../services/storage';
import { exportTransactionsCsv } from '../utils/excelHelper';
import { reapplyNumberingToAllTransactions } from '../utils/numberGenerator';
import { BudgetBalanceReport, evaluateBudgetBalance } from '../utils/budgetBalance';

export type ViewType =
  | 'dashboard'
  | 'transactions'
  | 'receipts'
  | 'bku'
  | 'bankbook'
  | 'cashbook'
  | 'taxbook'
  | 'recap'
  | 'material-analysis'
  | 'reports'
  | 'master'
  | 'import-export'
  | 'audit'
  | 'settings'
  | 'guide';

export type PrintDocType =
  | 'KWITANSI'
  | 'RINCIAN'
  | 'BAST'
  | 'PEMERIKSAAN_BARANG'
  | 'BKU'
  | 'BANK'
  | 'TUNAI'
  | 'PAJAK'
  | 'VERIFIKASI'
  | 'BUNDEL'
  | 'RETRIBUSI';

export interface PrintCenterOptions {
  autoPrint?: boolean;
  selectedMonth?: string;
  startDate?: string;
  endDate?: string;
  signingDate?: string;
  signingPlace?: string;
}

interface AppContextType {
  schoolProfile: SchoolProfile;
  updateSchoolProfile: (profile: SchoolProfile) => void;

  vendors: Vendor[];
  addVendor: (vendor: Omit<Vendor, 'id'>) => Vendor;
  updateVendor: (id: string, vendor: Partial<Vendor>) => void;
  deleteVendor: (id: string) => void;

  expenseTypes: ExpenseType[];
  addExpenseType: (item: Omit<ExpenseType, 'id'>) => void;
  updateExpenseType: (id: string, item: Partial<ExpenseType>) => void;
  deleteExpenseType: (id: string) => void;

  taxSettings: TaxSetting[];
  addTaxSetting: (item: Omit<TaxSetting, 'id'>) => void;
  updateTaxSetting: (id: string, item: Partial<TaxSetting>) => void;
  deleteTaxSetting: (id: string) => void;

  fundSources: FundSource[];
  addFundSource: (item: Omit<FundSource, 'id'>) => void;
  updateFundSource: (id: string, item: Partial<FundSource>) => void;
  deleteFundSource: (id: string) => void;

  activities: ActivityProject[];
  addActivity: (item: Omit<ActivityProject, 'id'>) => void;
  updateActivity: (id: string, item: Partial<ActivityProject>) => void;
  deleteActivity: (id: string) => void;

  numberingConfig: NumberingConfig;
  updateNumberingConfig: (config: NumberingConfig) => void;
  reapplyAllSpjNumbers: (customConfig?: NumberingConfig) => number;

  budgetBalanceConfig: BudgetBalanceConfig;
  updateBudgetBalanceConfig: (config: BudgetBalanceConfig) => void;
  budgetBalanceReport: BudgetBalanceReport;

  taxPaymentSource: TaxPaymentSourceMode;
  updateTaxPaymentSource: (mode: TaxPaymentSourceMode) => void;

  transactions: Transaction[];
  addTransaction: (trx: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => Transaction;
  updateTransaction: (id: string, trx: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  kasMovements: KasMovement[];
  addKasMovement: (movement: Omit<KasMovement, 'id' | 'createdAt'>) => KasMovement;
  deleteKasMovement: (id: string) => void;

  isKasMovementModalOpen: boolean;
  setIsKasMovementModalOpen: (open: boolean) => void;

  auditLogs: AuditLog[];
  logActivity: (activity: string, referenceNumber: string, keterangan: string) => void;

  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;

  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;

  taxViewTab: 'BUKU_PAJAK' | 'KALKULATOR_PPH_JASA' | 'KALKULATOR_RETRIBUSI' | 'KATALOG_MBLB';
  setTaxViewTab: (tab: 'BUKU_PAJAK' | 'KALKULATOR_PPH_JASA' | 'KALKULATOR_RETRIBUSI' | 'KATALOG_MBLB') => void;
  taxPphSubTab: 'PERENCANA' | 'PENGAWAS';
  setTaxPphSubTab: (sub: 'PERENCANA' | 'PENGAWAS') => void;
  openTaxMenu: (tab?: 'BUKU_PAJAK' | 'KALKULATOR_PPH_JASA' | 'KALKULATOR_RETRIBUSI' | 'KATALOG_MBLB', pphSubTab?: 'PERENCANA' | 'PENGAWAS') => void;

  selectedTrxForReceipt: Transaction | null;
  setSelectedTrxForReceipt: (trx: Transaction | null) => void;

  editingTrx: Transaction | null;
  setEditingTrx: (trx: Transaction | null) => void;

  isTrxModalOpen: boolean;
  setIsTrxModalOpen: (open: boolean) => void;

  isPrintCenterOpen: boolean;
  setIsPrintCenterOpen: (open: boolean) => void;
  printDocType: PrintDocType;
  setPrintDocType: (type: PrintDocType) => void;
  printCenterOptions: PrintCenterOptions | null;
  printRequestNonce: number;
  consumeAutoPrintOption: () => void;
  openPrintCenter: (docType?: PrintDocType, trx?: Transaction | null, options?: PrintCenterOptions) => void;

  isSchoolProfileModalOpen: boolean;
  setIsSchoolProfileModalOpen: (open: boolean) => void;
  openSchoolProfileModal: () => void;

  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;

  hasDemoData: boolean;
  clearDemoData: () => void;
  resetAllData: () => void;

  // Weekly Backup Reminder System
  backupStatus: {
    shouldRemind: boolean;
    daysSinceLastBackup: number;
    lastBackupDate: string | null;
    isOverdue: boolean;
    isEnabled: boolean;
    formatVersion?: string;
    revisionNote?: string;
  };
  showBackupReminderToast: boolean;
  setShowBackupReminderToast: (show: boolean) => void;
  downloadFullBackup: () => void;
  restoreFullBackup: (backupInput: string | any) => RestoreBackupResult;
  exportCsvTransactions: () => void;
  snoozeBackupReminder: (days?: number) => void;
  setBackupReminderEnabled: (enabled: boolean) => void;
  triggerManualBackupReminder: () => void;
  refreshBackupStatus: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Jalankan inisialisasi & normalisasi storage secara sinkron sebelum state dibaca pertama kali
  StorageService.initStorage();

  const [schoolProfile, setSchoolProfileState] = useState<SchoolProfile>(() => StorageService.getSchool());
  const [vendors, setVendorsState] = useState<Vendor[]>(() => StorageService.getVendors());
  const [expenseTypes, setExpenseTypesState] = useState<ExpenseType[]>(() => StorageService.getExpenseTypes());
  const [taxSettings, setTaxSettingsState] = useState<TaxSetting[]>(() => StorageService.getTaxSettings());
  const [fundSources, setFundSourcesState] = useState<FundSource[]>(() => StorageService.getFundSources());
  const [activities, setActivitiesState] = useState<ActivityProject[]>(() => StorageService.getActivities());
  const [numberingConfig, setNumberingConfigState] = useState<NumberingConfig>(() => StorageService.getNumberingConfig());
  const [budgetBalanceConfig, setBudgetBalanceConfigState] = useState<BudgetBalanceConfig>(() =>
    StorageService.getBudgetBalanceConfig()
  );
  const [taxPaymentSource, setTaxPaymentSourceState] = useState<TaxPaymentSourceMode>(() =>
    StorageService.getTaxPaymentSource()
  );
  const [transactions, setTransactionsState] = useState<Transaction[]>(() => StorageService.getTransactions());
  const [kasMovements, setKasMovementsState] = useState<KasMovement[]>(() => StorageService.getKasMovements());
  const [auditLogs, setAuditLogsState] = useState<AuditLog[]>(() => StorageService.getAuditLogs());
  const [currentRole, setCurrentRoleState] = useState<UserRole>(() => StorageService.getUserRole());

  const budgetBalanceReport = React.useMemo(
    () => evaluateBudgetBalance(transactions, kasMovements, budgetBalanceConfig),
    [transactions, kasMovements, budgetBalanceConfig]
  );

  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [taxViewTab, setTaxViewTab] = useState<
    'BUKU_PAJAK' | 'KALKULATOR_PPH_JASA' | 'KALKULATOR_RETRIBUSI' | 'KATALOG_MBLB'
  >('BUKU_PAJAK');
  const [taxPphSubTab, setTaxPphSubTab] = useState<'PERENCANA' | 'PENGAWAS'>('PERENCANA');

  const openTaxMenu = (
    tab: 'BUKU_PAJAK' | 'KALKULATOR_PPH_JASA' | 'KALKULATOR_RETRIBUSI' | 'KATALOG_MBLB' = 'BUKU_PAJAK',
    pphSubTab?: 'PERENCANA' | 'PENGAWAS'
  ) => {
    setCurrentView('taxbook');
    setTaxViewTab(tab);
    if (pphSubTab) {
      setTaxPphSubTab(pphSubTab);
    }
  };
  const [selectedTrxForReceipt, setSelectedTrxForReceipt] = useState<Transaction | null>(null);
  const [editingTrx, setEditingTrx] = useState<Transaction | null>(null);
  const [isTrxModalOpen, setIsTrxModalOpen] = useState<boolean>(false);
  const [isKasMovementModalOpen, setIsKasMovementModalOpen] = useState<boolean>(false);
  const [isPrintCenterOpen, setIsPrintCenterOpen] = useState<boolean>(false);
  const [isSchoolProfileModalOpen, setIsSchoolProfileModalOpen] = useState<boolean>(false);
  const [printDocType, setPrintDocType] = useState<PrintDocType>('KWITANSI');
  const [printCenterOptions, setPrintCenterOptions] = useState<PrintCenterOptions | null>(null);
  const [printRequestNonce, setPrintRequestNonce] = useState<number>(0);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Weekly Backup Reminder State & Logic
  const [backupStatus, setBackupStatus] = useState(() => StorageService.checkWeeklyBackupStatus());
  const [showBackupReminderToast, setShowBackupReminderToast] = useState<boolean>(false);

  // Automatically evaluate weekly backup status on app mount
  useEffect(() => {
    const status = StorageService.checkWeeklyBackupStatus();
    setBackupStatus(status);
    if (status.shouldRemind) {
      const timer = setTimeout(() => {
        setShowBackupReminderToast(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const openSchoolProfileModal = () => {
    setIsSchoolProfileModalOpen(true);
  };

  const openPrintCenter = (
    docType: PrintDocType = 'KWITANSI',
    trx: Transaction | null = null,
    options?: PrintCenterOptions
  ) => {
    setPrintDocType(docType);
    if (trx) {
      setSelectedTrxForReceipt(trx);
    }
    setPrintCenterOptions(options ?? null);
    setPrintRequestNonce((n) => n + 1);
    setIsPrintCenterOpen(true);
  };

  const consumeAutoPrintOption = () => {
    setPrintCenterOptions((prev) => (prev ? { ...prev, autoPrint: false } : prev));
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const logActivity = (activity: string, referenceNumber: string, keterangan: string) => {
    StorageService.addAuditLog({
      user: currentRole === 'ADMIN' ? 'Kepala / Bendahara' : currentRole === 'OPERATOR' ? 'Operator Revitalisasi' : 'Pemeriksa Keuangan',
      role: currentRole,
      activity,
      referenceNumber,
      keterangan,
    });
    setAuditLogsState(StorageService.getAuditLogs());
  };

  const updateSchoolProfile = (profile: SchoolProfile) => {
    StorageService.saveSchool(profile);
    setSchoolProfileState(profile);
    logActivity('Ubah Identitas Sekolah', profile.namaSekolah, 'Memperbarui profil data sekolah & penandatangan');
    showToast('Identitas sekolah berhasil diperbarui');
  };

  const addVendor = (vendorData: Omit<Vendor, 'id'>): Vendor => {
    const newVendor: Vendor = {
      ...vendorData,
      id: `vnd-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };
    const updated = [newVendor, ...vendors];
    StorageService.saveVendors(updated);
    setVendorsState(updated);
    logActivity('Tambah Rekanan/Penyedia', newVendor.namaToko, `Menambahkan toko ${newVendor.namaToko}`);
    showToast(`Penyedia "${newVendor.namaToko}" berhasil ditambahkan`);
    return newVendor;
  };

  const updateVendor = (id: string, partial: Partial<Vendor>) => {
    const updated = vendors.map((v) => (v.id === id ? { ...v, ...partial } : v));
    StorageService.saveVendors(updated);
    setVendorsState(updated);
    logActivity('Ubah Rekanan/Penyedia', id, `Memperbarui data penyedia`);
    showToast('Data penyedia berhasil diperbarui');
  };

  const deleteVendor = (id: string) => {
    const target = vendors.find((v) => v.id === id);
    const updated = vendors.filter((v) => v.id !== id);
    StorageService.saveVendors(updated);
    setVendorsState(updated);
    logActivity('Hapus Rekanan/Penyedia', target?.namaToko || id, `Menghapus rekanan`);
    showToast('Penyedia berhasil dihapus');
  };

  const addExpenseType = (item: Omit<ExpenseType, 'id'>) => {
    const newItem: ExpenseType = {
      ...item,
      id: `exp-${Date.now()}`,
    };
    const updated = [...expenseTypes, newItem];
    StorageService.saveExpenseTypes(updated);
    setExpenseTypesState(updated);
    showToast('Jenis belanja berhasil ditambahkan');
  };

  const updateExpenseType = (id: string, item: Partial<ExpenseType>) => {
    const updated = expenseTypes.map((e) => (e.id === id ? { ...e, ...item } : e));
    StorageService.saveExpenseTypes(updated);
    setExpenseTypesState(updated);
    showToast('Jenis belanja berhasil diubah');
  };

  const deleteExpenseType = (id: string) => {
    const updated = expenseTypes.filter((e) => e.id !== id);
    StorageService.saveExpenseTypes(updated);
    setExpenseTypesState(updated);
    showToast('Jenis belanja dihapus');
  };

  const addTaxSetting = (item: Omit<TaxSetting, 'id'>) => {
    const newItem: TaxSetting = {
      ...item,
      id: `tax-${Date.now()}`,
    };
    const updated = [...taxSettings, newItem];
    StorageService.saveTaxSettings(updated);
    setTaxSettingsState(updated);
    logActivity('Tambah Jenis Pajak', newItem.kodePajak, `Menambahkan pengaturan tarif ${newItem.namaPajak}`);
    showToast('Pengaturan jenis pajak berhasil disimpan');
  };

  const updateTaxSetting = (id: string, item: Partial<TaxSetting>) => {
    const updated = taxSettings.map((t) => (t.id === id ? { ...t, ...item } : t));
    StorageService.saveTaxSettings(updated);
    setTaxSettingsState(updated);
    logActivity('Ubah Pengaturan Pajak', id, `Mengubah tarif / ketentuan pajak`);
    showToast('Pengaturan pajak berhasil diperbarui');
  };

  const deleteTaxSetting = (id: string) => {
    const updated = taxSettings.filter((t) => t.id !== id);
    StorageService.saveTaxSettings(updated);
    setTaxSettingsState(updated);
    showToast('Jenis pajak dihapus');
  };

  const addFundSource = (item: Omit<FundSource, 'id'>) => {
    const newItem: FundSource = { ...item, id: `fnd-${Date.now()}` };
    const updated = [...fundSources, newItem];
    StorageService.saveFundSources(updated);
    setFundSourcesState(updated);
    showToast('Sumber dana ditambahkan');
  };

  const updateFundSource = (id: string, item: Partial<FundSource>) => {
    const updated = fundSources.map((f) => (f.id === id ? { ...f, ...item } : f));
    StorageService.saveFundSources(updated);
    setFundSourcesState(updated);
    showToast('Sumber dana diperbarui');
  };

  const deleteFundSource = (id: string) => {
    const updated = fundSources.filter((f) => f.id !== id);
    StorageService.saveFundSources(updated);
    setFundSourcesState(updated);
    showToast('Sumber dana dihapus');
  };

  const addActivity = (item: Omit<ActivityProject, 'id'>) => {
    const newItem: ActivityProject = { ...item, id: `act-${Date.now()}` };
    const updated = [...activities, newItem];
    StorageService.saveActivities(updated);
    setActivitiesState(updated);
    showToast('Kegiatan ditambahkan');
  };

  const updateActivity = (id: string, item: Partial<ActivityProject>) => {
    const updated = activities.map((a) => (a.id === id ? { ...a, ...item } : a));
    StorageService.saveActivities(updated);
    setActivitiesState(updated);
    showToast('Kegiatan diperbarui');
  };

  const deleteActivity = (id: string) => {
    const updated = activities.filter((a) => a.id !== id);
    StorageService.saveActivities(updated);
    setActivitiesState(updated);
    showToast('Kegiatan dihapus');
  };

  const updateNumberingConfig = (config: NumberingConfig) => {
    StorageService.saveNumberingConfig(config);
    setNumberingConfigState(config);
    showToast('Pengaturan format penomoran berhasil disimpan');
  };

  const updateBudgetBalanceConfig = (config: BudgetBalanceConfig) => {
    const saved = StorageService.saveBudgetBalanceConfig(config);
    setBudgetBalanceConfigState(saved);
    logActivity(
      'Pengaturan Kontrol Keseimbangan Anggaran',
      `Material ${saved.targetMaterialPct}% : Upah Maks ${saved.maxUpahPct}%`,
      saved.paguAnggaranMode === 'CUSTOM_PAGU'
        ? `Pagu Anggaran Total ditetapkan Rp ${saved.customPaguAnggaran.toLocaleString('id-ID')}`
        : 'Basis anggaran otomatis dari Total Penerimaan Dana Bantuan'
    );
    showToast('Pengaturan kontrol keseimbangan Material & Upah berhasil disimpan');
  };

  const updateTaxPaymentSource = (mode: TaxPaymentSourceMode) => {
    const saved = StorageService.saveTaxPaymentSource(mode);
    setTaxPaymentSourceState(saved);
    const label =
      saved === 'TUNAI'
        ? 'Selalu Kas Tunai Bendahara (Brankas)'
        : saved === 'BANK'
        ? 'Rekening Bank (Transfer/CMS)'
        : 'Kas Tunai Bendahara yang Tersedia (Otomatis Bank jika Tunai kurang)';
    logActivity('Pengaturan Sumber Kas Pajak', saved, `Pembayaran/setor pajak menggunakan: ${label}`);
    showToast(`Pengaturan pembayaran pajak diubah: ${label}`);
  };

  const reapplyAllSpjNumbers = (customConfig?: NumberingConfig): number => {
    const activeConfig = customConfig || numberingConfig;
    if (customConfig) {
      StorageService.saveNumberingConfig(customConfig);
    }
    const { updatedTransactions, nextNumberKwitansi, nextNumberBast } = reapplyNumberingToAllTransactions(
      transactions,
      activeConfig,
      activities
    );
    StorageService.saveTransactions(updatedTransactions);
    setTransactionsState(updatedTransactions);

    const nextCfg: NumberingConfig = {
      ...activeConfig,
      nextNumberKwitansi,
      nextNumberBast,
    };
    StorageService.saveNumberingConfig(nextCfg);
    setNumberingConfigState(nextCfg);

    logActivity(
      'Penomoran Ulang SPJ (Kwitansi & BAST)',
      `${updatedTransactions.length} transaksi`,
      `Menerapkan format penomoran otomatis baru ke ${updatedTransactions.length} transaksi SPJ.`
    );
    showToast(`Berhasil memperbarui nomor Kwitansi & BAST untuk ${updatedTransactions.length} transaksi`);
    return updatedTransactions.length;
  };

  const addTransaction = (trxData: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Transaction => {
    const now = new Date().toISOString();
    const newTrx: Transaction = {
      ...trxData,
      id: `trx-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      createdAt: now,
      updatedAt: now,
    };
    const updated = [newTrx, ...transactions];
    StorageService.saveTransactions(updated);
    setTransactionsState(updated);

    // Auto increment numbering
    const updatedNum: NumberingConfig = {
      ...numberingConfig,
      nextNumberTrx: numberingConfig.nextNumberTrx + 1,
      nextNumberKwitansi: numberingConfig.nextNumberKwitansi + 1,
      nextNumberBast: (numberingConfig.nextNumberBast ?? numberingConfig.nextNumberKwitansi) + 1,
      nextNumberPajak: numberingConfig.nextNumberPajak + (newTrx.pajakList.length > 0 ? 1 : 0),
    };
    StorageService.saveNumberingConfig(updatedNum);
    setNumberingConfigState(updatedNum);

    logActivity(
      'Tambah Transaksi Belanja',
      newTrx.nomorTransaksi,
      `Belanja ${newTrx.namaJenisBelanja} kepada ${newTrx.namaVendor} sejumlah Rp ${newTrx.totalBruto.toLocaleString('id-ID')}`
    );
    showToast(`Transaksi ${newTrx.nomorTransaksi} berhasil disimpan`);
    return newTrx;
  };

  const updateTransaction = (id: string, partial: Partial<Transaction>) => {
    const now = new Date().toISOString();
    const updated = transactions.map((t) => (t.id === id ? { ...t, ...partial, updatedAt: now } : t));
    StorageService.saveTransactions(updated);
    setTransactionsState(updated);

    const target = transactions.find((t) => t.id === id);
    logActivity('Ubah Transaksi', target?.nomorTransaksi || id, `Memperbarui data rincian belanja/dokumen`);
    showToast('Transaksi berhasil diperbarui');
  };

  const deleteTransaction = (id: string) => {
    const target = transactions.find((t) => t.id === id);
    const updated = transactions.filter((t) => t.id !== id);
    StorageService.saveTransactions(updated);
    setTransactionsState(updated);

    logActivity('Hapus Transaksi', target?.nomorTransaksi || id, `Menghapus transaksi belanja`);
    showToast('Transaksi berhasil dihapus');
  };

  const addKasMovement = (movement: Omit<KasMovement, 'id' | 'createdAt'>): KasMovement => {
    const newEntry = StorageService.addKasMovement(movement);
    setKasMovementsState(StorageService.getKasMovements());
    logActivity(
      movement.tipe === 'PENERIMAAN_DANA' ? 'Penerimaan Dana Masuk' : movement.tipe === 'TARIK_TUNAI' ? 'Penarikan Kas Tunai' : 'Mutasi Kas',
      movement.nomorBukti,
      `${movement.uraian} (Rp ${movement.nominal.toLocaleString('id-ID')})`
    );
    showToast(`Mutasi kas "${movement.nomorBukti}" berhasil dicatat`);
    return newEntry;
  };

  const deleteKasMovement = (id: string) => {
    const target = kasMovements.find((m) => m.id === id);
    StorageService.deleteKasMovement(id);
    setKasMovementsState(StorageService.getKasMovements());
    logActivity('Hapus Mutasi Kas', target?.nomorBukti || id, `Menghapus mutasi kas`);
    showToast('Mutasi kas berhasil dihapus');
  };

  const setCurrentRole = (role: UserRole) => {
    StorageService.saveUserRole(role);
    setCurrentRoleState(role);
    showToast(`Peran pengguna dialihkan ke: ${role}`, 'info');
  };

  const hasDemoData =
    transactions.some((t) => t.isDemo) ||
    vendors.some((v) => v.isDemo) ||
    kasMovements.some((m) => m.isDemo);

  const clearDemoData = () => {
    StorageService.clearDemoData();
    setTransactionsState(StorageService.getTransactions());
    setVendorsState(StorageService.getVendors());
    setKasMovementsState(StorageService.getKasMovements());
    setAuditLogsState(StorageService.getAuditLogs());
    showToast('Seluruh data DEMO berhasil dibersihkan');
  };

  const resetAllData = () => {
    StorageService.resetAllData();
    setSchoolProfileState(StorageService.getSchool());
    setVendorsState([]);
    setTransactionsState([]);
    setKasMovementsState([]);
    setNumberingConfigState(StorageService.getNumberingConfig());
    setBudgetBalanceConfigState(StorageService.getBudgetBalanceConfig());
    setTaxPaymentSourceState(StorageService.getTaxPaymentSource());
    setAuditLogsState(StorageService.getAuditLogs());
    showToast('Sistem telah di-reset ke kondisi awal', 'info');
  };

  const refreshBackupStatus = () => {
    setBackupStatus(StorageService.checkWeeklyBackupStatus());
  };

  const downloadFullBackup = () => {
    try {
      const backup = StorageService.getFullBackup();
      const jsonText = JSON.stringify(backup, null, 2);
      const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const dlAnchorElem = document.createElement('a');
      dlAnchorElem.href = url;
      const dateStr = new Date().toISOString().split('T')[0];
      dlAnchorElem.download = `SIMKEU_SDN1MEDAS_BACKUP_v2.3_${dateStr}.json`;
      document.body.appendChild(dlAnchorElem);
      dlAnchorElem.click();
      document.body.removeChild(dlAnchorElem);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      StorageService.setLastBackupDate();
      refreshBackupStatus();
      setShowBackupReminderToast(false);
      showToast('Backup data JSON v2.3 (BKU 7 Kolom, Pajak Resmi & Kontrol 65:35) berhasil diunduh');
    } catch (err: any) {
      showToast(`Gagal mengunduh file backup: ${err?.message || 'Terjadi kesalahan'}`, 'error');
    }
  };

  const restoreFullBackup = (backupInput: string | any): RestoreBackupResult => {
    const result = StorageService.restoreFullBackupDetailed(backupInput);
    if (!result.success) {
      showToast(result.error || 'Gagal memulihkan file backup.', 'error');
      return result;
    }

    // Segarkan seluruh state React secara langsung tanpa bergantung pada reload paksa
    setSchoolProfileState(StorageService.getSchool());
    setVendorsState(StorageService.getVendors());
    setExpenseTypesState(StorageService.getExpenseTypes());
    setTaxSettingsState(StorageService.getTaxSettings());
    setFundSourcesState(StorageService.getFundSources());
    setActivitiesState(StorageService.getActivities());
    setNumberingConfigState(StorageService.getNumberingConfig());
    setBudgetBalanceConfigState(StorageService.getBudgetBalanceConfig());
    setTaxPaymentSourceState(StorageService.getTaxPaymentSource());
    setTransactionsState(StorageService.getTransactions());
    setKasMovementsState(StorageService.getKasMovements());
    setAuditLogsState(StorageService.getAuditLogs());
    setCurrentRoleState(StorageService.getUserRole());
    setSelectedTrxForReceipt(null);
    setEditingTrx(null);
    refreshBackupStatus();

    if (result.warning) {
      showToast(`Restore berhasil (${result.stats?.transactions ?? 0} transaksi). ${result.warning}`, 'info');
    } else {
      showToast(
        `Restore backup berhasil! (${result.stats?.transactions ?? 0} transaksi & ${result.stats?.kasMovements ?? 0} mutasi kas langsung aktif)`
      );
    }
    return result;
  };

  const exportCsvTransactions = () => {
    const rows = [
      ['No', 'Nomor Transaksi', 'Nomor Bukti', 'Tanggal', 'Penyedia', 'Uraian', 'Metode Bayar', 'Bruto', 'Pajak', 'Netto'],
      ...transactions.map((t, idx) => [
        idx + 1,
        t.nomorTransaksi,
        t.nomorBukti,
        t.tanggalTransaksi,
        `"${t.namaVendor}"`,
        `"${t.uraianBelanja}"`,
        t.metodePembayaran,
        t.totalBruto,
        t.totalPajak,
        t.totalNetto,
      ]),
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', encodeURI(csvContent));
    const dateStr = new Date().toISOString().split('T')[0];
    dlAnchorElem.setAttribute('download', `transaksi_sdn1medas_${dateStr}.csv`);
    dlAnchorElem.click();
    showToast('File CSV transaksi berhasil diexport');
  };

  const snoozeBackupReminder = (days: number = 1) => {
    StorageService.snoozeBackupReminder(days);
    setShowBackupReminderToast(false);
    setBackupStatus(StorageService.checkWeeklyBackupStatus());
    showToast(`Pengingat backup ditunda selama ${days} hari`, 'info');
  };

  const setBackupReminderEnabled = (enabled: boolean) => {
    StorageService.setBackupReminderEnabled(enabled);
    setBackupStatus(StorageService.checkWeeklyBackupStatus());
  };

  const triggerManualBackupReminder = () => {
    setShowBackupReminderToast(true);
  };

  return (
    <AppContext.Provider
      value={{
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
        budgetBalanceConfig,
        updateBudgetBalanceConfig,
        budgetBalanceReport,
        taxPaymentSource,
        updateTaxPaymentSource,
        transactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        kasMovements,
        addKasMovement,
        deleteKasMovement,
        isKasMovementModalOpen,
        setIsKasMovementModalOpen,
        auditLogs,
        logActivity,
        currentRole,
        setCurrentRole,
        currentView,
        setCurrentView,
        taxViewTab,
        setTaxViewTab,
        taxPphSubTab,
        setTaxPphSubTab,
        openTaxMenu,
        selectedTrxForReceipt,
        setSelectedTrxForReceipt,
        editingTrx,
        setEditingTrx,
        isTrxModalOpen,
        setIsTrxModalOpen,
        isPrintCenterOpen,
        setIsPrintCenterOpen,
        printDocType,
        setPrintDocType,
        printCenterOptions,
        printRequestNonce,
        consumeAutoPrintOption,
        openPrintCenter,
        isSchoolProfileModalOpen,
        setIsSchoolProfileModalOpen,
        openSchoolProfileModal,
        toast,
        showToast,
        hasDemoData,
        clearDemoData,
        resetAllData,
        backupStatus,
        showBackupReminderToast,
        setShowBackupReminderToast,
        downloadFullBackup,
        restoreFullBackup,
        exportCsvTransactions,
        snoozeBackupReminder,
        setBackupReminderEnabled,
        triggerManualBackupReminder,
        refreshBackupStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
