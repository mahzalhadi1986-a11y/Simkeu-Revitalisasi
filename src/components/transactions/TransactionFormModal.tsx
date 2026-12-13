import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Plus,
  Trash2,
  Copy,
  CheckCircle2,
  AlertCircle,
  Upload,
  Image as ImageIcon,
  FileCheck,
  Calculator,
  ShieldAlert,
  Sparkles,
  Wallet,
  Landmark,
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  RefreshCw,
  Scale,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  Transaction,
  TransactionItem,
  TransactionTaxItem,
  DocumentChecklist,
  DocumentStatus,
  AttachmentFile,
} from '../../types';
import { formatRupiah } from '../../utils/formatters';
import {
  generateDocNumber,
  generateKwitansiNumber,
  generateBastNumber,
  resolveTransactionBastNumber,
} from '../../utils/numberGenerator';
import { calculateTransactionTaxes } from '../../utils/taxCalculator';
import { TaxDisclaimerNotice } from '../common/TaxDisclaimerNotice';
import {
  MBLB_MATERIALS,
  MBLB_SCHOOL_MATERIALS,
  calculateMblbRetribusi,
} from '../../data/mblbLombokTengah';
import { getKasReconciliationSummary } from '../../utils/ledgerGenerator';
import { evaluateDraftTransactionBalance } from '../../utils/budgetBalance';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Transaction | null;
}

export const TransactionFormModal: React.FC<Props> = ({ isOpen, onClose, initialData }) => {
  const {
    vendors,
    expenseTypes,
    taxSettings,
    activities,
    fundSources,
    numberingConfig,
    budgetBalanceConfig,
    taxPaymentSource,
    transactions,
    kasMovements,
    addTransaction,
    updateTransaction,
    showToast,
  } = useApp();

  // Basic Form State
  const [nomorTransaksi, setNomorTransaksi] = useState('');
  const [nomorBukti, setNomorBukti] = useState('');
  const [nomorKwitansi, setNomorKwitansi] = useState('');
  const [nomorBast, setNomorBast] = useState('');
  const [nomorFakturNota, setNomorFakturNota] = useState('');
  const [tanggalTransaksi, setTanggalTransaksi] = useState('');
  const [isKwitansiManual, setIsKwitansiManual] = useState(false);
  const [isBastManual, setIsBastManual] = useState(false);

  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [namaVendor, setNamaVendor] = useState('');
  const [npwpNikVendor, setNpwpNikVendor] = useState('');
  const [alamatVendor, setAlamatVendor] = useState('');
  const [namaBankVendor, setNamaBankVendor] = useState('');
  const [noRekeningVendor, setNoRekeningVendor] = useState('');

  const [jenisBelanjaId, setJenisBelanjaId] = useState('');
  const [kegiatanId, setKegiatanId] = useState('');
  const [sumberDanaId, setSumberDanaId] = useState('');
  const [uraianBelanja, setUraianBelanja] = useState('');
  const [metodePembayaran, setMetodePembayaran] = useState<'TRANSFER' | 'TUNAI'>('TRANSFER');
  const [keterangan, setKeterangan] = useState('');

  // Items State
  const [items, setItems] = useState<TransactionItem[]>([
    {
      id: `item-${Date.now()}-1`,
      uraian: '',
      volume: 1,
      satuan: 'unit',
      hargaSatuan: 0,
      jumlah: 0,
    },
  ]);

  // Tax selection state
  const [selectedTaxIds, setSelectedTaxIds] = useState<string[]>([]);
  const [customDpps, setCustomDpps] = useState<Record<string, number>>({});
  const [taxSettlementMeta, setTaxSettlementMeta] = useState<Record<string, Partial<TransactionTaxItem>>>({});

  // Retribusi MBLB Lombok Tengah Quick Assistant State
  const [showMblbAssistant, setShowMblbAssistant] = useState(false);
  const [mblbSelectedMaterialId, setMblbSelectedMaterialId] = useState('mblb-pasir-pasang');
  const [mblbVolumeInput, setMblbVolumeInput] = useState<number>(10);

  // Checklist State
  const [checklist, setChecklist] = useState<DocumentChecklist>({
    notaFaktur: true,
    kwitansi: true,
    buktiPembayaran: true,
    buktiPajak: false,
    dokumenPendukung: false,
    dokumentasiBarang: false,
    dokumenLainnya: false,
  });
  const [catatanKelengkapan, setCatatanKelengkapan] = useState('');

  // Attachments State
  const [attachments, setAttachments] = useState<AttachmentFile[]>([]);

  // Confirmation Modal state before saving
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Initialize or reset form
  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setNomorTransaksi(initialData.nomorTransaksi);
      setNomorBukti(initialData.nomorBukti);
      setNomorKwitansi(initialData.nomorKwitansi);
      setNomorBast(
        initialData.nomorBast ||
          resolveTransactionBastNumber(initialData, numberingConfig, activities, transactions)
      );
      setIsKwitansiManual(true);
      setIsBastManual(true);
      setNomorFakturNota(initialData.nomorFakturNota || '');
      setTanggalTransaksi(initialData.tanggalTransaksi);
      setSelectedVendorId(initialData.vendorId);
      setNamaVendor(initialData.namaVendor);
      setNpwpNikVendor(initialData.npwpNikVendor || '');
      setAlamatVendor(initialData.alamatVendor || '');
      setNamaBankVendor(initialData.namaBankVendor || '');
      setNoRekeningVendor(initialData.noRekeningVendor || '');
      setJenisBelanjaId(initialData.jenisBelanjaId);
      setKegiatanId(initialData.kegiatanId);
      setSumberDanaId(initialData.sumberDanaId);
      setUraianBelanja(initialData.uraianBelanja);
      setMetodePembayaran(initialData.metodePembayaran);
      setKeterangan(initialData.keterangan || '');
      setItems(initialData.items.length > 0 ? initialData.items : []);
      setSelectedTaxIds(initialData.pajakList.map((p) => p.taxSettingId));
      const customDppMap: Record<string, number> = {};
      const settlementMap: Record<string, Partial<TransactionTaxItem>> = {};
      initialData.pajakList.forEach((p) => {
        customDppMap[p.taxSettingId] = p.dasarPengenaanNilai;
        settlementMap[p.taxSettingId] = {
          id: p.id,
          statusSetor: p.statusSetor || 'BELUM_SETOR',
          metodeSetor: p.metodeSetor || 'AUTO',
          tanggalSetor: p.tanggalSetor,
          nomorBuktiSetor: p.nomorBuktiSetor,
          nomorBuktiTransaksiSetor: p.nomorBuktiTransaksiSetor,
          jenisBuktiPajak: p.jenisBuktiPajak,
          nomorBuktiPajak: p.nomorBuktiPajak,
          keteranganSetor: p.keteranganSetor,
        };
      });
      setCustomDpps(customDppMap);
      setTaxSettlementMeta(settlementMap);
      setChecklist(initialData.checklist);
      setCatatanKelengkapan(initialData.catatanKelengkapan || '');
      setAttachments(initialData.attachments || []);
    } else {
      // Create mode - auto numbers based on month & activity code
      const today = new Date().toISOString().split('T')[0];
      const defaultActId = activities[0]?.id || '';
      setTanggalTransaksi(today);
      setKegiatanId(defaultActId);
      setNomorTransaksi(generateDocNumber('TRX', numberingConfig));
      setNomorKwitansi(
        generateKwitansiNumber(numberingConfig, {
          tanggalTransaksi: today,
          kegiatanId: defaultActId,
          activities,
          transactions,
        })
      );
      setNomorBast(
        generateBastNumber(numberingConfig, {
          tanggalTransaksi: today,
          kegiatanId: defaultActId,
          activities,
          transactions,
        })
      );
      setIsKwitansiManual(false);
      setIsBastManual(false);
      setNomorBukti(`BKU-${String(numberingConfig.nextNumberTrx).padStart(2, '0')}/REV/${numberingConfig.tahun}`);
      setNomorFakturNota('');
      if (vendors.length > 0) {
        handleSelectVendor(vendors[0].id);
      }
      if (expenseTypes.length > 0) {
        setJenisBelanjaId(expenseTypes[0].id);
      }
      if (fundSources.length > 0) {
        setSumberDanaId(fundSources[0].id);
      }
      setUraianBelanja('');
      setMetodePembayaran('TRANSFER');
      setKeterangan('');
      setItems([
        {
          id: `item-${Date.now()}-1`,
          uraian: '',
          volume: 1,
          satuan: 'unit',
          hargaSatuan: 0,
          jumlah: 0,
        },
      ]);
      setSelectedTaxIds([]);
      setCustomDpps({});
      setTaxSettlementMeta({});
      setChecklist({
        notaFaktur: true,
        kwitansi: true,
        buktiPembayaran: true,
        buktiPajak: false,
        dokumenPendukung: false,
        dokumentasiBarang: false,
        dokumenLainnya: false,
      });
      setCatatanKelengkapan('');
      setAttachments([]);
    }
  }, [initialData, isOpen]);

  // Auto-update Kwitansi & BAST numbers when date (month) or activity changes in Create mode
  useEffect(() => {
    if (!isOpen || initialData || !tanggalTransaksi) return;
    if (!isKwitansiManual) {
      setNomorKwitansi(
        generateKwitansiNumber(numberingConfig, {
          tanggalTransaksi,
          kegiatanId,
          activities,
          transactions,
        })
      );
    }
    if (!isBastManual) {
      setNomorBast(
        generateBastNumber(numberingConfig, {
          tanggalTransaksi,
          kegiatanId,
          activities,
          transactions,
        })
      );
    }
  }, [
    isOpen,
    initialData,
    tanggalTransaksi,
    kegiatanId,
    numberingConfig,
    activities,
    transactions,
    isKwitansiManual,
    isBastManual,
  ]);

  const handleRegenerateKwitansi = () => {
    setIsKwitansiManual(false);
    setNomorKwitansi(
      generateKwitansiNumber(numberingConfig, {
        tanggalTransaksi,
        kegiatanId,
        activities,
        transactions,
        excludeTrxId: initialData?.id,
      })
    );
  };

  const handleRegenerateBast = () => {
    setIsBastManual(false);
    setNomorBast(
      generateBastNumber(numberingConfig, {
        tanggalTransaksi,
        kegiatanId,
        activities,
        transactions,
        excludeTrxId: initialData?.id,
      })
    );
  };

  // Handle vendor select
  const handleSelectVendor = (vId: string) => {
    setSelectedVendorId(vId);
    const v = vendors.find((vend) => vend.id === vId);
    if (v) {
      setNamaVendor(v.namaToko);
      setNpwpNikVendor(v.npwpNik || '');
      setAlamatVendor(v.alamat || '');
      setNamaBankVendor(v.namaBank || '');
      setNoRekeningVendor(v.noRekening || '');
    }
  };

  // Item helpers
  const handleItemChange = (index: number, field: keyof TransactionItem, value: any) => {
    const updated = [...items];
    const current = { ...updated[index], [field]: value };

    if (field === 'volume' || field === 'hargaSatuan') {
      const vol = field === 'volume' ? parseFloat(value) || 0 : current.volume;
      const price = field === 'hargaSatuan' ? parseFloat(value) || 0 : current.hargaSatuan;
      current.jumlah = Math.round(vol * price);
    }

    updated[index] = current;
    setItems(updated);
  };

  const handleAddItem = () => {
    setItems([
      ...items,
      {
        id: `item-${Date.now()}-${items.length + 1}`,
        uraian: '',
        volume: 1,
        satuan: 'unit',
        hargaSatuan: 0,
        jumlah: 0,
      },
    ]);
  };

  const handleDuplicateItem = (index: number) => {
    const itemToCopy = items[index];
    const newItem: TransactionItem = {
      ...itemToCopy,
      id: `item-${Date.now()}-${items.length + 1}`,
      uraian: `${itemToCopy.uraian} (Salinan)`,
    };
    const updated = [...items];
    updated.splice(index + 1, 0, newItem);
    setItems(updated);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) {
      showToast('Minimal harus ada 1 item belanja', 'error');
      return;
    }
    const updated = items.filter((_, i) => i !== index);
    setItems(updated);
  };

  // Calculations
  const totalBruto = items.reduce((sum, item) => sum + (item.jumlah || 0), 0);

  // Remaining Budget & Cash Reconciliation Calculations
  // Exclude current transaction if editing, so current transaction amount doesn't penalize itself
  const otherTransactions = useMemo(() => {
    if (!initialData?.id) return transactions;
    return transactions.filter((t) => t.id !== initialData.id);
  }, [transactions, initialData]);

  const kasSummary = useMemo(() => {
    return getKasReconciliationSummary(otherTransactions, kasMovements, taxPaymentSource);
  }, [otherTransactions, kasMovements, taxPaymentSource]);

  const sisaPaguBku = Math.max(0, kasSummary.saldoBku);
  const sisaKasTunai = Math.max(0, kasSummary.saldoTunai);
  const sisaSaldoBank = Math.max(0, kasSummary.saldoBank);

  // Calculate taxes & preserve or apply settlement metadata for automatic BKU tax rows
  const calculatedTaxResult = useMemo(() => {
    const raw = calculateTransactionTaxes(taxSettings, selectedTaxIds, totalBruto, customDpps);
    return {
      ...raw,
      taxItems: raw.taxItems.map((item) => {
        const meta = taxSettlementMeta[item.taxSettingId];
        if (!meta) return item;
        return {
          ...item,
          id: meta.id || item.id,
          statusSetor: meta.statusSetor || item.statusSetor,
          metodeSetor: meta.metodeSetor || item.metodeSetor || 'AUTO',
          tanggalSetor: meta.tanggalSetor || item.tanggalSetor,
          nomorBuktiSetor: meta.nomorBuktiSetor ?? item.nomorBuktiSetor,
          nomorBuktiTransaksiSetor: meta.nomorBuktiTransaksiSetor ?? item.nomorBuktiTransaksiSetor,
          jenisBuktiPajak: meta.jenisBuktiPajak ?? item.jenisBuktiPajak,
          nomorBuktiPajak: meta.nomorBuktiPajak ?? item.nomorBuktiPajak,
          keteranganSetor: meta.keteranganSetor ?? item.keteranganSetor,
        };
      }),
    };
  }, [taxSettings, selectedTaxIds, totalBruto, customDpps, taxSettlementMeta]);

  // Hitung kebutuhan kas riil per akun (Transfer Bank hanya memotong Netto; Potongan/Setor Pajak bisa dari Kas Tunai Bendahara)
  const taxOutflowSplit = useMemo(() => {
    let tunaiTaxOut = 0;
    let bankTaxOut = 0;
    let simulatedTunai = sisaKasTunai - (metodePembayaran === 'TUNAI' ? calculatedTaxResult.totalNetto : 0);

    calculatedTaxResult.taxItems.forEach((item) => {
      if (item.sifatPajak !== 'TIDAK_DIPOTONG' && item.statusSetor === 'SUDAH_SETOR' && item.nilaiPajak > 0) {
        const override = item.metodeSetor || 'AUTO';
        let target: 'TUNAI' | 'BANK';
        if (override === 'TUNAI') {
          target = 'TUNAI';
        } else if (override === 'BANK') {
          target = 'BANK';
        } else if (taxPaymentSource === 'TUNAI') {
          target = 'TUNAI';
        } else if (taxPaymentSource === 'BANK') {
          target = 'BANK';
        } else {
          target = simulatedTunai >= item.nilaiPajak ? 'TUNAI' : 'BANK';
        }

        if (target === 'TUNAI') {
          tunaiTaxOut += item.nilaiPajak;
          simulatedTunai -= item.nilaiPajak;
        } else {
          bankTaxOut += item.nilaiPajak;
        }
      }
    });

    return { tunaiTaxOut, bankTaxOut };
  }, [calculatedTaxResult.taxItems, calculatedTaxResult.totalNetto, metodePembayaran, sisaKasTunai, taxPaymentSource]);

  const requiredBankForTrx =
    (metodePembayaran === 'TRANSFER' ? calculatedTaxResult.totalNetto : 0) + taxOutflowSplit.bankTaxOut;
  const requiredTunaiForTrx =
    (metodePembayaran === 'TUNAI' ? calculatedTaxResult.totalNetto : 0) + taxOutflowSplit.tunaiTaxOut;

  const isExceedingPagu = totalBruto > sisaPaguBku;
  const defisitPagu = isExceedingPagu ? totalBruto - sisaPaguBku : 0;
  const sisaPaguSetelahTrx = sisaPaguBku - totalBruto;

  const isExceedingTunai = requiredTunaiForTrx > sisaKasTunai;
  const isExceedingBank = requiredBankForTrx > sisaSaldoBank;
  const defisitTunai = isExceedingTunai ? requiredTunaiForTrx - sisaKasTunai : 0;
  const defisitBank = isExceedingBank ? requiredBankForTrx - sisaSaldoBank : 0;
  const isExceedingMetode = isExceedingTunai || isExceedingBank;

  const budgetUsagePercent = sisaPaguBku > 0 ? Math.min(100, Math.round((totalBruto / sisaPaguBku) * 100)) : 100;

  const handleTaxSettlementChange = (
    taxSettingId: string,
    patch: Partial<TransactionTaxItem>
  ) => {
    setTaxSettlementMeta((prev) => {
      const current = prev[taxSettingId] || {};
      const next = { ...current, ...patch };
      if (next.statusSetor === 'SUDAH_SETOR' && !next.tanggalSetor) {
        next.tanggalSetor = tanggalTransaksi || new Date().toISOString().split('T')[0];
      }
      return { ...prev, [taxSettingId]: next };
    });
  };

  // Live Balance Projection (Material 65% : Upah Maks 35%)
  const balanceProjection = useMemo(() => {
    const selExpense = expenseTypes.find((e) => e.id === jenisBelanjaId);
    const selActivity = activities.find((a) => a.id === kegiatanId);
    const selFund = fundSources.find((f) => f.id === sumberDanaId);
    const draftTrx: Transaction = {
      id: initialData?.id || 'draft-trx',
      nomorTransaksi: nomorTransaksi || 'DRAFT',
      nomorBukti: nomorBukti || 'DRAFT',
      nomorKwitansi: nomorKwitansi || 'DRAFT',
      nomorBast: nomorBast || '',
      nomorFakturNota: nomorFakturNota || '',
      tanggalTransaksi: tanggalTransaksi || new Date().toISOString().split('T')[0],
      vendorId: selectedVendorId,
      namaVendor: namaVendor || 'Rekanan',
      npwpNikVendor,
      alamatVendor,
      jenisBelanjaId,
      namaJenisBelanja: selExpense?.nama || '',
      kegiatanId,
      namaKegiatan: selActivity?.nama || '',
      sumberDanaId,
      namaSumberDana: selFund?.nama || '',
      uraianBelanja,
      items,
      totalBruto,
      pajakList: [],
      totalPajak: calculatedTaxResult.totalPajak,
      totalNetto: calculatedTaxResult.totalNetto,
      metodePembayaran,
      checklist,
      statusDokumen: 'LENGKAP',
      attachments,
      createdAt: '',
      updatedAt: '',
      createdBy: 'Operator',
    };
    return evaluateDraftTransactionBalance(otherTransactions, draftTrx, kasMovements, budgetBalanceConfig);
  }, [
    otherTransactions,
    kasMovements,
    budgetBalanceConfig,
    expenseTypes,
    activities,
    fundSources,
    jenisBelanjaId,
    kegiatanId,
    sumberDanaId,
    initialData?.id,
    nomorTransaksi,
    nomorBukti,
    nomorKwitansi,
    nomorBast,
    nomorFakturNota,
    tanggalTransaksi,
    selectedVendorId,
    namaVendor,
    npwpNikVendor,
    alamatVendor,
    uraianBelanja,
    items,
    totalBruto,
    calculatedTaxResult.totalPajak,
    calculatedTaxResult.totalNetto,
    metodePembayaran,
    checklist,
    attachments,
  ]);

  const isBlockedByUpahCap = balanceProjection.shouldBlockSave;

  // Toggle tax
  const handleToggleTax = (taxId: string) => {
    if (selectedTaxIds.includes(taxId)) {
      setSelectedTaxIds(selectedTaxIds.filter((id) => id !== taxId));
    } else {
      setSelectedTaxIds([...selectedTaxIds, taxId]);
    }
  };

  // File upload handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, kategori: AttachmentFile['kategori']) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        const newAttachment: AttachmentFile = {
          id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          name: file.name,
          type: file.type,
          dataUrl,
          size: file.size,
          kategori,
          uploadedAt: new Date().toISOString(),
        };
        setAttachments((prev) => [...prev, newAttachment]);

        // Auto mark checklist
        if (kategori === 'NOTA') setChecklist((c) => ({ ...c, notaFaktur: true }));
        if (kategori === 'BUKTI_BAYAR') setChecklist((c) => ({ ...c, buktiPembayaran: true }));
        if (kategori === 'BUKTI_PAJAK') setChecklist((c) => ({ ...c, buktiPajak: true }));
        if (kategori === 'DOKUMENTASI') setChecklist((c) => ({ ...c, dokumentasiBarang: true }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  // Evaluate document status
  const evaluateDocumentStatus = (): DocumentStatus => {
    const isBasicComplete = checklist.notaFaktur && checklist.kwitansi && checklist.buktiPembayaran;
    const hasTax = calculatedTaxResult.totalPajak > 0;
    if (hasTax && !checklist.buktiPajak) {
      return 'BELUM_LENGKAP';
    }
    if (!isBasicComplete) {
      return 'BELUM_LENGKAP';
    }
    return 'LENGKAP';
  };

  // Pre-save validation
  const handleTriggerSave = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: string[] = [];

    if (!tanggalTransaksi.trim()) errors.push('Tanggal Transaksi wajib diisi');
    if (!nomorTransaksi.trim()) errors.push('Nomor Transaksi wajib diisi');
    if (!nomorBukti.trim()) errors.push('Nomor Bukti wajib diisi');
    if (!namaVendor.trim()) errors.push('Penyedia / Nama Toko wajib diisi');
    if (!uraianBelanja.trim()) errors.push('Uraian Belanja wajib diisi');
    if (totalBruto <= 0) errors.push('Total nilai belanja bruto harus lebih besar dari 0');

    // Validasi Pagu Anggaran Kas BKU: Nilai belanja tidak boleh melebihi sisa pagu kas yang tersedia di BKU
    if (isExceedingPagu) {
      errors.push(
        `Nilai transaksi belanja (${formatRupiah(totalBruto)}) tidak boleh melebihi sisa pagu anggaran yang tersedia di Buku Kas Umum (${formatRupiah(sisaPaguBku)}). Defisit anggaran kas sebesar ${formatRupiah(defisitPagu)}.`
      );
    }

    // Validasi Ketersediaan Kas per Akun (Kas Tunai Bendahara & Saldo Rekening Bank)
    if (isExceedingTunai) {
      errors.push(
        `Saldo kas tunai di brankas bendahara (${formatRupiah(sisaKasTunai)}) tidak mencukupi untuk total keluar tunai sebesar ${formatRupiah(requiredTunaiForTrx)}${taxOutflowSplit.tunaiTaxOut > 0 ? ` (termasuk setor pajak tunai ${formatRupiah(taxOutflowSplit.tunaiTaxOut)})` : ''}. Defisit kas fisik: ${formatRupiah(defisitTunai)}. Silakan catat mutasi Tarik Tunai dari bank terlebih dahulu atau ubah sumber setor pajak.`
      );
    }
    if (isExceedingBank) {
      errors.push(
        `Saldo rekening bank sekolah (${formatRupiah(sisaSaldoBank)}) tidak mencukupi untuk total keluar bank sebesar ${formatRupiah(requiredBankForTrx)}. Defisit saldo rekening bank: ${formatRupiah(defisitBank)}.`
      );
    }

    // Validasi Batas Maksimal Upah Tukang 35% dari Seluruh Anggaran
    if (balanceProjection.shouldBlockSave && balanceProjection.blockReason) {
      errors.push(balanceProjection.blockReason);
    }

    // Check duplicate nomor bukti
    const duplicateTrx = transactions.find(
      (t) => t.nomorBukti.trim().toLowerCase() === nomorBukti.trim().toLowerCase() && t.id !== initialData?.id
    );
    if (duplicateTrx) {
      errors.push(`Nomor Bukti "${nomorBukti}" sudah digunakan pada transaksi lain`);
    }

    // Check items valid
    items.forEach((item, idx) => {
      if (!item.uraian.trim()) {
        errors.push(`Item baris #${idx + 1}: Uraian belanja tidak boleh kosong`);
      }
      if (item.volume <= 0) {
        errors.push(`Item baris #${idx + 1}: Volume harus lebih dari 0`);
      }
      if (item.hargaSatuan <= 0) {
        errors.push(`Item baris #${idx + 1}: Harga satuan harus lebih dari 0`);
      }
    });

    if (errors.length > 0) {
      setValidationErrors(errors);
      showToast(errors[0], 'error');
      return;
    }

    setValidationErrors([]);
    setShowConfirmModal(true);
  };

  // Save confirmed
  const handleConfirmSave = () => {
    const selExpense = expenseTypes.find((e) => e.id === jenisBelanjaId);
    const selActivity = activities.find((a) => a.id === kegiatanId);
    const selFund = fundSources.find((f) => f.id === sumberDanaId);

    const docStatus = evaluateDocumentStatus();

    const payload = {
      nomorTransaksi,
      nomorBukti,
      nomorKwitansi,
      nomorBast,
      nomorFakturNota,
      tanggalTransaksi,
      vendorId: selectedVendorId,
      namaVendor,
      npwpNikVendor,
      alamatVendor,
      jenisBelanjaId,
      namaJenisBelanja: selExpense?.nama || 'Material bangunan',
      kegiatanId,
      namaKegiatan: selActivity?.nama || 'Rehabilitasi SDN 1 Medas',
      sumberDanaId,
      namaSumberDana: selFund?.nama || 'Revitalisasi SDN 1 Medas TA 2026',
      uraianBelanja,
      items,
      totalBruto,
      pajakList: calculatedTaxResult.taxItems,
      totalPajak: calculatedTaxResult.totalPajak,
      totalNetto: calculatedTaxResult.totalNetto,
      metodePembayaran,
      namaBankVendor,
      noRekeningVendor,
      keterangan,
      checklist,
      statusDokumen: docStatus,
      catatanKelengkapan:
        catatanKelengkapan ||
        (docStatus === 'LENGKAP'
          ? 'Berkas administrasi dan bukti pembayaran telah lengkap.'
          : 'Menunggu kelengkapan bukti pembayaran/pajak/dokumentasi.'),
      attachments,
      isDemo: false,
      createdBy: 'Operator',
    };

    if (initialData) {
      updateTransaction(initialData.id, payload);
    } else {
      addTransaction(payload);
    }

    setShowConfirmModal(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-400" />
              <span>{initialData ? 'Edit Transaksi Belanja' : 'Pencatatan Transaksi Belanja Baru'}</span>
            </h2>
            <p className="text-xs text-slate-300">
              Formulir terpadu belanja, multi-item, kalkulasi pajak, dan checklist kelengkapan SPJ
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body (Scrollable) */}
        <form onSubmit={handleTriggerSave} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Validation Errors Notice */}
          {validationErrors.length > 0 && (
            <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-800">
              <p className="font-bold flex items-center gap-1.5 mb-1 text-rose-900">
                <AlertCircle className="w-4 h-4 text-rose-600" />
                <span>Harap perbaiki data berikut sebelum menyimpan:</span>
              </p>
              <ul className="list-disc pl-5 space-y-0.5">
                {validationErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Section 1: Dokumen & Waktu */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                1. Identitas Dokumen & Waktu Transaksi
              </h3>
              <span className="text-[11px] text-emerald-700 font-medium">
                Nomor Kwitansi & BAST otomatis menyesuaikan bulan & kode kegiatan
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-700 font-semibold">
                    Nomor Kwitansi <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleRegenerateKwitansi}
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-100/70 hover:bg-emerald-200/70 px-1.5 py-0.5 rounded transition-colors"
                    title="Buat ulang nomor Kwitansi otomatis sesuai pola bulan & kegiatan"
                  >
                    <RefreshCw className="w-2.5 h-2.5" />
                    <span>Auto</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={nomorKwitansi}
                  onChange={(e) => {
                    setIsKwitansiManual(true);
                    setNomorKwitansi(e.target.value);
                  }}
                  placeholder="misal: KW/001/REV-SDN1MEDAS/VIII/2026"
                  className="w-full px-3 py-2 bg-emerald-50/50 border border-emerald-300 rounded-lg font-mono font-semibold text-emerald-950 focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-700 font-semibold">
                    Nomor BAST Resmi
                  </label>
                  <button
                    type="button"
                    onClick={handleRegenerateBast}
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 hover:text-blue-900 bg-blue-100/70 hover:bg-blue-200/70 px-1.5 py-0.5 rounded transition-colors"
                    title="Buat ulang nomor BAST otomatis sesuai pola bulan & kegiatan"
                  >
                    <RefreshCw className="w-2.5 h-2.5" />
                    <span>Auto</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={nomorBast}
                  onChange={(e) => {
                    setIsBastManual(true);
                    setNomorBast(e.target.value);
                  }}
                  placeholder="misal: 027/BAST/001/RKB-01/VIII/2026"
                  className="w-full px-3 py-2 bg-blue-50/50 border border-blue-300 rounded-lg font-mono font-semibold text-blue-950 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Nomor Bukti / BKU <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={nomorBukti}
                  onChange={(e) => setNomorBukti(e.target.value)}
                  placeholder="misal: BKU-01/REV/2026"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Tanggal Transaksi <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={tanggalTransaksi}
                  onChange={(e) => setTanggalTransaksi(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Nomor Transaksi <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={nomorTransaksi}
                  onChange={(e) => setNomorTransaksi(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Nomor Faktur / Nota Toko
                </label>
                <input
                  type="text"
                  value={nomorFakturNota}
                  onChange={(e) => setNomorFakturNota(e.target.value)}
                  placeholder="misal: INV-2026/041"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Penyedia / Rekanan */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                2. Data Rekanan / Toko / Penerima Pembayaran
              </h3>
              <span className="text-[11px] text-slate-500">Pilih dari Master atau ketik langsung</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Pilih dari Master Penyedia
                </label>
                <select
                  value={selectedVendorId}
                  onChange={(e) => handleSelectVendor(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="">-- Ketik Baru / Bebas --</option>
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.namaToko} ({v.namaPemilik})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Nama Toko / Penerima <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={namaVendor}
                  onChange={(e) => setNamaVendor(e.target.value)}
                  placeholder="Nama toko / kelompok kerja"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">NPWP / NIK Penyedia</label>
                <input
                  type="text"
                  value={npwpNikVendor}
                  onChange={(e) => setNpwpNikVendor(e.target.value)}
                  placeholder="Nomor pokok wajib pajak / NIK"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-700 font-semibold mb-1">Alamat Penyedia / Toko</label>
                <input
                  type="text"
                  value={alamatVendor}
                  onChange={(e) => setAlamatVendor(e.target.value)}
                  placeholder="Alamat domisili toko"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Rekening Bank Rekanan</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={namaBankVendor}
                    onChange={(e) => setNamaBankVendor(e.target.value)}
                    placeholder="Nama Bank"
                    className="px-2 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none text-xs"
                  />
                  <input
                    type="text"
                    value={noRekeningVendor}
                    onChange={(e) => setNoRekeningVendor(e.target.value)}
                    placeholder="No. Rekening"
                    className="px-2 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Klasifikasi & Uraian */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
              3. Klasifikasi Belanja & Uraian Pekerjaan
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs mb-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Jenis Belanja <span className="text-rose-500">*</span>
                </label>
                <select
                  value={jenisBelanjaId}
                  onChange={(e) => setJenisBelanjaId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  required
                >
                  {expenseTypes.map((et) => (
                    <option key={et.id} value={et.id}>
                      {et.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Kegiatan / Pekerjaan <span className="text-rose-500">*</span>
                </label>
                <select
                  value={kegiatanId}
                  onChange={(e) => setKegiatanId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  required
                >
                  {activities.map((act) => (
                    <option key={act.id} value={act.id}>
                      {act.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Sumber Dana <span className="text-rose-500">*</span>
                </label>
                <select
                  value={sumberDanaId}
                  onChange={(e) => setSumberDanaId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  required
                >
                  {fundSources.map((fs) => (
                    <option key={fs.id} value={fs.id}>
                      {fs.nama}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-slate-700 font-semibold mb-1">
                Uraian Belanja / Pembayaran <span className="text-rose-500">*</span>
              </label>
              <textarea
                value={uraianBelanja}
                onChange={(e) => setUraianBelanja(e.target.value)}
                rows={2}
                placeholder="misal: Pembelian material semen portland 50kg dan pasir pasang untuk perbaikan dinding RKB 1 & 2"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Section 4: Detail Multi-Item Belanja */}
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  4. Rincian Item Belanja (Multi-Item)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Masukkan seluruh item rincian belanja. Subtotal dihitung otomatis.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Item</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg mb-3">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200 font-semibold">
                  <tr>
                    <th className="py-2 px-2.5 w-10 text-center">No</th>
                    <th className="py-2 px-2.5 min-w-[200px]">Uraian Item / Barang / Upah</th>
                    <th className="py-2 px-2.5 w-24 text-right">Volume</th>
                    <th className="py-2 px-2.5 w-24">Satuan</th>
                    <th className="py-2 px-2.5 w-36 text-right">Harga Satuan (Rp)</th>
                    <th className="py-2 px-2.5 w-36 text-right">Jumlah (Rp)</th>
                    <th className="py-2 px-2 w-20 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item, index) => (
                    <tr key={item.id} className="hover:bg-slate-50/50">
                      <td className="py-2 px-2.5 text-center font-medium text-slate-500">
                        {index + 1}
                      </td>
                      <td className="py-2 px-2.5">
                        <input
                          type="text"
                          value={item.uraian}
                          onChange={(e) => handleItemChange(index, 'uraian', e.target.value)}
                          placeholder="misal: Semen Portland 50 kg"
                          className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                          required
                        />
                      </td>
                      <td className="py-2 px-2.5">
                        <input
                          type="number"
                          step="any"
                          min="0.01"
                          value={item.volume}
                          onChange={(e) => handleItemChange(index, 'volume', e.target.value)}
                          className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded text-right focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                          required
                        />
                      </td>
                      <td className="py-2 px-2.5">
                        <input
                          type="text"
                          value={item.satuan}
                          onChange={(e) => handleItemChange(index, 'satuan', e.target.value)}
                          placeholder="sak, m3, HOK"
                          className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                          required
                        />
                      </td>
                      <td className="py-2 px-2.5">
                        <input
                          type="number"
                          step="any"
                          min="0"
                          value={item.hargaSatuan}
                          onChange={(e) => handleItemChange(index, 'hargaSatuan', e.target.value)}
                          className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded text-right focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                          required
                        />
                      </td>
                      <td className="py-2 px-2.5 text-right font-mono font-bold text-slate-900">
                        {formatRupiah(item.jumlah, false)}
                      </td>
                      <td className="py-2 px-2 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDuplicateItem(index)}
                            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded"
                            title="Duplikasi baris"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(index)}
                            className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded"
                            title="Hapus baris"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Subtotal Bruto Display & Quick Pagu Status */}
            <div className={`p-3 rounded-lg border text-xs transition-colors ${
              isExceedingPagu
                ? 'bg-rose-50 border-rose-300'
                : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold ${
                    isExceedingPagu
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {isExceedingPagu ? (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>MELEBIHI PAGU ANGGARAN (Defisit {formatRupiah(defisitPagu)})</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Pagu Kas Tersedia: {formatRupiah(sisaPaguBku)}</span>
                      </>
                    )}
                  </span>
                  <span className="text-[11px] text-slate-500 hidden md:inline">
                    (Sisa setelah belanja: {formatRupiah(sisaPaguSetelahTrx)})
                  </span>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-auto">
                  <span className="font-semibold text-slate-700 uppercase tracking-wider">
                    Total Nilai Bruto ({items.length} item):
                  </span>
                  <span className={`font-bold text-base font-mono ${
                    isExceedingPagu ? 'text-rose-700' : 'text-slate-900'
                  }`}>
                    {formatRupiah(totalBruto)}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Kontrol Keseimbangan Material (65%) vs Upah Tukang (Maks. 35%) */}
            {balanceProjection.projectedReport.totalAnggaran > 0 && (
              <div
                className={`mt-2.5 p-3 rounded-lg border text-xs transition-colors ${
                  balanceProjection.shouldBlockSave
                    ? 'bg-rose-50 border-rose-300 text-rose-950'
                    : balanceProjection.increasesUpahOverCap || balanceProjection.warningMessage
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold">
                    <Scale
                      className={`w-4 h-4 shrink-0 ${
                        balanceProjection.shouldBlockSave
                          ? 'text-rose-600'
                          : balanceProjection.increasesUpahOverCap || balanceProjection.warningMessage
                          ? 'text-amber-600'
                          : 'text-emerald-700'
                      }`}
                    />
                    <span>
                      Kontrol Keseimbangan Anggaran (Material {balanceProjection.projectedReport.targetMaterialPct}% :
                      Upah Maks. {balanceProjection.projectedReport.maxUpahPct}%)
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
                    <span>
                      Material:{' '}
                      <strong className="text-emerald-800">
                        {balanceProjection.projectedReport.materialTerhadapAnggaranPct}%
                      </strong>{' '}
                      ({formatRupiah(balanceProjection.projectedReport.realisasiMaterialBruto, false)})
                    </span>
                    <span>
                      Upah Tukang:{' '}
                      <strong
                        className={
                          balanceProjection.exceedsUpahCap ? 'text-rose-700' : 'text-amber-800'
                        }
                      >
                        {balanceProjection.projectedReport.upahTerhadapAnggaranPct}%
                      </strong>{' '}
                      / {balanceProjection.projectedReport.maxUpahPct}% (Maks.{' '}
                      {formatRupiah(balanceProjection.projectedReport.batasMaksUpahRp, false)})
                    </span>
                  </div>
                </div>

                {balanceProjection.shouldBlockSave ? (
                  <p className="mt-1.5 text-[11px] font-semibold text-rose-800">
                    {balanceProjection.blockReason}
                  </p>
                ) : balanceProjection.warningMessage ? (
                  <p className="mt-1.5 text-[11px] font-semibold text-amber-900">
                    {balanceProjection.warningMessage}
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-slate-600">
                    Sisa plafon upah tukang setelah transaksi ini:{' '}
                    <strong className="font-mono text-emerald-800">
                      {formatRupiah(Math.max(0, balanceProjection.remainingUpahAllowanceAfterDraftRp))}
                    </strong>{' '}
                    (dari total anggaran {formatRupiah(balanceProjection.projectedReport.totalAnggaran)}).
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Section 5: Konfigurasi Pajak (Fleksibel & Multi-Pajak) */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  5. Pengaturan Pajak Belanja
                </h3>
                <p className="text-[11px] text-slate-500">
                  Pilih jenis pajak yang berlaku untuk transaksi ini (bisa lebih dari satu).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    const pphP = taxSettings.find((t) => t.id === 'tax-pph-perencana' || t.kodePajak === 'PPh Perencana');
                    if (pphP) {
                      handleToggleTax(pphP.id);
                      if (!selectedTaxIds.includes(pphP.id)) {
                        showToast('PPh Perencana 3% (Jasa Perencanaan) diterapkan');
                      }
                    }
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 border ${
                    taxSettings.some((t) => (t.id === 'tax-pph-perencana' || t.kodePajak === 'PPh Perencana') && selectedTaxIds.includes(t.id))
                      ? 'bg-blue-700 text-white border-blue-800 shadow-2xs'
                      : 'bg-blue-50 text-blue-900 border-blue-200 hover:bg-blue-100'
                  }`}
                  title="Terapkan PPh Perencana 3% (Jasa Konsultansi Perencanaan Konstruksi)"
                >
                  <Sparkles className="w-3 h-3 text-blue-500" />
                  <span>+ PPh Perencana 3%</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const pphW = taxSettings.find((t) => t.id === 'tax-pph-pengawas' || t.kodePajak === 'PPh Pengawas');
                    if (pphW) {
                      handleToggleTax(pphW.id);
                      if (!selectedTaxIds.includes(pphW.id)) {
                        showToast('PPh Pengawas 4% (Jasa Pengawasan) diterapkan');
                      }
                    }
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 border ${
                    taxSettings.some((t) => (t.id === 'tax-pph-pengawas' || t.kodePajak === 'PPh Pengawas') && selectedTaxIds.includes(t.id))
                      ? 'bg-indigo-700 text-white border-indigo-800 shadow-2xs'
                      : 'bg-indigo-50 text-indigo-900 border-indigo-200 hover:bg-indigo-100'
                  }`}
                  title="Terapkan PPh Pengawas 4% (Jasa Konsultansi Pengawasan Teknis Lapangan)"
                >
                  <Sparkles className="w-3 h-3 text-indigo-500" />
                  <span>+ PPh Pengawas 4%</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowMblbAssistant(!showMblbAssistant)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    showMblbAssistant
                      ? 'bg-emerald-800 text-white shadow-2xs'
                      : 'bg-emerald-100 text-emerald-950 border border-emerald-300 hover:bg-emerald-200'
                  }`}
                >
                  <Calculator className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Kalkulator MBLB</span>
                </button>
              </div>
            </div>

            {/* Disclaimer note */}
            <TaxDisclaimerNotice compact />

            {/* Inline MBLB Retribusi Assistant Box */}
            {showMblbAssistant && (() => {
              const res = calculateMblbRetribusi(mblbSelectedMaterialId, mblbVolumeInput, true);
              const retribusiSetting = taxSettings.find((t) => t.kodePajak === 'RETRIBUSI-MBLB' || t.id === 'tax-retribusi-mblb');

              const handleApplyRetribusi = () => {
                if (!retribusiSetting) return;
                // Add to selected taxes if not selected
                if (!selectedTaxIds.includes(retribusiSetting.id)) {
                  setSelectedTaxIds((prev) => [...prev, retribusiSetting.id]);
                }
                // Set custom DPP = res.dppNilai
                setCustomDpps((prev) => ({
                  ...prev,
                  [retribusiSetting.id]: res.dppNilai,
                }));
                showToast(`Pajak Retribusi MBLB diterapkan: DPP ${formatRupiah(res.dppNilai)} · Pajak 20% = ${formatRupiah(res.nilaiPajakRetribusi)}`);
              };

              return (
                <div className="p-4 bg-emerald-50/80 rounded-xl border border-emerald-300 text-xs space-y-3 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
                    <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-emerald-700" />
                      <span>Kalkulator Cepat Retribusi MBLB (SK Gubernur NTB No. 500.10.25.7-631 Th 2024)</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 text-emerald-900">
                      SDN 1 Medas · Kab. Lombok Tengah
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                        Jenis Material MBLB:
                      </label>
                      <select
                        value={mblbSelectedMaterialId}
                        onChange={(e) => setMblbSelectedMaterialId(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      >
                        <optgroup label="Material Umum Gedung Sekolah">
                          {MBLB_SCHOOL_MATERIALS.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.nama} ({m.satuan}) - Standar Rp {(m.hargaStandarSetelah ?? m.hargaStandarSebelum ?? 0).toLocaleString('id-ID')}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Semua Material Lainnya">
                          {MBLB_MATERIALS.filter((m) => !m.isCommonForSchool).map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.nama} ({m.satuan})
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                        Volume Material ({res.material?.satuan || 'm³'}):
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min={0.1}
                          step={0.5}
                          value={mblbVolumeInput}
                          onChange={(e) => setMblbVolumeInput(Math.max(0, parseFloat(e.target.value) || 0))}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold"
                        />
                        <span className="absolute right-2.5 top-1.5 text-xs text-slate-400 font-semibold">
                          {res.material?.satuan || 'm³'}
                        </span>
                      </div>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-1 flex flex-col justify-end">
                      <button
                        type="button"
                        onClick={handleApplyRetribusi}
                        className="w-full py-1.5 px-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-xs shadow-2xs transition-colors flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Terapkan Pajak Ini</span>
                      </button>
                    </div>
                  </div>

                  {/* Calculated Quick Result Line */}
                  <div className="p-2.5 bg-white rounded-lg border border-emerald-200 text-[11px] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="text-slate-700 font-medium">
                      Patokan NTB: <span className="font-bold text-slate-900">{formatRupiah(res.hargaStandarSatuan)}/{res.material?.satuan}</span> · DPP: <span className="font-bold text-slate-900">{formatRupiah(res.dppNilai)}</span>
                    </div>
                    <div className="text-emerald-950 font-bold">
                      Pajak Retribusi (20%): <span className="font-mono text-emerald-800 text-xs">{formatRupiah(res.nilaiPajakRetribusi)}</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Tax checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {taxSettings
                .filter((t) => t.statusAktif)
                .map((tax) => {
                  const isChecked = selectedTaxIds.includes(tax.id);
                  return (
                    <label
                      key={tax.id}
                      className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs cursor-pointer transition-all ${
                        isChecked
                          ? 'bg-emerald-50/70 border-emerald-300 shadow-xs'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleTax(tax.id)}
                        className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{tax.namaPajak}</span>
                          <span className="font-mono text-emerald-700 font-semibold">
                            {tax.tarifPersen}%
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Dasar: {tax.dasarPengenaan} · Sifat: {tax.sifatPajak}
                        </div>
                      </div>
                    </label>
                  );
                })}
            </div>

            {/* Breakdown of calculated taxes + status setor otomatis BKU */}
            {calculatedTaxResult.taxItems.length > 0 && (
              <div className="mt-3 bg-white p-3.5 rounded-lg border border-slate-200 text-xs space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-slate-700">
                    Rincian Perhitungan Pajak &amp; Pencatatan Otomatis BKU:
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded font-semibold">
                      Sumber Kas Pajak Aktif:{' '}
                      {taxPaymentSource === 'BANK'
                        ? 'Kas Bank'
                        : `Kas Tunai Bendahara (Tersedia: ${formatRupiah(sisaKasTunai)})`}
                    </span>
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-semibold">
                      Penerimaan Pajak otomatis masuk BKU &amp; Buku Bank
                    </span>
                  </div>
                </div>
                <div className="divide-y divide-slate-100">
                  {calculatedTaxResult.taxItems.map((item) => {
                    const isNonExempt = item.sifatPajak !== 'TIDAK_DIPOTONG' && item.nilaiPajak > 0;
                    const isSettled = item.statusSetor === 'SUDAH_SETOR';
                    return (
                      <div key={item.id} className="py-2.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="font-semibold text-slate-800">{item.namaPajak}</span>
                            <div className="text-[11px] text-slate-500">
                              DPP: {formatRupiah(item.dasarPengenaanNilai)} × {item.tarifPersen}%
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-bold font-mono text-amber-700">
                              {formatRupiah(item.nilaiPajak)}
                            </span>
                            <div className="text-[10px] text-slate-400">
                              {item.sifatPajak === 'PUNGUTAN'
                                ? 'Pungutan Pajak'
                                : item.sifatPajak === 'TIDAK_DIPOTONG'
                                  ? 'Tidak Dipotong'
                                  : 'Potongan Rekanan'}
                            </div>
                          </div>
                        </div>

                        {isNonExempt && (
                          <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-[11px]">
                            <label className="sm:col-span-4 flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isSettled}
                                onChange={(e) =>
                                  handleTaxSettlementChange(item.taxSettingId, {
                                    statusSetor: e.target.checked ? 'SUDAH_SETOR' : 'BELUM_SETOR',
                                  })
                                }
                                className="rounded text-emerald-600 focus:ring-emerald-500"
                              />
                              <span>Sudah Disetor ke Kas Negara/Daerah</span>
                            </label>

                            {isSettled ? (
                              <>
                                <div className="sm:col-span-2">
                                  <input
                                    type="date"
                                    value={item.tanggalSetor || tanggalTransaksi || ''}
                                    onChange={(e) =>
                                      handleTaxSettlementChange(item.taxSettingId, {
                                        tanggalSetor: e.target.value,
                                      })
                                    }
                                    className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-[11px] font-mono"
                                    title="Tanggal Setor Pajak"
                                  />
                                </div>
                                <div className="sm:col-span-3">
                                  <select
                                    value={item.metodeSetor || 'AUTO'}
                                    onChange={(e) =>
                                      handleTaxSettlementChange(item.taxSettingId, {
                                        metodeSetor: e.target.value as 'AUTO' | 'TUNAI' | 'BANK',
                                      })
                                    }
                                    className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-[11px] font-semibold"
                                    title={`Sumber Kas Setor (Kas Tunai tersedia: ${formatRupiah(sisaKasTunai)})`}
                                  >
                                    <option value="AUTO">
                                      {taxPaymentSource === 'BANK' ? 'Sistem (Bank)' : 'Kas Tunai Tersedia'}
                                    </option>
                                    <option value="TUNAI">Kas Tunai Bendahara</option>
                                    <option value="BANK">Kas Bank (Transfer)</option>
                                  </select>
                                </div>
                                <div className="sm:col-span-3">
                                  <input
                                    type="text"
                                    value={item.nomorBuktiSetor || ''}
                                    onChange={(e) =>
                                      handleTaxSettlementChange(item.taxSettingId, {
                                        nomorBuktiSetor: e.target.value,
                                      })
                                    }
                                    placeholder="No. NTPN / NTPD / BPN"
                                    className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-[11px] font-mono"
                                  />
                                </div>
                              </>
                            ) : (
                              <div className="sm:col-span-8 text-[10px] text-slate-500 italic">
                                Tercatat sebagai Penerimaan Pajak di BKU (setoran nanti menggunakan {taxPaymentSource === 'BANK' ? 'Kas Bank' : `Kas Tunai Bendahara tersedia: ${formatRupiah(sisaKasTunai)}`}).
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Section 6: Ringkasan Nilai Finansial (Bruto, Pajak, Netto) */}
          <div className="bg-emerald-900 text-white p-5 rounded-xl shadow-md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-3">
              Ringkasan Nilai Finansial Transaksi
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-emerald-800/60 p-3 rounded-lg border border-emerald-700/50">
                <span className="text-[11px] text-emerald-200 font-medium block mb-1">Total Bruto</span>
                <span className="text-xl font-bold font-mono">{formatRupiah(totalBruto)}</span>
              </div>

              <div className="bg-emerald-800/60 p-3 rounded-lg border border-emerald-700/50">
                <span className="text-[11px] text-amber-300 font-medium block mb-1">
                  Total Potongan Pajak
                </span>
                <span className="text-xl font-bold font-mono text-amber-300">
                  {formatRupiah(calculatedTaxResult.totalPajak)}
                </span>
              </div>

              <div className="bg-emerald-800/90 p-3 rounded-lg border border-emerald-600">
                <span className="text-[11px] text-white font-medium block mb-1">
                  Nilai Bersih Dibayarkan (Netto)
                </span>
                <span className="text-2xl font-bold font-mono text-emerald-100">
                  {formatRupiah(calculatedTaxResult.totalNetto)}
                </span>
              </div>
            </div>
          </div>

          {/* Section Validasi Pagu Kas Buku Kas Umum (BKU) */}
          <div className={`p-4 rounded-xl border transition-all ${
            isExceedingPagu
              ? 'bg-rose-50/90 border-rose-400 shadow-sm'
              : isExceedingMetode
              ? 'bg-amber-50/90 border-amber-300 shadow-sm'
              : 'bg-slate-50/80 border-slate-200'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-lg ${
                  isExceedingPagu
                    ? 'bg-rose-600 text-white'
                    : isExceedingMetode
                    ? 'bg-amber-500 text-white'
                    : 'bg-emerald-700 text-white'
                }`}>
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Validasi Ketersediaan Kas & Sisa Pagu Anggaran (BKU)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Sistem memastikan transaksi tidak melampaui sisa kas yang tersedia di Buku Kas Umum
                  </p>
                </div>
              </div>

              <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 self-start sm:self-auto ${
                isExceedingPagu
                  ? 'bg-rose-600 text-white animate-pulse'
                  : isExceedingMetode
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
              }`}>
                {isExceedingPagu ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>DEFISIT PAGU ANGGARAN</span>
                  </>
                ) : isExceedingMetode ? (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
                    <span>
                      {isExceedingTunai && isExceedingBank
                        ? 'SALDO TUNAI & BANK KURANG'
                        : isExceedingTunai
                        ? 'SALDO KAS TUNAI KURANG'
                        : 'SALDO BANK KURANG'}
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>ANGGARAN KAS MENCUKUPI</span>
                  </>
                )}
              </span>
            </div>

            {/* 4 Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs mb-3">
              {/* Card 1: Sisa Pagu BKU */}
              <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                <div className="flex items-center justify-between text-slate-500 text-[11px] mb-1">
                  <span>Sisa Pagu Kas BKU</span>
                  <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 font-medium">Buku Kas</span>
                </div>
                <div className="font-bold font-mono text-sm text-slate-900">
                  {formatRupiah(sisaPaguBku)}
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  Kas Masuk: {formatRupiah(kasSummary.totalPenerimaan)}
                </div>
              </div>

              {/* Card 2: Saldo Kas Tunai */}
              <div className={`p-3 rounded-lg border shadow-2xs transition-colors ${
                isExceedingTunai
                  ? 'bg-rose-50 border-rose-300'
                  : metodePembayaran === 'TUNAI' || taxOutflowSplit.tunaiTaxOut > 0
                  ? 'bg-emerald-50/60 border-emerald-300'
                  : 'bg-white border-slate-200'
              }`}>
                <div className="flex items-center justify-between text-slate-500 text-[11px] mb-1">
                  <span className="flex items-center gap-1">
                    <Wallet className="w-3 h-3 text-slate-400" />
                    <span>Kas Tunai Brankas</span>
                  </span>
                  {metodePembayaran === 'TUNAI' ? (
                    <span className="text-[9px] bg-emerald-600 text-white font-bold px-1.5 py-0.5 rounded">Metode Aktif</span>
                  ) : taxOutflowSplit.tunaiTaxOut > 0 ? (
                    <span className="text-[9px] bg-amber-600 text-white font-bold px-1.5 py-0.5 rounded">Setor Pajak</span>
                  ) : null}
                </div>
                <div className={`font-bold font-mono text-sm ${
                  isExceedingTunai ? 'text-rose-700' : 'text-slate-900'
                }`}>
                  {formatRupiah(sisaKasTunai)}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">
                  {requiredTunaiForTrx > 0
                    ? `Dibutuhkan: ${formatRupiah(requiredTunaiForTrx)}`
                    : 'Fisik di brankas bendahara'}
                </div>
              </div>

              {/* Card 3: Saldo Bank */}
              <div className={`p-3 rounded-lg border shadow-2xs transition-colors ${
                isExceedingBank
                  ? 'bg-rose-50 border-rose-300'
                  : metodePembayaran === 'TRANSFER' || taxOutflowSplit.bankTaxOut > 0
                  ? 'bg-emerald-50/60 border-emerald-300'
                  : 'bg-white border-slate-200'
              }`}>
                <div className="flex items-center justify-between text-slate-500 text-[11px] mb-1">
                  <span className="flex items-center gap-1">
                    <Landmark className="w-3 h-3 text-slate-400" />
                    <span>Saldo Rekening Bank</span>
                  </span>
                  {metodePembayaran === 'TRANSFER' && (
                    <span className="text-[9px] bg-blue-600 text-white font-bold px-1.5 py-0.5 rounded">Metode Aktif</span>
                  )}
                </div>
                <div className={`font-bold font-mono text-sm ${
                  isExceedingBank ? 'text-rose-700' : 'text-slate-900'
                }`}>
                  {formatRupiah(sisaSaldoBank)}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">
                  {requiredBankForTrx > 0
                    ? `Dibutuhkan (Netto${taxOutflowSplit.bankTaxOut > 0 ? ' + Pajak' : ''}): ${formatRupiah(requiredBankForTrx)}`
                    : 'Rekening BRI Sekolah'}
                </div>
              </div>

              {/* Card 4: Sisa Kas Pasca Transaksi */}
              <div className={`p-3 rounded-lg border shadow-2xs ${
                isExceedingPagu
                  ? 'bg-rose-100 border-rose-300'
                  : 'bg-emerald-100/60 border-emerald-300'
              }`}>
                <div className="flex items-center justify-between text-slate-600 text-[11px] mb-1">
                  <span>Proyeksi Sisa Pagu BKU</span>
                  <span className="text-[10px] font-semibold text-slate-500">Pasca-Trx</span>
                </div>
                <div className={`font-bold font-mono text-sm ${
                  isExceedingPagu ? 'text-rose-700' : 'text-emerald-800'
                }`}>
                  {formatRupiah(sisaPaguSetelahTrx)}
                </div>
                <div className="text-[10px] font-medium mt-1">
                  {isExceedingPagu ? (
                    <span className="text-rose-600 font-bold">Defisit: {formatRupiah(defisitPagu)}</span>
                  ) : (
                    <span className="text-emerald-700">Saldo kas aman</span>
                  )}
                </div>
              </div>
            </div>

            {/* Visual Budget Usage Bar */}
            <div className="bg-white p-3 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between text-[11px] font-semibold mb-1.5 text-slate-700">
                <span>Penggunaan Pagu Kas oleh Transaksi Ini:</span>
                <span className={`font-mono font-bold ${isExceedingPagu ? 'text-rose-600' : 'text-slate-900'}`}>
                  {formatRupiah(totalBruto)} dari {formatRupiah(sisaPaguBku)} ({budgetUsagePercent}%)
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    isExceedingPagu
                      ? 'bg-rose-600'
                      : budgetUsagePercent > 80
                      ? 'bg-amber-500'
                      : 'bg-emerald-600'
                  }`}
                  style={{ width: `${Math.min(100, budgetUsagePercent)}%` }}
                />
              </div>

              {/* Deficit / Warning text banner */}
              {isExceedingPagu && (
                <div className="mt-2.5 p-2.5 bg-rose-100 rounded-lg border border-rose-300 flex items-start gap-2 text-rose-900 text-xs">
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">
                      Transaksi Ditolak: Nilai Belanja Melampaui Sisa Pagu Anggaran Kas!
                    </span>
                    <span>
                      Nilai transaksi ({formatRupiah(totalBruto)}) melebihi sisa pagu kas yang tersedia di Buku Kas Umum ({formatRupiah(sisaPaguBku)}). 
                      Terdapat defisit anggaran sebesar <strong>{formatRupiah(defisitPagu)}</strong>. Kurangi volume atau harga item belanja, atau lakukan pencatatan penerimaan kas baru.
                    </span>
                  </div>
                </div>
              )}

              {!isExceedingPagu && isExceedingMetode && (
                <div className="mt-2.5 p-2.5 bg-amber-100 rounded-lg border border-amber-300 flex items-start gap-2 text-amber-950 text-xs">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">
                      Peringatan Ketersediaan Saldo {isExceedingTunai ? 'Kas Tunai Bendahara' : 'Rekening Bank'}!
                    </span>
                    <span>
                      {isExceedingTunai
                        ? `Saldo fisik kas tunai di brankas bendahara (${formatRupiah(sisaKasTunai)}) tidak mencukupi untuk kebutuhan kas tunai transaksi ini (${formatRupiah(requiredTunaiForTrx)}). Defisit fisik tunai: ${formatRupiah(defisitTunai)}. Silakan catat mutasi Tarik Tunai dari bank atau sesuaikan sumber setor pajak.`
                        : `Saldo rekening bank (${formatRupiah(sisaSaldoBank)}) tidak mencukupi untuk transfer bank sebesar ${formatRupiah(requiredBankForTrx)}. Defisit saldo bank: ${formatRupiah(defisitBank)}.`}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section 7: Metode Pembayaran & Catatan */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
              6. Pembayaran & Catatan Tambahan
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Metode Pembayaran</label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="metode"
                      value="TRANSFER"
                      checked={metodePembayaran === 'TRANSFER'}
                      onChange={() => setMetodePembayaran('TRANSFER')}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Transfer Bank / CMS</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                      calculatedTaxResult.totalNetto > sisaSaldoBank
                        ? 'bg-rose-100 text-rose-800 border border-rose-200'
                        : 'bg-blue-50 text-blue-800 border border-blue-200'
                    }`}>
                      Saldo: {formatRupiah(sisaSaldoBank)}
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="metode"
                      value="TUNAI"
                      checked={metodePembayaran === 'TUNAI'}
                      onChange={() => setMetodePembayaran('TUNAI')}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Tunai / Kas Fisik</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                      calculatedTaxResult.totalNetto > sisaKasTunai
                        ? 'bg-rose-100 text-rose-800 border border-rose-200'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}>
                      Saldo: {formatRupiah(sisaKasTunai)}
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Catatan / Keterangan Transaksi</label>
                <input
                  type="text"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  placeholder="Keterangan pengiriman, garansi, atau catatan lapangan"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 8: Checklist Kelengkapan Dokumen */}
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  7. Status & Checklist Kelengkapan Dokumen Fisik (SPJ)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Beri tanda centang jika dokumen fisik telah diterima dan diverifikasi oleh bendahara
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded text-xs font-bold ${
                  evaluateDocumentStatus() === 'LENGKAP'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                Status: {evaluateDocumentStatus()}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-xs">
              <label className="flex items-center gap-2 p-2 bg-slate-50 rounded border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.notaFaktur}
                  onChange={(e) => setChecklist({ ...checklist, notaFaktur: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>Nota / Faktur Toko</span>
              </label>

              <label className="flex items-center gap-2 p-2 bg-slate-50 rounded border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.kwitansi}
                  onChange={(e) => setChecklist({ ...checklist, kwitansi: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>Kwitansi Bermaterai/TTD</span>
              </label>

              <label className="flex items-center gap-2 p-2 bg-slate-50 rounded border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.buktiPembayaran}
                  onChange={(e) => setChecklist({ ...checklist, buktiPembayaran: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>Bukti Transfer / Struk</span>
              </label>

              <label className="flex items-center gap-2 p-2 bg-slate-50 rounded border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.buktiPajak}
                  onChange={(e) => setChecklist({ ...checklist, buktiPajak: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>Bukti Setor Pajak (BPN/NTPN)</span>
              </label>

              <label className="flex items-center gap-2 p-2 bg-slate-50 rounded border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.dokumenPendukung}
                  onChange={(e) => setChecklist({ ...checklist, dokumenPendukung: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>Berita Acara / Perjanjian</span>
              </label>

              <label className="flex items-center gap-2 p-2 bg-slate-50 rounded border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.dokumentasiBarang}
                  onChange={(e) => setChecklist({ ...checklist, dokumentasiBarang: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                <span>Foto Fisik Barang / Lapangan</span>
              </label>
            </div>

            <div className="mt-3 text-xs">
              <label className="block text-slate-700 font-semibold mb-1">Catatan Kelengkapan Berkas</label>
              <input
                type="text"
                value={catatanKelengkapan}
                onChange={(e) => setCatatanKelengkapan(e.target.value)}
                placeholder="misal: Menunggu tanda tangan kepala toko / NTPN masih proses"
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Section 9: Unggah Berkas & Lampiran (Nota, Foto Barang, Bukti Bayar) */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              8. Unggah Berkas Dokumentasi & Nota (Opsional)
            </h3>
            <p className="text-[11px] text-slate-500 mb-3">
              Foto/scan nota belanja, bukti transfer bank, atau foto penerimaan material di sekolah
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              <label className="flex flex-col items-center justify-center p-3 bg-white border border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-emerald-500 transition-colors text-center text-xs">
                <Upload className="w-5 h-5 text-emerald-600 mb-1" />
                <span className="font-semibold text-slate-800">Upload Nota/Faktur</span>
                <span className="text-[10px] text-slate-400 mt-0.5">JPG, PNG, PDF</span>
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileUpload(e, 'NOTA')}
                  className="hidden"
                />
              </label>

              <label className="flex flex-col items-center justify-center p-3 bg-white border border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-emerald-500 transition-colors text-center text-xs">
                <Upload className="w-5 h-5 text-blue-600 mb-1" />
                <span className="font-semibold text-slate-800">Upload Bukti Bayar</span>
                <span className="text-[10px] text-slate-400 mt-0.5">Struk transfer</span>
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileUpload(e, 'BUKTI_BAYAR')}
                  className="hidden"
                />
              </label>

              <label className="flex flex-col items-center justify-center p-3 bg-white border border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-emerald-500 transition-colors text-center text-xs">
                <Upload className="w-5 h-5 text-purple-600 mb-1" />
                <span className="font-semibold text-slate-800">Upload Bukti Pajak</span>
                <span className="text-[10px] text-slate-400 mt-0.5">NTPN / BPN</span>
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileUpload(e, 'BUKTI_PAJAK')}
                  className="hidden"
                />
              </label>

              <label className="flex flex-col items-center justify-center p-3 bg-white border border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-emerald-500 transition-colors text-center text-xs">
                <ImageIcon className="w-5 h-5 text-amber-600 mb-1" />
                <span className="font-semibold text-slate-800">Upload Foto Barang</span>
                <span className="text-[10px] text-slate-400 mt-0.5">Fisik di lokasi</span>
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileUpload(e, 'DOKUMENTASI')}
                  className="hidden"
                />
              </label>
            </div>

            {/* Attachment preview list */}
            {attachments.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="relative group bg-white border border-slate-200 p-2 rounded-lg flex items-center gap-2"
                  >
                    {att.type.startsWith('image/') ? (
                      <img
                        src={att.dataUrl}
                        alt={att.name}
                        className="w-10 h-10 object-cover rounded shrink-0 border"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-slate-100 flex items-center justify-center rounded text-[10px] font-bold text-slate-600 uppercase">
                        DOC
                      </div>
                    )}
                    <div className="flex-1 min-w-0 text-[11px]">
                      <p className="font-semibold truncate text-slate-800">{att.name}</p>
                      <p className="text-[10px] text-slate-400">{att.kategori}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(att.id)}
                      className="text-rose-500 hover:text-rose-700 p-1"
                      title="Hapus berkas"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200">
            <div className="text-xs">
              {isExceedingPagu ? (
                <span className="text-rose-600 font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Nilai transaksi belanja melampaui sisa pagu kas BKU (Defisit: {formatRupiah(defisitPagu)})</span>
                </span>
              ) : isExceedingMetode ? (
                <span className="text-amber-700 font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    Saldo {isExceedingTunai && isExceedingBank ? 'kas tunai & bank' : isExceedingTunai ? 'kas tunai' : 'bank'} tidak mencukupi (Defisit: {formatRupiah(defisitTunai + defisitBank)})
                  </span>
                </span>
              ) : isBlockedByUpahCap ? (
                <span className="text-rose-600 font-semibold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>
                    Upah tukang melebihi batas maksimal {balanceProjection.projectedReport.maxUpahPct}% anggaran (Kelebihan: {formatRupiah(balanceProjection.excessUpahRp)})
                  </span>
                </span>
              ) : (
                <span className="text-emerald-700 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Pagu kas mencukupi (Sisa setelah simpan: {formatRupiah(sisaPaguSetelahTrx)})</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Batalkan
              </button>
              <button
                type="submit"
                disabled={isExceedingPagu || isExceedingMetode || isBlockedByUpahCap}
                className={`px-5 py-2 text-xs font-semibold rounded-lg shadow-sm transition-all focus:ring-2 flex items-center gap-1.5 ${
                  isExceedingPagu || isExceedingMetode || isBlockedByUpahCap
                    ? 'bg-rose-600 text-white cursor-not-allowed opacity-90 hover:bg-rose-700 focus:ring-rose-500'
                    : 'bg-emerald-700 hover:bg-emerald-800 text-white focus:ring-emerald-500'
                }`}
                title={
                  isExceedingPagu
                    ? `Transaksi diblokir: Nilai belanja melebihi sisa pagu kas BKU (${formatRupiah(sisaPaguBku)})`
                    : isExceedingMetode
                    ? `Transaksi diblokir: Saldo ${metodePembayaran === 'TUNAI' ? 'kas tunai' : 'bank'} tidak mencukupi`
                    : isBlockedByUpahCap
                    ? balanceProjection.blockReason
                    : 'Verifikasi & Simpan Transaksi'
                }
              >
                {isExceedingPagu ? (
                  <>
                    <ShieldAlert className="w-4 h-4" />
                    <span>Melebihi Pagu Kas (Defisit {formatRupiah(defisitPagu)})</span>
                  </>
                ) : isExceedingMetode ? (
                  <>
                    <AlertTriangle className="w-4 h-4" />
                    <span>Saldo {metodePembayaran === 'TUNAI' ? 'Kas Tunai' : 'Bank'} Kurang</span>
                  </>
                ) : isBlockedByUpahCap ? (
                  <>
                    <ShieldAlert className="w-4 h-4" />
                    <span>Melebihi Batas Upah {balanceProjection.projectedReport.maxUpahPct}%</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verifikasi & Simpan Transaksi</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Modal Konfirmasi Ringkasan Pra-Simpan */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-60 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-5 border border-slate-200 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                  <FileCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Konfirmasi Penyimpanan Transaksi</h3>
                  <p className="text-xs text-slate-500">
                    Pastikan rincian belanja dan potongan pajak telah sesuai sebelum disimpan ke sistem
                  </p>
                </div>
              </div>

              {/* Summary table */}
              <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-2 border border-slate-200">
                <div className="flex justify-between">
                  <span className="text-slate-500">Nomor Transaksi:</span>
                  <span className="font-mono font-bold text-slate-900">{nomorTransaksi}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tanggal:</span>
                  <span className="font-medium text-slate-900">{tanggalTransaksi}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Penyedia:</span>
                  <span className="font-semibold text-slate-900">{namaVendor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Uraian:</span>
                  <span className="text-slate-900 max-w-[260px] truncate text-right">{uraianBelanja}</span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between">
                  <span className="text-slate-700 font-semibold">Total Nilai Bruto:</span>
                  <span className="font-mono font-bold text-slate-900">{formatRupiah(totalBruto)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-700 font-semibold">Total Potongan Pajak:</span>
                  <span className="font-mono font-bold text-amber-700">
                    {formatRupiah(calculatedTaxResult.totalPajak)}
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between bg-emerald-50/70 p-2 rounded">
                  <span className="text-emerald-950 font-bold">Total Netto Dibayarkan:</span>
                  <span className="font-mono font-bold text-emerald-800 text-sm">
                    {formatRupiah(calculatedTaxResult.totalNetto)}
                  </span>
                </div>

                <div className="border-t border-slate-200 pt-2 flex justify-between text-slate-600">
                  <span>Sisa Pagu Kas BKU Saat Ini:</span>
                  <span className="font-mono font-semibold text-slate-900">{formatRupiah(sisaPaguBku)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Proyeksi Sisa Pagu Kas Pasca-Trx:</span>
                  <span className="font-mono font-bold text-emerald-700">{formatRupiah(sisaPaguSetelahTrx)}</span>
                </div>
                {balanceProjection.projectedReport.totalAnggaran > 0 && (
                  <div className="border-t border-slate-200 pt-2 flex justify-between text-slate-600">
                    <span>Proyeksi Rasio Material / Upah:</span>
                    <span className="font-mono font-bold text-slate-900">
                      {balanceProjection.projectedReport.materialTerhadapAnggaranPct}% Mat ·{' '}
                      <span className={balanceProjection.exceedsUpahCap ? 'text-rose-700' : 'text-amber-700'}>
                        {balanceProjection.projectedReport.upahTerhadapAnggaranPct}% Upah
                      </span>
                    </span>
                  </div>
                )}
              </div>

              <div className="text-[11px] text-slate-500 italic">
                Data transaksi akan otomatis terhubung ke Buku Pajak, Kwitansi Resmi, dan Buku Kas Umum (BKU).
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Periksa Kembali
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSave}
                  className="px-5 py-2 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg shadow-sm"
                >
                  Simpan Transaksi
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
