import React, { useState, useMemo } from 'react';
import {
  Landmark,
  Search,
  Filter,
  Printer,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Edit3,
  Calendar,
  Save,
  X,
  Calculator,
  BookOpen,
  MapPin,
  Building,
  Building2,
  Info,
  Sparkles,
  Copy,
  Plus,
  Trash2,
  Layers,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  FileText,
  Truck,
  Briefcase,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Transaction, TransactionTaxItem, Vendor, TaxPaymentSourceMode } from '../../types';
import { formatRupiah, formatDateShort, formatDateIndo } from '../../utils/formatters';
import { TaxDisclaimerNotice } from '../common/TaxDisclaimerNotice';
import { SpjBookNavbar } from '../common/SpjBookNavbar';
import { KopSurat } from '../common/KopSurat';
import {
  MBLB_MATERIALS,
  MBLB_SCHOOL_MATERIALS,
  MblbMaterialItem,
  MBLB_REGULATION_INFO,
  SDN_1_MEDAS_LOCATION_INFO,
  calculateMblbRetribusi,
  RIT_CONVERSION_OPTIONS,
} from '../../data/mblbLombokTengah';
import { PrintRetribusiSheetModal, RetribusiCalcItem } from './PrintRetribusiSheetModal';
import { PphJasaCalculatorView } from './PphJasaCalculatorView';
import {
  generateTaxBookEntries,
  getKasReconciliationSummary,
  TaxBookEntry,
} from '../../utils/ledgerGenerator';
import { exportTaxBookFormattedExcel } from '../../utils/excelHelper';
import { TaxBookDocumentTable } from './TaxBookDocumentTable';
import * as XLSX from 'xlsx';

interface TaxRowItem {
  trxId: string;
  taxItemId: string;
  tanggal: string;
  nomorBukti: string;
  nomorTransaksi: string;
  namaVendor: string;
  npwpNik: string;
  uraian: string;
  dasarPengenaan: number;
  jenisPajak: string;
  tarif: number;
  nilaiPajak: number;
  sifatPajak: string;
  nomorBuktiSetor: string;
  tanggalSetor: string;
  statusSetor: 'BELUM_SETOR' | 'SUDAH_SETOR';
  keterangan: string;
}

export const TaxBookView: React.FC = () => {
  const {
    transactions,
    kasMovements,
    updateTransaction,
    schoolProfile,
    vendors,
    currentRole,
    showToast,
    setIsTrxModalOpen,
    taxSettings,
    taxViewTab,
    setTaxViewTab,
    taxPphSubTab,
    setTaxPphSubTab,
    openPrintCenter,
    taxPaymentSource,
    updateTaxPaymentSource,
  } = useApp();

  // Tab State connected to AppContext
  const activeTaxTab = taxViewTab;
  const setActiveTaxTab = setTaxViewTab;

  // Search & Filters for Buku Pembantu Pajak
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTaxType, setFilterTaxType] = useState('');
  const [filterVendor, setFilterVendor] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'BELUM_SETOR' | 'SUDAH_SETOR'>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [signingPlace, setSigningPlace] = useState<string>(
    () => schoolProfile.desaKelurahan?.split(',')[0]?.trim() || 'Lombok Tengah'
  );
  const [signingDate, setSigningDate] = useState<string>(
    () => new Date().toISOString().slice(0, 10)
  );

  // Edit Setor & Bukti Pajak Modal
  const [editingEntry, setEditingEntry] = useState<TaxBookEntry | null>(null);
  const [jenisBuktiPotongInput, setJenisBuktiPotongInput] = useState('Bukti Potong');
  const [nomorBuktiPotongInput, setNomorBuktiPotongInput] = useState('');
  const [noBuktiSetorTrxInput, setNoBuktiSetorTrxInput] = useState('');
  const [ntpnInput, setNtpnInput] = useState('');
  const [tglSetorInput, setTglSetorInput] = useState('');
  const [ketSetorInput, setKetSetorInput] = useState('');
  const [metodeSetorInput, setMetodeSetorInput] = useState<'AUTO' | 'TUNAI' | 'BANK'>('AUTO');

  const kasSummary = useMemo(
    () => getKasReconciliationSummary(transactions, kasMovements, taxPaymentSource),
    [transactions, kasMovements, taxPaymentSource]
  );

  // ---------------------------------------------------------------------------
  // Kalkulator Retribusi MBLB State (Kabupaten Lombok Tengah)
  // ---------------------------------------------------------------------------
  const [calcMaterialId, setCalcMaterialId] = useState<string>('mblb-pasir-pasang');
  const [calcVolume, setCalcVolume] = useState<number>(10);
  const [calcUse2024, setCalcUse2024] = useState<boolean>(true);
  const [calcSelectedRitId, setCalcSelectedRitId] = useState<string>('');
  const [calcRitCount, setCalcRitCount] = useState<number>(1);
  const [calcVendorId, setCalcVendorId] = useState<string>(() => (vendors.length > 0 ? vendors[0].id : ''));
  const [calcNomorBukti, setCalcNomorBukti] = useState<string>('MBLB/REV-SDN1MEDAS/2026/01');
  const [calcTanggal, setCalcTanggal] = useState<string>(() => new Date().toISOString().slice(0, 10));

  // Multi-material calculation basket for print sheet
  const [basketItems, setBasketItems] = useState<RetribusiCalcItem[]>(() => {
    // Initial default items for demonstration
    const pasir = MBLB_MATERIALS.find((m) => m.id === 'mblb-pasir-pasang')!;
    const batu = MBLB_MATERIALS.find((m) => m.id === 'mblb-batu-kali')!;
    const calc1 = calculateMblbRetribusi(pasir.id, 10, true);
    const calc2 = calculateMblbRetribusi(batu.id, 12, true);
    return [
      {
        material: pasir,
        volume: 10,
        hargaStandar: calc1.hargaStandarSatuan,
        tarifPersen: 20,
        tarifPerSatuan: calc1.tarifPerSatuan,
        dpp: calc1.dppNilai,
        nilaiPajak: calc1.nilaiPajakRetribusi,
        keterangan: 'Plesteran dinding & pasangan bata ruang kelas',
      },
      {
        material: batu,
        volume: 12,
        hargaStandar: calc2.hargaStandarSatuan,
        tarifPersen: 20,
        tarifPerSatuan: calc2.tarifPerSatuan,
        dpp: calc2.dppNilai,
        nilaiPajak: calc2.nilaiPajakRetribusi,
        keterangan: 'Pondasi pasangan batu kali toilet ramah disabilitas',
      },
    ];
  });

  // Modal Cetak Lembar Perhitungan Retribusi MBLB
  const [isPrintRetribusiOpen, setIsPrintRetribusiOpen] = useState(false);

  // ---------------------------------------------------------------------------
  // Katalog MBLB State
  // ---------------------------------------------------------------------------
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogOnlySchool, setCatalogOnlySchool] = useState(false);

  // ---------------------------------------------------------------------------
  // Entri Buku Pembantu Pajak Resmi (10 Kolom sesuai format PDF)
  // ---------------------------------------------------------------------------
  const allLedgerEntries: TaxBookEntry[] = useMemo(() => {
    return generateTaxBookEntries(transactions);
  }, [transactions]);

  const monthOptions = [
    { val: 'ALL', label: 'Semua Bulan' },
    { val: '01', label: 'Januari' },
    { val: '02', label: 'Februari' },
    { val: '03', label: 'Maret' },
    { val: '04', label: 'April' },
    { val: '05', label: 'Mei' },
    { val: '06', label: 'Juni' },
    { val: '07', label: 'Juli' },
    { val: '08', label: 'Agustus' },
    { val: '09', label: 'September' },
    { val: '10', label: 'Oktober' },
    { val: '11', label: 'November' },
    { val: '12', label: 'Desember' },
  ];

  const handleSelectMonth = (val: string) => {
    setSelectedMonth(val);
    const ta = parseInt(String(schoolProfile.tahunAnggaran || '2026'), 10) || 2026;
    if (val === 'ALL') {
      setStartDate('');
      setEndDate('');
    } else if (val !== 'CUSTOM') {
      const m = parseInt(val, 10);
      const lastDay = new Date(ta, m, 0).getDate();
      const s = `${ta}-${val}-01`;
      const e = `${ta}-${val}-${String(lastDay).padStart(2, '0')}`;
      setStartDate(s);
      setEndDate(e);
      setSigningDate(e);
    }
  };

  const taxPeriodLabel = useMemo(() => {
    const ta = schoolProfile.tahunAnggaran || '2026';
    if (selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM') {
      const mObj = monthOptions.find((m) => m.val === selectedMonth);
      return `Bulan ${mObj?.label || ''} ${ta}`;
    }
    if (startDate || endDate) {
      if (startDate && endDate) {
        return `Periode ${formatDateIndo(startDate)} s/d ${formatDateIndo(endDate)}`;
      }
      if (startDate) return `Periode Mulai ${formatDateIndo(startDate)}`;
      return `Periode s/d ${formatDateIndo(endDate)}`;
    }
    return `Tahun Anggaran ${ta}`;
  }, [selectedMonth, startDate, endDate, schoolProfile.tahunAnggaran]);

  const filteredLedgerEntries = useMemo(() => {
    return allLedgerEntries.filter((entry) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const match =
          entry.uraianTransaksi.toLowerCase().includes(q) ||
          entry.noBuktiTransaksi.toLowerCase().includes(q) ||
          entry.nomorBuktiPajak.toLowerCase().includes(q) ||
          entry.jenisPajak.toLowerCase().includes(q) ||
          entry.namaVendor.toLowerCase().includes(q);
        if (!match) return false;
      }

      if (filterTaxType) {
        const ft = filterTaxType.toLowerCase();
        const matchNorm = entry.jenisPajak.toLowerCase().includes(ft);
        const matchRaw = entry.rawJenisPajakNama.toLowerCase().includes(ft);
        if (!matchNorm && !matchRaw) return false;
      }

      if (filterVendor && !entry.namaVendor.toLowerCase().includes(filterVendor.toLowerCase())) {
        return false;
      }

      if (filterStatus !== 'ALL' && entry.statusSetor !== filterStatus) {
        return false;
      }

      if (startDate && entry.tanggal < startDate) return false;
      if (endDate && entry.tanggal > endDate) return false;

      return true;
    });
  }, [allLedgerEntries, searchQuery, filterTaxType, filterVendor, filterStatus, startDate, endDate]);

  const saldoAwalPeriode = useMemo(() => {
    if (
      !startDate ||
      searchQuery ||
      filterTaxType ||
      filterVendor ||
      filterStatus !== 'ALL'
    ) {
      return 0;
    }
    return allLedgerEntries
      .filter((e) => e.tanggal < startDate)
      .reduce((acc, e) => acc + e.penerimaan - e.pengeluaran, 0);
  }, [allLedgerEntries, startDate, searchQuery, filterTaxType, filterVendor, filterStatus]);

  // Flatten all taxes from transactions (for KPI cards & category quick filters)
  const allTaxRows: TaxRowItem[] = useMemo(() => {
    const list: TaxRowItem[] = [];
    transactions.forEach((t) => {
      t.pajakList.forEach((p) => {
        list.push({
          trxId: t.id,
          taxItemId: p.id,
          tanggal: t.tanggalTransaksi,
          nomorBukti: t.nomorBukti,
          nomorTransaksi: t.nomorTransaksi,
          namaVendor: t.namaVendor,
          npwpNik: t.npwpNikVendor || '-',
          uraian: t.uraianBelanja,
          dasarPengenaan: p.dasarPengenaanNilai,
          jenisPajak: p.namaPajak,
          tarif: p.tarifPersen,
          nilaiPajak: p.nilaiPajak,
          sifatPajak: p.sifatPajak,
          nomorBuktiSetor: p.nomorBuktiSetor || '',
          tanggalSetor: p.tanggalSetor || '',
          statusSetor: p.statusSetor || 'BELUM_SETOR',
          keterangan: p.keteranganSetor || '',
        });
      });
    });
    return list;
  }, [transactions]);

  // Filtered rows (for KPI cards)
  const filteredRows = useMemo(() => {
    return allTaxRows.filter((row) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchTrx = row.nomorTransaksi.toLowerCase().includes(q);
        const matchBukti = row.nomorBukti.toLowerCase().includes(q);
        const matchVendor = row.namaVendor.toLowerCase().includes(q);
        const matchDesc = row.uraian.toLowerCase().includes(q);
        const matchNtpn = row.nomorBuktiSetor.toLowerCase().includes(q);
        if (!matchTrx && !matchBukti && !matchVendor && !matchDesc && !matchNtpn) {
          return false;
        }
      }

      if (filterTaxType) {
        if (!row.jenisPajak.toLowerCase().includes(filterTaxType.toLowerCase())) {
          return false;
        }
      }

      if (filterVendor && !row.namaVendor.toLowerCase().includes(filterVendor.toLowerCase())) {
        return false;
      }

      if (filterStatus !== 'ALL' && row.statusSetor !== filterStatus) {
        return false;
      }

      if (startDate && row.tanggal < startDate) return false;
      if (endDate && row.tanggal > endDate) return false;

      return true;
    });
  }, [allTaxRows, searchQuery, filterTaxType, filterVendor, filterStatus, startDate, endDate]);

  // Aggregated totals for Buku Pajak KPI Cards
  const totals = useMemo(() => {
    let dpp = 0;
    let pajak = 0;
    let sudahSetor = 0;
    let belumSetor = 0;
    let retribusiTotal = 0;
    let pphPerencanaTotal = 0;
    let pphPerencanaCount = 0;
    let pphPengawasTotal = 0;
    let pphPengawasCount = 0;

    filteredRows.forEach((r) => {
      dpp += r.dasarPengenaan;
      pajak += r.nilaiPajak;
      if (r.statusSetor === 'SUDAH_SETOR') {
        sudahSetor += r.nilaiPajak;
      } else {
        belumSetor += r.nilaiPajak;
      }
      if (/retribusi|mblb|galian\s*c/i.test(r.jenisPajak)) {
        retribusiTotal += r.nilaiPajak;
      }
      if (/perencana/i.test(r.jenisPajak)) {
        pphPerencanaTotal += r.nilaiPajak;
        pphPerencanaCount += 1;
      }
      if (/pengawas/i.test(r.jenisPajak)) {
        pphPengawasTotal += r.nilaiPajak;
        pphPengawasCount += 1;
      }
    });

    return {
      dpp,
      pajak,
      sudahSetor,
      belumSetor,
      retribusiTotal,
      pphPerencanaTotal,
      pphPerencanaCount,
      pphPengawasTotal,
      pphPengawasCount,
    };
  }, [filteredRows]);

  // Current calculated single item
  const currentCalcResult = useMemo(() => {
    return calculateMblbRetribusi(calcMaterialId, calcVolume, calcUse2024);
  }, [calcMaterialId, calcVolume, calcUse2024]);

  // Selected vendor object for calculator
  const calcSelectedVendor = useMemo(() => {
    return vendors.find((v) => v.id === calcVendorId) || vendors[0] || null;
  }, [vendors, calcVendorId]);

  // Filtered Catalog materials
  const filteredCatalog = useMemo(() => {
    return MBLB_MATERIALS.filter((item) => {
      if (catalogOnlySchool && !item.isCommonForSchool) return false;
      if (catalogSearch) {
        const q = catalogSearch.toLowerCase();
        return item.nama.toLowerCase().includes(q) || item.satuan.toLowerCase().includes(q);
      }
      return true;
    });
  }, [catalogSearch, catalogOnlySchool]);

  // Open Edit Bukti Pajak / Setor
  const handleOpenSetor = (entry: TaxBookEntry) => {
    setEditingEntry(entry);
    setJenisBuktiPotongInput(entry.jenisBuktiPajakPotong || 'Bukti Potong');
    setNomorBuktiPotongInput(entry.nomorBuktiPajakPotong || '');
    setNoBuktiSetorTrxInput(entry.nomorBuktiTransaksiSetor || '');
    setNtpnInput(entry.nomorBuktiSetor || '');
    setTglSetorInput(entry.tanggalSetor || new Date().toISOString().split('T')[0]);
    setKetSetorInput(entry.keteranganSetor || '');
    setMetodeSetorInput(entry.metodeSetor || 'AUTO');
  };

  // Save Bukti Pajak & Setor Update
  const handleSaveSetor = () => {
    if (!editingEntry) return;

    const trx = transactions.find((t) => t.id === editingEntry.trxId);
    if (!trx) return;

    const updatedPajakList = trx.pajakList.map((p) => {
      if (p.id === editingEntry.taxItemId) {
        const hasProof = ntpnInput.trim().length > 0 || noBuktiSetorTrxInput.trim().length > 0;
        return {
          ...p,
          jenisBuktiPajak: jenisBuktiPotongInput.trim() || undefined,
          nomorBuktiPajak: nomorBuktiPotongInput.trim() || undefined,
          nomorBuktiTransaksiSetor: noBuktiSetorTrxInput.trim() || undefined,
          nomorBuktiSetor: ntpnInput.trim(),
          tanggalSetor: tglSetorInput,
          statusSetor: (hasProof ? 'SUDAH_SETOR' : 'BELUM_SETOR') as 'SUDAH_SETOR' | 'BELUM_SETOR',
          metodeSetor: metodeSetorInput,
          keteranganSetor: ketSetorInput.trim(),
        };
      }
      return p;
    });

    const allSettled = updatedPajakList.every((p) => p.statusSetor === 'SUDAH_SETOR');
    const updatedChecklist = { ...trx.checklist, buktiPajak: allSettled };

    updateTransaction(trx.id, {
      pajakList: updatedPajakList,
      checklist: updatedChecklist,
    });

    showToast('Data bukti pajak & setoran (NTPN / NTPD) berhasil diperbarui dan otomatis tercatat di BKU & Buku Kas');
    setEditingEntry(null);
  };

  // Cetak Buku Pajak ke PDF via PrintCenterModal (A4)
  const handlePrintToPdf = () => {
    openPrintCenter('PAJAK', null, {
      autoPrint: true,
      selectedMonth: selectedMonth !== 'ALL' ? selectedMonth : startDate || endDate ? 'CUSTOM' : 'ALL',
      startDate,
      endDate,
      signingDate,
      signingPlace,
    });
  };

  // Export Excel Buku Pembantu Pajak (Sesuai Format Resmi PDF)
  const handleExportExcel = () => {
    exportTaxBookFormattedExcel({
      entries: filteredLedgerEntries,
      saldoAwalPeriode,
      periodLabel: taxPeriodLabel,
      schoolProfile,
      signingDate,
      signingPlace,
    });
    showToast('Dokumen Excel Buku Pembantu Pajak resmi berhasil diunduh');
  };

  // Export Excel Katalog MBLB Lombok Tengah
  const handleExportCatalogExcel = () => {
    const wb = XLSX.utils.book_new();
    const data = MBLB_MATERIALS.map((m) => ({
      No: m.no,
      'Jenis Material MBLB': m.nama,
      Satuan: m.satuan,
      'Harga Patokan SK 2024 (Rp)': m.hargaStandarSetelah ?? '-',
      'Tarif Retribusi 20% SK 2024 (Rp)': m.tarifSetelah ?? '-',
      'Harga Patokan SK 2018 (Rp)': m.hargaStandarSebelum ?? '-',
      'Tarif Retribusi 20% SK 2018 (Rp)': m.tarifSebelum ?? '-',
      'Material Sekolah': m.isCommonForSchool ? 'Ya' : 'Tidak',
      Keterangan: m.keterangan || '-',
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Tarif MBLB Lombok Tengah');
    XLSX.writeFile(wb, `Tarif_Pajak_MBLB_Lombok_Tengah_SK2024.xlsx`);
    showToast('Katalog tarif MBLB berhasil diunduh dalam format Excel');
  };

  // Handle Rit selection
  const handleSelectRit = (ritId: string) => {
    setCalcSelectedRitId(ritId);
    const opt = RIT_CONVERSION_OPTIONS.find((r) => r.id === ritId);
    if (opt) {
      setCalcVolume(Math.round(calcRitCount * opt.m3PerRit * 10) / 10);
    }
  };

  const handleRitCountChange = (count: number) => {
    const val = Math.max(1, count);
    setCalcRitCount(val);
    const opt = RIT_CONVERSION_OPTIONS.find((r) => r.id === calcSelectedRitId);
    if (opt) {
      setCalcVolume(Math.round(val * opt.m3PerRit * 10) / 10);
    }
  };

  // Add current calculation to basket
  const handleAddToBasket = () => {
    if (!currentCalcResult.material) return;
    const newItem: RetribusiCalcItem = {
      material: currentCalcResult.material,
      volume: calcVolume,
      hargaStandar: currentCalcResult.hargaStandarSatuan,
      tarifPersen: 20,
      tarifPerSatuan: currentCalcResult.tarifPerSatuan,
      dpp: currentCalcResult.dppNilai,
      nilaiPajak: currentCalcResult.nilaiPajakRetribusi,
      keterangan: currentCalcResult.material.keterangan,
    };
    setBasketItems((prev) => [...prev, newItem]);
    showToast(`Material ${currentCalcResult.material.nama} (${calcVolume} ${currentCalcResult.material.satuan}) ditambahkan ke daftar lembar perhitungan.`);
  };

  // Remove basket item
  const handleRemoveBasketItem = (index: number) => {
    setBasketItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Copy formula text
  const handleCopyFormula = () => {
    if (!currentCalcResult.material) return;
    const text = `PERHITUNGAN PAJAK RETRIBUSI MBLB (GALIAN C) KABUPATEN LOMBOK TENGAH
Satuan Pendidikan: ${schoolProfile.namaSekolah} (${schoolProfile.desaKelurahan}, Kec. ${schoolProfile.kecamatan}, Kab. ${schoolProfile.kabupatenKota})
Regulasi: SK Gubernur NTB No. 500.10.25.7-631 Tahun 2024
Jenis Material: ${currentCalcResult.material.nama}
Volume Pengadaan: ${calcVolume} ${currentCalcResult.material.satuan}
Harga Standar Patokan NTB: ${formatRupiah(currentCalcResult.hargaStandarSatuan)} / ${currentCalcResult.material.satuan}
Dasar Pengenaan Pajak (DPP): ${formatRupiah(currentCalcResult.dppNilai)}
Tarif Pajak Retribusi Daerah: 20% (${formatRupiah(currentCalcResult.tarifPerSatuan)} / ${currentCalcResult.material.satuan})
Jumlah Pajak Retribusi: ${formatRupiah(currentCalcResult.nilaiPajakRetribusi)}
Rumus: ${currentCalcResult.rumusPerhitungan}`;

    navigator.clipboard.writeText(text);
    showToast('Rincian perhitungan pajak retribusi berhasil disalin ke clipboard');
  };

  // Select material from catalog to calculator
  const handlePickFromCatalog = (materialId: string) => {
    setCalcMaterialId(materialId);
    setActiveTaxTab('KALKULATOR_RETRIBUSI');
    showToast(`Material dipilih di kalkulator retribusi.`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* SPJ Books Interconnected Navbar */}
      <SpjBookNavbar activeTab="taxbook" />

      {/* Top Header with Navigation Tabs */}
      <div className="print:hidden bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-purple-100 text-purple-800">
              <Landmark className="w-5 h-5" />
            </span>
            <h1 className="text-lg font-bold text-slate-900">
              Menu Pajak & Retribusi Daerah Revitalisasi
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
              Kab. Lombok Tengah
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pencatatan PPh, PPN, serta Pajak Retribusi Mineral Bukan Logam dan Batuan (MBLB / Galian C) wilayah SDN 1 Medas, Kec. Pringgarata
          </p>
        </div>

        {/* Action Buttons Top */}
        <div className="flex items-center gap-2 flex-wrap">
          {activeTaxTab === 'BUKU_PAJAK' && (
            <>
              <button
                onClick={handleExportExcel}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold transition-all shadow-2xs"
                title="Unduh Buku Pembantu Pajak dalam Format Excel (.xlsx)"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                <span>Unduh Excel Buku Pajak</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openPrintCenter('PAJAK', null, {
                    selectedMonth: selectedMonth !== 'ALL' ? selectedMonth : startDate || endDate ? 'CUSTOM' : 'ALL',
                    startDate,
                    endDate,
                    signingDate,
                    signingPlace,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold transition-colors"
                title="Buka Pratinjau Pusat Cetak Dokumen SPJ untuk Buku Pajak"
              >
                <Printer className="w-3.5 h-3.5 text-purple-700" />
                <span>Pusat Cetak SPJ</span>
              </button>
              <button
                type="button"
                onClick={handlePrintToPdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-black text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
                title="Cetak ke PDF / Printer sesuai pengaturan A4 di Pusat Cetak"
              >
                <Printer className="w-3.5 h-3.5 text-emerald-400" />
                <span>Cetak ke PDF (A4)</span>
              </button>
            </>
          )}

          {activeTaxTab === 'KALKULATOR_RETRIBUSI' && (
            <>
              <button
                onClick={() => setIsPrintRetribusiOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold shadow-sm transition-all"
                title="Cetak Lembar Perhitungan Pajak Retribusi MBLB Resmi (A4)"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Lembar Retribusi MBLB (A4)</span>
              </button>
            </>
          )}

          {activeTaxTab === 'KATALOG_MBLB' && (
            <>
              <button
                onClick={handleExportCatalogExcel}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold transition-all shadow-2xs"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                <span>Unduh Katalog Excel MBLB</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Segmented Tab Switcher */}
      <div className="print:hidden bg-white p-1.5 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-1.5 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTaxTab('BUKU_PAJAK')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
            activeTaxTab === 'BUKU_PAJAK'
              ? 'bg-purple-800 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Buku Pembantu Pajak (PPh, PPN & Retribusi)</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
            activeTaxTab === 'BUKU_PAJAK' ? 'bg-purple-700 text-purple-100' : 'bg-slate-200 text-slate-700'
          }`}>
            {filteredLedgerEntries.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTaxTab('KALKULATOR_PPH_JASA');
            setTaxPphSubTab('PERENCANA');
          }}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
            activeTaxTab === 'KALKULATOR_PPH_JASA' && taxPphSubTab === 'PERENCANA'
              ? 'bg-blue-800 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
          title="Kalkulator & Pembukuan PPh Jasa Perencanaan Konstruksi 3%"
        >
          <Briefcase className="w-4 h-4 text-blue-400" />
          <span>PPh Perencana (3%)</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
            activeTaxTab === 'KALKULATOR_PPH_JASA' && taxPphSubTab === 'PERENCANA'
              ? 'bg-blue-700 text-blue-100'
              : 'bg-blue-100 text-blue-800'
          }`}>
            Tarif 3%
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTaxTab('KALKULATOR_PPH_JASA');
            setTaxPphSubTab('PENGAWAS');
          }}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
            activeTaxTab === 'KALKULATOR_PPH_JASA' && taxPphSubTab === 'PENGAWAS'
              ? 'bg-indigo-800 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
          title="Kalkulator & Pembukuan PPh Jasa Pengawasan Konstruksi 4%"
        >
          <Briefcase className="w-4 h-4 text-indigo-400" />
          <span>PPh Pengawas (4%)</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
            activeTaxTab === 'KALKULATOR_PPH_JASA' && taxPphSubTab === 'PENGAWAS'
              ? 'bg-indigo-700 text-indigo-100'
              : 'bg-indigo-100 text-indigo-800'
          }`}>
            Tarif 4%
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTaxTab('KALKULATOR_RETRIBUSI')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
            activeTaxTab === 'KALKULATOR_RETRIBUSI'
              ? 'bg-emerald-800 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Kalkulator Pajak Retribusi MBLB (Lombok Tengah)</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-semibold ${
            activeTaxTab === 'KALKULATOR_RETRIBUSI' ? 'bg-emerald-700 text-emerald-100' : 'bg-emerald-100 text-emerald-800'
          }`}>
            SK NTB 2024
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTaxTab('KATALOG_MBLB')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
            activeTaxTab === 'KATALOG_MBLB'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Tabel Referensi Standar Tarif MBLB (44 Material)</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
            activeTaxTab === 'KATALOG_MBLB' ? 'bg-slate-700 text-slate-200' : 'bg-slate-200 text-slate-700'
          }`}>
            44
          </span>
        </button>
      </div>

      {/* =========================================================================
          TAB 1: BUKU PEMBANTU PAJAK (PPh, PPN & Retribusi MBLB Transaksi)
         ========================================================================= */}
      {activeTaxTab === 'BUKU_PAJAK' && (
        <div className="space-y-6">
          {/* Prominent Pajak Retribusi MBLB Notice Banner */}
          <div className="print:hidden bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-4 sm:p-5 rounded-2xl shadow-md border border-emerald-700/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500 text-slate-950 uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  <span>Lokasi SDN 1 Medas · Kab. Lombok Tengah</span>
                </span>
                <span className="text-[11px] text-emerald-300 font-medium">
                  SK Gubernur NTB No. 500.10.25.7-631 Tahun 2024
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Pajak Retribusi Mineral Bukan Logam dan Batuan (MBLB / Galian C)
              </h2>
              <p className="text-xs text-emerald-100 max-w-3xl leading-relaxed">
                Pengadaan material galian (pasir pasang, pasir uruq, batu kali, kerikil cor, dan tanah uruq) di wilayah <strong>SDN 1 Medas (Desa Bagu, Kec. Pringgarata, Kab. Lombok Tengah)</strong> dikenakan Pajak Daerah sebesar <strong>20% dari nilai standar patokan per m³</strong> sesuai Keputusan Gubernur NTB.
              </p>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTaxTab('KALKULATOR_RETRIBUSI')}
                className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2"
              >
                <Calculator className="w-4 h-4" />
                <span>Buka Kalkulator Retribusi</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Prominent PPh Jasa Perencana (3%) & Pengawas (4%) Notice Banner */}
          <div className="print:hidden bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-4 sm:p-5 rounded-2xl shadow-md border border-blue-700/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-400 text-slate-950 uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-slate-950" />
                  <span>Jasa Konstruksi Revitalisasi</span>
                </span>
                <span className="text-[11px] text-blue-200 font-medium">
                  PP No. 9 Tahun 2022 · KAP 411128 / KJS 409
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                PPh Jasa Perencana Konstruksi (3%) & Pengawas Konstruksi (4%)
              </h2>
              <p className="text-xs text-blue-100 max-w-3xl leading-relaxed">
                Honorarium atau nilai kontrak jasa konsultansi perencanaan teknis (gambar DED & RAB) dikenakan <strong>PPh Perencana sebesar 3%</strong> dan jasa konsultansi pengawasan teknis lapangan berkala dikenakan <strong>PPh Pengawas sebesar 4%</strong> dipotong langsung saat pembayaran SPJ.
              </p>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTaxTab('KALKULATOR_PPH_JASA')}
                className="px-4 py-2.5 bg-blue-400 hover:bg-blue-300 text-slate-950 text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2"
              >
                <Briefcase className="w-4 h-4" />
                <span>Buka Kalkulator PPh Perencana & Pengawas</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Tax Disclaimer Notice */}
          <div className="print:hidden">
            <TaxDisclaimerNotice />
          </div>

          {/* Sumber Kas Pembayaran Pajak Banner & Quick Setting */}
          <div className="print:hidden bg-amber-50/90 border border-amber-300 rounded-xl p-3.5 text-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded-lg bg-amber-600 text-white shrink-0 mt-0.5">
                <Wallet className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <div className="font-bold text-amber-950 flex flex-wrap items-center gap-2">
                  <span>Jalur Kas Pembayaran / Penyetoran Pajak</span>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-amber-300 text-amber-900 font-mono text-[11px]">
                    Kas Tunai Bendahara Tersedia: {formatRupiah(kasSummary.saldoTunai)}
                  </span>
                </div>
                <p className="text-[11px] text-amber-900">
                  {taxPaymentSource === 'AUTO_TUNAI'
                    ? 'Aktif: Menggunakan Kas Tunai Bendahara yang tersedia pada tanggal setor (otomatis ke Kas Bank hanya jika kas tunai belum mencukupi).'
                    : taxPaymentSource === 'TUNAI'
                    ? 'Aktif: Seluruh penyetoran pajak wajib memotong Kas Tunai Bendahara (Buku Kas Tunai).'
                    : 'Aktif: Penyetoran pajak memotong Rekening Bank (Buku Pembantu Bank).'}
                </p>
              </div>
            </div>

            {currentRole !== 'VIEWER' && (
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-semibold text-amber-950">Sumber Kas Setor:</span>
                <select
                  value={taxPaymentSource}
                  onChange={(e) => updateTaxPaymentSource(e.target.value as TaxPaymentSourceMode)}
                  className="px-2.5 py-1.5 bg-white border border-amber-400 rounded-lg text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="AUTO_TUNAI">Kas Tunai Bendahara Tersedia (Otomatis)</option>
                  <option value="TUNAI">Selalu Kas Tunai Bendahara</option>
                  <option value="BANK">Selalu Kas Bank (Transfer/CMS)</option>
                </select>
              </div>
            )}
          </div>

          {/* Summary Cards */}
          <div className="print:hidden grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Total DPP
              </span>
              <span className="text-base sm:text-lg font-mono font-bold text-slate-900">
                {formatRupiah(totals.dpp)}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Dasar pengenaan pajak</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Total Nilai Pajak
              </span>
              <span className="text-base sm:text-lg font-mono font-bold text-purple-800">
                {formatRupiah(totals.pajak)}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">{filteredRows.length} transaksi pajak</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-xs bg-emerald-50/40">
              <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider block mb-1 flex items-center gap-1">
                <span>Retribusi MBLB</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </span>
              <span className="text-base sm:text-lg font-mono font-bold text-emerald-900">
                {formatRupiah(totals.retribusiTotal)}
              </span>
              <span className="text-[10px] text-emerald-700 block mt-0.5">Pajak Daerah Lombok Tengah</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider block mb-1">
                Sudah Disetor (NTPN)
              </span>
              <span className="text-base sm:text-lg font-mono font-bold text-emerald-800">
                {formatRupiah(totals.sudahSetor)}
              </span>
              <span className="text-[10px] text-emerald-600 block mt-0.5">Memiliki bukti setor sah</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs col-span-2 sm:col-span-1">
              <span className="text-[11px] font-semibold text-rose-600 uppercase tracking-wider block mb-1">
                Belum Disetor
              </span>
              <span className="text-base sm:text-lg font-mono font-bold text-rose-700">
                {formatRupiah(totals.belumSetor)}
              </span>
              <span className="text-[10px] text-rose-500 block mt-0.5">Perlu dibuatkan kode billing</span>
            </div>
          </div>

          {/* Quick Tax Type Badges Bar */}
          <div className="print:hidden bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-slate-600 text-[11px]">Kategori Pajak:</span>
              <button
                type="button"
                onClick={() => setFilterTaxType(filterTaxType === 'PPh Perencana' ? '' : 'PPh Perencana')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all text-xs ${
                  filterTaxType === 'PPh Perencana'
                    ? 'bg-blue-700 text-white border-blue-800 shadow-2xs font-bold'
                    : 'bg-blue-50 text-blue-900 border-blue-200 hover:bg-blue-100 font-medium'
                }`}
                title="Filter hanya PPh Perencana 3%"
              >
                <span className={`w-2 h-2 rounded-full ${filterTaxType === 'PPh Perencana' ? 'bg-white' : 'bg-blue-600'}`} />
                <span>PPh Perencana (3%): <strong>{formatRupiah(totals.pphPerencanaTotal)}</strong> ({totals.pphPerencanaCount} trx)</span>
              </button>

              <button
                type="button"
                onClick={() => setFilterTaxType(filterTaxType === 'PPh Pengawas' ? '' : 'PPh Pengawas')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all text-xs ${
                  filterTaxType === 'PPh Pengawas'
                    ? 'bg-indigo-700 text-white border-indigo-800 shadow-2xs font-bold'
                    : 'bg-indigo-50 text-indigo-900 border-indigo-200 hover:bg-indigo-100 font-medium'
                }`}
                title="Filter hanya PPh Pengawas 4%"
              >
                <span className={`w-2 h-2 rounded-full ${filterTaxType === 'PPh Pengawas' ? 'bg-white' : 'bg-indigo-600'}`} />
                <span>PPh Pengawas (4%): <strong>{formatRupiah(totals.pphPengawasTotal)}</strong> ({totals.pphPengawasCount} trx)</span>
              </button>

              <button
                type="button"
                onClick={() => setFilterTaxType(filterTaxType === 'RETRIBUSI' ? '' : 'RETRIBUSI')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all text-xs ${
                  filterTaxType === 'RETRIBUSI'
                    ? 'bg-emerald-700 text-white border-emerald-800 shadow-2xs font-bold'
                    : 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100 font-medium'
                }`}
                title="Filter hanya Retribusi MBLB"
              >
                <span className={`w-2 h-2 rounded-full ${filterTaxType === 'RETRIBUSI' ? 'bg-white' : 'bg-emerald-600'}`} />
                <span>Retribusi MBLB (20%): <strong>{formatRupiah(totals.retribusiTotal)}</strong></span>
              </button>
            </div>

            {filterTaxType && (
              <button
                type="button"
                onClick={() => setFilterTaxType('')}
                className="text-[11px] text-slate-500 hover:text-slate-800 underline font-semibold"
              >
                Tampilkan Semua Pajak
              </button>
            )}
          </div>

          {/* Filter Bar */}
          <div className="print:hidden bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
              <div className="relative lg:col-span-2">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari uraian, no. bukti, no. pajak, NTPN..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <select
                  value={selectedMonth}
                  onChange={(e) => handleSelectMonth(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {monthOptions.map((m) => (
                    <option key={m.val} value={m.val}>
                      {m.val === 'ALL' ? 'Semua Bulan' : `Bulan ${m.label}`}
                    </option>
                  ))}
                  {selectedMonth === 'CUSTOM' && (
                    <option value="CUSTOM">Rentang Kustom</option>
                  )}
                </select>
              </div>

              <div>
                <select
                  value={filterTaxType}
                  onChange={(e) => setFilterTaxType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="">Semua Jenis Pajak</option>
                  <option value="PPN">PPN</option>
                  <option value="PPH 4">PPH 4 (Perencana / Pengawas)</option>
                  <option value="PPH 21">PPH 21 (Upah / Honor)</option>
                  <option value="PPH 22">PPH 22 (Material / Barang)</option>
                  <option value="PPH 23">PPH 23 (Sewa Alat / Jasa)</option>
                  <option value="Pajak Daerah">Pajak Daerah (Retribusi MBLB)</option>
                </select>
              </div>

              <div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="ALL">Semua Status Setoran</option>
                  <option value="SUDAH_SETOR">Sudah Disetor (NTPN / NTPD)</option>
                  <option value="BELUM_SETOR">Belum Disetor</option>
                </select>
              </div>

              <div className="flex items-center gap-1 text-xs">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setSelectedMonth(e.target.value || endDate ? 'CUSTOM' : 'ALL');
                  }}
                  className="w-1/2 px-2 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs"
                  title="Tanggal Awal"
                />
                <span>-</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setSelectedMonth(startDate || e.target.value ? 'CUSTOM' : 'ALL');
                  }}
                  className="w-1/2 px-2 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs"
                  title="Tanggal Akhir"
                />
              </div>
            </div>

            {/* Tempat & Tanggal Tanda Tangan Dokumen */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Tanda Tangan Dokumen:</span>
                </span>
                <input
                  type="text"
                  value={signingPlace}
                  onChange={(e) => setSigningPlace(e.target.value)}
                  placeholder="Tempat / Desa / Kota"
                  className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded text-xs w-40"
                />
                <input
                  type="date"
                  value={signingDate}
                  onChange={(e) => setSigningDate(e.target.value)}
                  className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded text-xs font-mono"
                />
              </div>
              <div className="text-[11px] text-slate-500">
                Menampilkan <strong>{filteredLedgerEntries.length}</strong> baris mutasi pembukuan pajak (format 10 kolom resmi)
              </div>
            </div>
          </div>

          {/* Printable Document Container (Format Buku Pembantu Pajak Resmi) */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 print:border-none print:shadow-none print:p-0">
            <TaxBookDocumentTable
              entries={filteredLedgerEntries}
              schoolProfile={schoolProfile}
              periodLabel={taxPeriodLabel}
              signingDate={signingDate}
              signingPlace={signingPlace}
              saldoAwalPeriode={saldoAwalPeriode}
              showKopSuratOnScreen={false}
              canEdit={currentRole !== 'VIEWER'}
              onEditEntry={handleOpenSetor}
            />
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: KALKULATOR PPH JASA PERENCANA (3%) & PENGAWAS (4%)
         ========================================================================= */}
      {activeTaxTab === 'KALKULATOR_PPH_JASA' && (
        <PphJasaCalculatorView />
      )}

      {/* =========================================================================
          TAB 3: KALKULATOR RETRIBUSI MBLB (KABUPATEN LOMBOK TENGAH)
         ========================================================================= */}
      {activeTaxTab === 'KALKULATOR_RETRIBUSI' && (
        <div className="space-y-6">
          {/* Location & Regulation Header Box */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1 rounded-md bg-emerald-100 text-emerald-800">
                    <Building2 className="w-4 h-4" />
                  </span>
                  <h2 className="text-base font-bold text-slate-900">
                    Kalkulator Pajak Retribusi MBLB (Galian C) · SDN 1 Medas
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perhitungan tarif pajak daerah sesuai lokasi sekolah di Dusun Bagu Dasan, Desa Bagu, Kec. Pringgarata, Kab. Lombok Tengah
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-900 border border-purple-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
                  <span>Tarif Pajak Daerah: 20%</span>
                </span>
              </div>
            </div>

            {/* Badges of Location & Legal References */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">Wilayah Satuan Pendidikan</span>
                <span className="font-bold text-slate-900 block">{schoolProfile.namaSekolah}</span>
                <span className="text-[11px] text-slate-600 block">{SDN_1_MEDAS_LOCATION_INFO.dusun}, {SDN_1_MEDAS_LOCATION_INFO.desa}</span>
                <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">Kec. Pringgarata · Kab. Lombok Tengah</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">Dasar Keputusan Gubernur NTB</span>
                <span className="font-bold text-emerald-900 block">Nomor 500.10.25.7-631 Th 2024</span>
                <span className="text-[11px] text-slate-600 block">Tanggal Berlaku: 3 Oktober 2024</span>
                <span className="text-[10px] text-purple-700 font-semibold mt-1 block">Harga Standar Patokan Resmi NTB</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">Tujuan Penyetoran Kas Daerah</span>
                <span className="font-bold text-slate-900 block">BAPENDA Kab. Lombok Tengah</span>
                <span className="text-[11px] text-slate-600 block">Bank NTB Syariah / Kode Billing SKPD</span>
                <span className="text-[10px] text-slate-500 block mt-1">Dipotong dari pembayaran rekanan</span>
              </div>
            </div>
          </div>

          {/* Interactive Calculator Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Input Form (7 cols) */}
            <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-5">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b pb-2">
                <Calculator className="w-4 h-4 text-emerald-700" />
                <span>1. Pilih Jenis Material & Masukkan Volume</span>
              </h3>

              {/* Quick Picks for Common School Materials */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  Pilihan Cepat Material Revitalisasi Sekolah (SDN 1 Medas):
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {MBLB_SCHOOL_MATERIALS.map((m) => {
                    const isSelected = calcMaterialId === m.id;
                    const res = calculateMblbRetribusi(m.id, 1, calcUse2024);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setCalcMaterialId(m.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          isSelected
                            ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                            : 'bg-slate-50 hover:bg-emerald-50 text-slate-800 border-slate-200 hover:border-emerald-300'
                        }`}
                      >
                        <div className="font-bold text-xs truncate" title={m.nama}>
                          {m.nama}
                        </div>
                        <div className={`text-[10px] mt-1 font-mono ${isSelected ? 'text-emerald-100' : 'text-slate-500'}`}>
                          Rp {res.tarifPerSatuan.toLocaleString('id-ID')}/{m.satuan}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Full Material Dropdown */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">
                  Atau Pilih dari Seluruh 44 Jenis Material MBLB:
                </label>
                <select
                  value={calcMaterialId}
                  onChange={(e) => setCalcMaterialId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <optgroup label="Material Umum Gedung Sekolah (Pasir, Batu, Tanah, Kerikil)">
                    {MBLB_SCHOOL_MATERIALS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nama} ({m.satuan}) - Standar: Rp {(m.hargaStandarSetelah ?? m.hargaStandarSebelum ?? 0).toLocaleString('id-ID')} - Pajak: Rp {((m.hargaStandarSetelah ?? m.hargaStandarSebelum ?? 0) * 0.2).toLocaleString('id-ID')}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Semua Material MBLB Lainnya">
                    {MBLB_MATERIALS.filter((m) => !m.isCommonForSchool).map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nama} ({m.satuan}) - Standar: Rp {(m.hargaStandarSetelah ?? m.hargaStandarSebelum ?? 0).toLocaleString('id-ID')}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* Volume & Unit Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Volume Pengadaan ({currentCalcResult.material?.satuan || 'm³'}):
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0.1}
                      step={0.5}
                      value={calcVolume}
                      onChange={(e) => setCalcVolume(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-base font-bold font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <span className="absolute right-3 top-3 text-xs font-semibold text-slate-400">
                      {currentCalcResult.material?.satuan || 'm³'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Regulasi SK Gubernur NTB:
                  </label>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setCalcUse2024(true)}
                      className={`flex-1 py-2 px-2.5 rounded-lg text-xs font-semibold border transition-all ${
                        calcUse2024
                          ? 'bg-emerald-100 text-emerald-950 border-emerald-400 shadow-2xs font-bold'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      SK 2024 (Terbaru)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCalcUse2024(false)}
                      className={`flex-1 py-2 px-2.5 rounded-lg text-xs font-semibold border transition-all ${
                        !calcUse2024
                          ? 'bg-emerald-100 text-emerald-950 border-emerald-400 shadow-2xs font-bold'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      SK 2018 (Lama)
                    </button>
                  </div>
                </div>
              </div>

              {/* Rit / Dump Truck Volume Converter Helper */}
              {currentCalcResult.material?.satuan === 'm3' && (
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Bantu Konversi dari Jumlah Truk / Rit:</span>
                    </span>
                    <span className="text-[11px] text-slate-500">Opsional</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="sm:col-span-2">
                      <select
                        value={calcSelectedRitId}
                        onChange={(e) => handleSelectRit(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      >
                        <option value="">-- Pilih Jenis Truk Pengiriman --</option>
                        {RIT_CONVERSION_OPTIONS.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-600 shrink-0">Jumlah Rit:</span>
                      <input
                        type="number"
                        min={1}
                        value={calcRitCount}
                        onChange={(e) => handleRitCountChange(parseInt(e.target.value, 10) || 1)}
                        className="w-16 px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Vendor & SPJ Document Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Penyedia / Rekanan Material:
                  </label>
                  <select
                    value={calcVendorId}
                    onChange={(e) => setCalcVendorId(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  >
                    {vendors.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.namaToko} ({v.namaPemilik})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Tanggal Perhitungan SPJ:
                  </label>
                  <input
                    type="date"
                    value={calcTanggal}
                    onChange={(e) => setCalcTanggal(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Calculated Results Card (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-gradient-to-br from-slate-900 to-emerald-950 text-white p-5 rounded-2xl shadow-xl border border-emerald-800/80 space-y-4">
                <div className="flex items-center justify-between border-b border-emerald-800/60 pb-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold block">
                      Hasil Perhitungan Pajak Retribusi
                    </span>
                    <h4 className="text-base font-bold text-white">
                      {currentCalcResult.material?.nama || 'Material MBLB'}
                    </h4>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Tarif 20%
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-white/10">
                    <span className="text-slate-300">Volume Material:</span>
                    <span className="font-mono font-bold text-white text-sm">
                      {calcVolume} {currentCalcResult.material?.satuan}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-white/10">
                    <span className="text-slate-300">Harga Standar Patokan NTB:</span>
                    <span className="font-mono text-emerald-200">
                      {formatRupiah(currentCalcResult.hargaStandarSatuan)} / {currentCalcResult.material?.satuan}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-white/10">
                    <span className="text-slate-300">Dasar Pengenaan Pajak (DPP):</span>
                    <span className="font-mono font-bold text-white">
                      {formatRupiah(currentCalcResult.dppNilai)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-white/10">
                    <span className="text-slate-300">Tarif Retribusi per Satuan:</span>
                    <span className="font-mono text-emerald-300 font-semibold">
                      {formatRupiah(currentCalcResult.tarifPerSatuan)} / {currentCalcResult.material?.satuan}
                    </span>
                  </div>

                  {/* Big Total */}
                  <div className="pt-2">
                    <span className="text-[11px] text-emerald-300 uppercase tracking-wider block font-semibold">
                      Nilai Pajak Retribusi yang Wajib Dipotong:
                    </span>
                    <div className="text-2xl sm:text-3xl font-mono font-extrabold text-white mt-1">
                      {formatRupiah(currentCalcResult.nilaiPajakRetribusi)}
                    </div>
                  </div>

                  {/* Formula Note */}
                  <div className="p-2.5 bg-black/30 rounded-xl border border-white/10 text-[11px] font-mono text-emerald-200/90 leading-relaxed">
                    {currentCalcResult.rumusPerhitungan}
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    onClick={handleAddToBasket}
                    className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambahkan ke Daftar Lembar Perhitungan</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleCopyFormula}
                      className="py-2 px-3 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 border border-white/10"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Rumus</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsPrintRetribusiOpen(true)}
                      className="py-2 px-3 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 border border-emerald-600 shadow-sm"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Cetak Lembar A4</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Multi-Material Basket / Draft Table for SPJ Document */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-700" />
                  <span>Daftar Pengadaan Material dalam Lembar Perhitungan SPJ</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Daftar material yang akan dicetak pada satu Lembar Perhitungan Retribusi MBLB resmi SDN 1 Medas
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPrintRetribusiOpen(true)}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg shadow-2xs transition-colors flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak Lembar Perhitungan ({basketItems.length} Material)</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200">
                <thead className="bg-slate-100 text-slate-800 font-semibold border-b">
                  <tr>
                    <th className="p-2.5 text-center w-8 border-r">No</th>
                    <th className="p-2.5 border-r">Jenis Material</th>
                    <th className="p-2.5 text-center w-14 border-r">Satuan</th>
                    <th className="p-2.5 text-right w-16 border-r">Volume</th>
                    <th className="p-2.5 text-right border-r">Harga Standar (Rp)</th>
                    <th className="p-2.5 text-right border-r">DPP (Rp)</th>
                    <th className="p-2.5 text-center w-14 border-r">Tarif</th>
                    <th className="p-2.5 text-right border-r">Tarif/Satuan (Rp)</th>
                    <th className="p-2.5 text-right border-r">Pajak Retribusi (Rp)</th>
                    <th className="p-2.5 border-r">Keterangan</th>
                    <th className="p-2.5 text-center w-12">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {basketItems.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="p-6 text-center text-slate-400">
                        Belum ada material yang ditambahkan ke lembar perhitungan. Gunakan form di atas untuk menambahkan.
                      </td>
                    </tr>
                  ) : (
                    basketItems.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2.5 text-center font-mono text-slate-500 border-r">{idx + 1}</td>
                        <td className="p-2.5 font-bold text-slate-900 border-r">{item.material.nama}</td>
                        <td className="p-2.5 text-center font-mono border-r">{item.material.satuan}</td>
                        <td className="p-2.5 text-right font-mono font-semibold border-r">{item.volume}</td>
                        <td className="p-2.5 text-right font-mono border-r">{formatRupiah(item.hargaStandar, false)}</td>
                        <td className="p-2.5 text-right font-mono border-r">{formatRupiah(item.dpp, false)}</td>
                        <td className="p-2.5 text-center font-mono font-semibold text-purple-900 border-r">{item.tarifPersen}%</td>
                        <td className="p-2.5 text-right font-mono border-r">{formatRupiah(item.tarifPerSatuan, false)}</td>
                        <td className="p-2.5 text-right font-mono font-bold text-emerald-900 border-r">
                          {formatRupiah(item.nilaiPajak)}
                        </td>
                        <td className="p-2.5 text-slate-600 border-r text-[11px]">{item.keterangan || '-'}</td>
                        <td className="p-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveBasketItem(idx)}
                            className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus dari lembar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {basketItems.length > 0 && (
                  <tfoot className="bg-slate-100 font-bold border-t-2 border-slate-300 text-slate-900">
                    <tr>
                      <td colSpan={5} className="p-2.5 text-right uppercase border-r">
                        Total DPP & Retribusi:
                      </td>
                      <td className="p-2.5 text-right font-mono border-r">
                        {formatRupiah(basketItems.reduce((acc, i) => acc + i.dpp, 0), false)}
                      </td>
                      <td colSpan={2} className="p-2.5 text-center border-r font-mono">20%</td>
                      <td className="p-2.5 text-right font-mono text-sm font-extrabold text-emerald-900 border-r">
                        {formatRupiah(basketItems.reduce((acc, i) => acc + i.nilaiPajak, 0))}
                      </td>
                      <td colSpan={2} className="p-2.5"></td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: KATALOG TARIF MATERIAL MBLB (44 JENIS MATERIAL NTB)
         ========================================================================= */}
      {activeTaxTab === 'KATALOG_MBLB' && (
        <div className="space-y-5">
          {/* Catalog Filter Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Cari jenis material (pasir, batu, tanah, kerikil)..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={catalogOnlySchool}
                  onChange={(e) => setCatalogOnlySchool(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span>Hanya Material Umum Revitalisasi Sekolah</span>
              </label>

              <button
                type="button"
                onClick={handleExportCatalogExcel}
                className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                <span>Unduh Excel</span>
              </button>
            </div>
          </div>

          {/* Regulation Basis Info Box */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 block">
                Dasar Hukum Tarif Pajak Mineral Bukan Logam dan Batuan (MBLB / PMBLDB):
              </span>
              <span>
                Keputusan Gubernur Nusa Tenggara Barat Nomor 500.10.25.7-631 Tahun 2024 (Berlaku sejak 3 Oktober 2024) dan Keputusan Gubernur NTB Nomor 031-97 Tahun 2018. Wilayah Kabupaten Lombok Tengah menerapkan tarif pajak daerah 20% dari nilai standar patokan resmi per satuan m³ atau Kg.
              </span>
            </div>
          </div>

          {/* Full 44 Material Catalog Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3 text-center w-10 border-r">No</th>
                    <th className="p-3 border-r">Jenis Material MBLB (Galian C)</th>
                    <th className="p-3 text-center w-16 border-r">Satuan</th>
                    <th className="p-3 text-right border-r">Harga Standar SK 2024 (Rp)</th>
                    <th className="p-3 text-right border-r text-purple-900">Tarif Pajak 20% (Rp)</th>
                    <th className="p-3 text-right border-r text-slate-500">Standar SK 2018 (Rp)</th>
                    <th className="p-3 text-right border-r text-slate-500">Tarif Lama 20% (Rp)</th>
                    <th className="p-3 border-r">Keterangan / Penggunaan</th>
                    <th className="p-3 text-center w-28">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCatalog.map((m) => (
                    <tr
                      key={m.id}
                      className={`hover:bg-slate-50 transition-colors ${
                        m.isCommonForSchool ? 'bg-emerald-50/20' : ''
                      }`}
                    >
                      <td className="p-2.5 text-center font-mono text-slate-500 border-r">{m.no}</td>
                      <td className="p-2.5 font-bold text-slate-900 border-r">
                        <div className="flex items-center gap-1.5">
                          {m.isCommonForSchool && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                              Sekolah
                            </span>
                          )}
                          <span>{m.nama}</span>
                        </div>
                      </td>
                      <td className="p-2.5 text-center font-mono font-medium border-r">{m.satuan}</td>
                      <td className="p-2.5 text-right font-mono font-semibold text-slate-900 border-r">
                        {m.hargaStandarSetelah !== null ? formatRupiah(m.hargaStandarSetelah, false) : '-'}
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold text-purple-900 border-r">
                        {m.tarifSetelah !== null ? formatRupiah(m.tarifSetelah, false) : '-'}
                      </td>
                      <td className="p-2.5 text-right font-mono text-slate-500 border-r">
                        {m.hargaStandarSebelum !== null ? formatRupiah(m.hargaStandarSebelum, false) : '-'}
                      </td>
                      <td className="p-2.5 text-right font-mono text-slate-500 border-r">
                        {m.tarifSebelum !== null ? formatRupiah(m.tarifSebelum, false) : '-'}
                      </td>
                      <td className="p-2.5 text-[11px] text-slate-600 border-r">
                        {m.keterangan || (m.isCommonForSchool ? 'Bahan konstruksi revitalisasi' : '-')}
                      </td>
                      <td className="p-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => handlePickFromCatalog(m.id)}
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-700 hover:text-white text-emerald-900 border border-emerald-300 rounded font-semibold text-[11px] transition-colors inline-flex items-center gap-1"
                          title="Hitung material ini di Kalkulator"
                        >
                          <Calculator className="w-3 h-3" />
                          <span>Hitung</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal Input Bukti Pajak & Bukti Setor (NTPN / NTPD / Faktur / Bukti Potong) */}
      {editingEntry && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-5 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Landmark className="w-4 h-4 text-emerald-700" />
                <span>Kelola Bukti Pajak & Setoran ({editingEntry.jenisPajak})</span>
              </h3>
              <button
                onClick={() => setEditingEntry(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg text-xs space-y-1.5 border border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-500">Jenis Pajak:</span>
                <span className="font-bold text-slate-900">{editingEntry.rawJenisPajakNama}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Nilai Pajak:</span>
                <span className="font-mono font-bold text-amber-800">
                  {formatRupiah(editingEntry.nilaiPajak)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Penyedia:</span>
                <span className="text-slate-800 truncate max-w-[240px]">{editingEntry.namaVendor}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">No. Bukti Transaksi:</span>
                <span className="font-mono text-slate-800">{editingEntry.noBuktiTransaksi}</span>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              {/* Dokumen Bukti Potong / Pungut / Faktur */}
              <div className="p-3 bg-amber-50/50 rounded-lg border border-amber-200 space-y-2.5">
                <div className="font-bold text-amber-950 text-[11px] uppercase tracking-wider">
                  1. Bukti Pemotongan / Pemungutan Pajak
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Jenis Bukti Pajak</label>
                    <select
                      value={jenisBuktiPotongInput}
                      onChange={(e) => setJenisBuktiPotongInput(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    >
                      <option value="Bukti Potong">Bukti Potong</option>
                      <option value="Faktur Pajak">Faktur Pajak</option>
                      <option value="Bukti Pungut">Bukti Pungut</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Nomor Bukti Pajak</label>
                    <input
                      type="text"
                      value={nomorBuktiPotongInput}
                      onChange={(e) => setNomorBuktiPotongInput(e.target.value)}
                      placeholder="Contoh: BP21-2607-0001 / 040026..."
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Dokumen Setoran (NTPN / NTPD) */}
              <div className="p-3 bg-emerald-50/50 rounded-lg border border-emerald-200 space-y-2.5">
                <div className="font-bold text-emerald-950 text-[11px] uppercase tracking-wider">
                  2. Bukti Setoran Pajak ({editingEntry.jenisPajak === 'Pajak Daerah' ? 'NTPD' : 'NTPN'})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      Nomor {editingEntry.jenisPajak === 'Pajak Daerah' ? 'NTPD / SKPD' : 'NTPN'}
                    </label>
                    <input
                      type="text"
                      value={ntpnInput}
                      onChange={(e) => setNtpnInput(e.target.value)}
                      placeholder="Contoh: A4C123B1612DD272"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">No. Bukti Transaksi Setor</label>
                    <input
                      type="text"
                      value={noBuktiSetorTrxInput}
                      onChange={(e) => setNoBuktiSetorTrxInput(e.target.value)}
                      placeholder="Contoh: BPN-07-001"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-slate-500">
                  Kosongkan Nomor NTPN/NTPD jika pajak belum disetor. Mengisi NTPN/NTPD otomatis membuat baris Pengeluaran pada Buku Pembantu Pajak.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Tanggal Setoran</label>
                  <input
                    type="date"
                    value={tglSetorInput}
                    onChange={(e) => setTglSetorInput(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Sumber Kas Pembayaran Pajak</label>
                  <select
                    value={metodeSetorInput}
                    onChange={(e) => setMetodeSetorInput(e.target.value as 'AUTO' | 'TUNAI' | 'BANK')}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none font-semibold"
                  >
                    <option value="AUTO">
                      Ikuti Sistem ({taxPaymentSource === 'BANK' ? 'Kas Bank' : 'Kas Tunai Bendahara'})
                    </option>
                    <option value="TUNAI">
                      Kas Tunai Bendahara (Tersedia: {formatRupiah(kasSummary.saldoTunai)})
                    </option>
                    <option value="BANK">
                      Kas Bank / Transfer (Saldo: {formatRupiah(kasSummary.saldoBank)})
                    </option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-semibold mb-1">Keterangan / Tempat Penyetoran</label>
                  <input
                    type="text"
                    value={ketSetorInput}
                    onChange={(e) => setKetSetorInput(e.target.value)}
                    placeholder="Tunai via Teller Bank Persepsi / Kantor Pos / Bank NTB Syariah"
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setEditingEntry(null)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveSetor}
                className="px-4 py-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg shadow-sm"
              >
                Simpan Perubahan Pajak
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Cetak Lembar Perhitungan Pajak Retribusi MBLB (A4) */}
      <PrintRetribusiSheetModal
        isOpen={isPrintRetribusiOpen}
        onClose={() => setIsPrintRetribusiOpen(false)}
        schoolProfile={schoolProfile}
        calcItems={basketItems.length > 0 ? basketItems : [
          {
            material: currentCalcResult.material || MBLB_MATERIALS[0],
            volume: calcVolume,
            hargaStandar: currentCalcResult.hargaStandarSatuan,
            tarifPersen: 20,
            tarifPerSatuan: currentCalcResult.tarifPerSatuan,
            dpp: currentCalcResult.dppNilai,
            nilaiPajak: currentCalcResult.nilaiPajakRetribusi,
            keterangan: currentCalcResult.material?.keterangan,
          },
        ]}
        selectedVendor={calcSelectedVendor}
        nomorBukti={calcNomorBukti}
        tanggalDokumen={calcTanggal}
        uraianKegiatan={`Pengadaan Bahan Material Galian Revitalisasi ${schoolProfile.namaSekolah}`}
      />
    </div>
  );
};
