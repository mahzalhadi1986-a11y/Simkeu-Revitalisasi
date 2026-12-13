import * as XLSX from 'xlsx';
import { Transaction, Vendor, TaxSetting, ExpenseType, ActivityProject, FundSource, KasMovement, LedgerEntry, SchoolProfile } from '../types';
import { formatDateShort, formatDateIndo, formatDateBastNarrative, formatPemda, formatDateDdMmYy } from './formatters';
import { generateBkuEntries, generateBankEntries, generateCashEntries, generateTaxBookEntries, TaxBookEntry, BkuTaxReconciliationSummary } from './ledgerGenerator';
import { MBLB_MATERIALS } from '../data/mblbLombokTengah';

export function exportFullExcel(
  transactions: Transaction[],
  vendors: Vendor[],
  taxSettings: TaxSetting[],
  schoolName: string,
  kasMovements: KasMovement[] = []
) {
  const wb = XLSX.utils.book_new();

  // 1. Buku Kas Umum (BKU) - Format Resmi 7 Kolom
  const bkuEntries = generateBkuEntries(transactions, kasMovements);
  const bkuData = bkuEntries.map((b, idx) => ({
    No: idx + 1,
    Tanggal: formatDateDdMmYy(b.tanggal),
    Uraian: b.uraian,
    'No. Bukti': b.uraian.toLowerCase().includes('pindah') ? '-' : b.nomorBukti,
    'Penerimaan (Rp)': b.penerimaan > 0 ? b.penerimaan : '',
    'Pengeluaran (Rp)': b.pengeluaran > 0 ? b.pengeluaran : '',
    'Saldo (Rp)': b.saldo,
  }));
  const wsBku = XLSX.utils.json_to_sheet(bkuData);
  XLSX.utils.book_append_sheet(wb, wsBku, 'Buku Kas Umum (BKU)');

  // 2. Buku Pembantu Bank
  const bankEntries = generateBankEntries(transactions, kasMovements);
  const bankData = bankEntries.map((b, idx) => ({
    No: idx + 1,
    Tanggal: formatDateShort(b.tanggal),
    'No. Bukti / Slip': b.nomorBukti,
    'Uraian Transaksi': b.uraian,
    'Penerimaan (Debet) Rp': b.penerimaan,
    'Pengeluaran (Kredit) Rp': b.pengeluaran,
    'Saldo Bank Rp': b.saldo,
  }));
  const wsBank = XLSX.utils.json_to_sheet(bankData);
  XLSX.utils.book_append_sheet(wb, wsBank, 'Buku Pembantu Bank');

  // 3. Buku Kas Tunai
  const cashEntries = generateCashEntries(transactions, kasMovements);
  const cashData = cashEntries.map((c, idx) => ({
    No: idx + 1,
    Tanggal: formatDateShort(c.tanggal),
    'No. Bukti': c.nomorBukti,
    'Uraian Kas Tunai': c.uraian,
    'Penerimaan (Debet) Rp': c.penerimaan,
    'Pengeluaran (Kredit) Rp': c.pengeluaran,
    'Saldo Kas Tunai Rp': c.saldo,
  }));
  const wsCash = XLSX.utils.json_to_sheet(cashData);
  XLSX.utils.book_append_sheet(wb, wsCash, 'Buku Kas Tunai');

  // 4. Transaksi Belanja
  const trxData = transactions.map((t, idx) => ({
    No: idx + 1,
    'Nomor Transaksi': t.nomorTransaksi,
    'Nomor Bukti': t.nomorBukti,
    'Nomor Kwitansi': t.nomorKwitansi,
    'Nomor BAST': t.nomorBast || '-',
    'Nomor Faktur/Nota': t.nomorFakturNota || '-',
    Tanggal: formatDateShort(t.tanggalTransaksi),
    'Nama Penyedia': t.namaVendor,
    'NPWP/NIK': t.npwpNikVendor || '-',
    'Jenis Belanja': t.namaJenisBelanja,
    Kegiatan: t.namaKegiatan,
    'Sumber Dana': t.namaSumberDana,
    'Uraian Belanja': t.uraianBelanja,
    'Total Bruto (Rp)': t.totalBruto,
    'Total Pajak (Rp)': t.totalPajak,
    'Total Netto (Rp)': t.totalNetto,
    'Metode Bayar': t.metodePembayaran,
    'Status Dokumen': t.statusDokumen,
    Keterangan: t.keterangan || '-',
  }));
  const wsTrx = XLSX.utils.json_to_sheet(trxData);
  XLSX.utils.book_append_sheet(wb, wsTrx, 'Transaksi Belanja');

  // 2. Detail Belanja (Item per transaksi)
  const itemData: any[] = [];
  let itemCounter = 1;
  transactions.forEach((t) => {
    t.items.forEach((item) => {
      itemData.push({
        No: itemCounter++,
        'Nomor Transaksi': t.nomorTransaksi,
        'Nomor Bukti': t.nomorBukti,
        Tanggal: formatDateShort(t.tanggalTransaksi),
        Penyedia: t.namaVendor,
        'Uraian Item': item.uraian,
        Volume: item.volume,
        Satuan: item.satuan,
        'Harga Satuan (Rp)': item.hargaSatuan,
        'Jumlah (Rp)': item.jumlah,
      });
    });
  });
  const wsItems = XLSX.utils.json_to_sheet(itemData);
  XLSX.utils.book_append_sheet(wb, wsItems, 'Detail Belanja');

  // 3. Buku Pajak (Format Buku Pembantu Pajak Resmi 10 Kolom)
  const taxLedgerRows = generateTaxBookEntries(transactions);
  const taxData = taxLedgerRows.map((row, idx) => ({
    No: idx + 1,
    'Tanggal Transaksi': formatDateDdMmYy(row.tanggal),
    'Uraian Transaksi': row.uraianTransaksi,
    'No. Bukti Transaksi': row.noBuktiTransaksi,
    'Jenis Bukti Pajak': row.jenisBuktiPajak,
    'Nomor Bukti Pajak': row.nomorBuktiPajak,
    'Jenis Pajak': row.jenisPajak,
    'Penerimaan (Rp)': row.rowType === 'PUNGUT_POTONG' ? row.penerimaan : '',
    'Pengeluaran (Rp)': row.rowType === 'SETOR' ? row.pengeluaran : '',
    'Saldo (Rp)': row.saldo,
  }));
  const wsTax = XLSX.utils.json_to_sheet(taxData);
  XLSX.utils.book_append_sheet(wb, wsTax, 'Buku Pajak');

  // 4. Rekap Belanja
  const rekapData = transactions.map((t, idx) => ({
    No: idx + 1,
    Tanggal: formatDateShort(t.tanggalTransaksi),
    'Nomor Bukti': t.nomorBukti,
    Penyedia: t.namaVendor,
    'Uraian Belanja': t.uraianBelanja,
    'Jenis Belanja': t.namaJenisBelanja,
    'Nilai Bruto (Rp)': t.totalBruto,
    'Nilai Pajak (Rp)': t.totalPajak,
    'Nilai Netto (Rp)': t.totalNetto,
    'Status Berkas': t.statusDokumen,
  }));
  const wsRekap = XLSX.utils.json_to_sheet(rekapData);
  XLSX.utils.book_append_sheet(wb, wsRekap, 'Rekap Belanja');

  // 5. Penyedia
  const vendorData = vendors.map((v, idx) => ({
    No: idx + 1,
    'ID Penyedia': v.id,
    'Nama Toko/Penyedia': v.namaToko,
    'Nama Pemilik': v.namaPemilik,
    'NPWP/NIK': v.npwpNik,
    NITKU: v.nitku || '-',
    Alamat: v.alamat,
    'Nomor HP': v.noHp,
    Bank: v.namaBank || '-',
    'Nomor Rekening': v.noRekening || '-',
    Keterangan: v.keterangan || '-',
  }));
  const wsVendors = XLSX.utils.json_to_sheet(vendorData);
  XLSX.utils.book_append_sheet(wb, wsVendors, 'Penyedia');

  // 6. Pengaturan Pajak
  const taxSettingData = taxSettings.map((ts, idx) => ({
    No: idx + 1,
    'Kode Pajak': ts.kodePajak,
    'Nama Pajak': ts.namaPajak,
    'Dasar Pengenaan': ts.dasarPengenaan,
    'Tarif (%)': ts.tarifPersen,
    'Sifat Pajak': ts.sifatPajak,
    Status: ts.statusAktif ? 'Aktif' : 'Non-Aktif',
    Keterangan: ts.keterangan,
  }));
  const wsTaxSettings = XLSX.utils.json_to_sheet(taxSettingData);
  XLSX.utils.book_append_sheet(wb, wsTaxSettings, 'Pengaturan Pajak');

  // 7. Tarif Pajak Retribusi MBLB Kab. Lombok Tengah (SK Gub NTB 2024)
  const mblbData = MBLB_MATERIALS.map((m) => ({
    No: m.no,
    'Jenis Material MBLB (Galian C)': m.nama,
    Satuan: m.satuan,
    'Harga Standar SK 2024 (Rp)': m.hargaStandarSetelah ?? '-',
    'Tarif Retribusi 20% SK 2024 (Rp)': m.tarifSetelah ?? '-',
    'Harga Standar SK 2018 (Rp)': m.hargaStandarSebelum ?? '-',
    'Tarif Retribusi 20% SK 2018 (Rp)': m.tarifSebelum ?? '-',
    'Material Revitalisasi Sekolah': m.isCommonForSchool ? 'Ya' : 'Tidak',
    'Dasar Regulasi': 'SK Gubernur NTB No. 500.10.25.7-631 Th 2024',
    Keterangan: m.keterangan || '-',
  }));
  const wsMblb = XLSX.utils.json_to_sheet(mblbData);
  XLSX.utils.book_append_sheet(wb, wsMblb, 'Tarif MBLB Lombok Tengah');

  const fileName = `SIMKEU_${schoolName.replace(/[^a-zA-Z0-9]/g, '_')}_2026.xlsx`;
  XLSX.writeFile(wb, fileName);
}

export function downloadImportTemplate() {
  const wb = XLSX.utils.book_new();
  const sampleData = [
    {
      'Tanggal (YYYY-MM-DD)': '2026-03-10',
      'Nomor Bukti': 'BKU-001/REV/2026',
      'Nama Penyedia': 'UD Sumber Bangunan',
      'NPWP/NIK': '01.234.567.8-901.000',
      'Uraian Belanja': 'Pembelian Semen Portland untuk Plesteran Dinding',
      'Jenis Belanja': 'Material bangunan',
      Volume: 40,
      Satuan: 'sak',
      'Harga Satuan': 75000,
      'Jenis Pajak': 'PPh 22',
      'Tarif Pajak (%)': 1.5,
    },
    {
      'Tanggal (YYYY-MM-DD)': '2026-03-15',
      'Nomor Bukti': 'BKU-002/REV/2026',
      'Nama Penyedia': 'Toko Pasir Berkah',
      'NPWP/NIK': '3201234567890001',
      'Uraian Belanja': 'Pengadaan Pasir Pasang 2 Dump Truk',
      'Jenis Belanja': 'Material bangunan',
      Volume: 2,
      Satuan: 'rit',
      'Harga Satuan': 950000,
      'Jenis Pajak': 'Tanpa Pajak',
      'Tarif Pajak (%)': 0,
    },
  ];

  const ws = XLSX.utils.json_to_sheet(sampleData);
  XLSX.utils.book_append_sheet(wb, ws, 'Template Transaksi');
  XLSX.writeFile(wb, 'Template_Import_Transaksi_SDN1Medas.xlsx');
}

export interface ImportParsedRow {
  rowNumber: number;
  tanggal: string;
  nomorBukti: string;
  namaPenyedia: string;
  npwpNik: string;
  uraian: string;
  jenisBelanja: string;
  volume: number;
  satuan: string;
  hargaSatuan: number;
  jenisPajak: string;
  tarifPajak: number;
  bruto: number;
  isValid: boolean;
  errors: string[];
}

export function parseAndValidateImport(
  fileBuffer: ArrayBuffer,
  existingNomorBuktiList: string[]
): {
  success: boolean;
  rows: ImportParsedRow[];
  validCount: number;
  invalidCount: number;
} {
  const wb = XLSX.read(fileBuffer, { type: 'array' });
  const firstSheetName = wb.SheetNames[0];
  const sheet = wb.Sheets[firstSheetName];
  const rawRows: any[] = XLSX.utils.sheet_to_json(sheet);

  const seenNomorBuktiInFile = new Set<string>();
  const parsedRows: ImportParsedRow[] = [];
  let validCount = 0;
  let invalidCount = 0;

  rawRows.forEach((row, idx) => {
    const rowNum = idx + 2; // header is row 1
    const errors: string[] = [];

    // Fields can be matched flexibly
    const tanggalRaw = row['Tanggal (YYYY-MM-DD)'] || row['Tanggal'] || row['tanggal'] || '';
    const nomorBukti = String(row['Nomor Bukti'] || row['nomor bukti'] || row['No Bukti'] || '').trim();
    const namaPenyedia = String(row['Nama Penyedia'] || row['Penyedia'] || row['Toko'] || '').trim();
    const npwpNik = String(row['NPWP/NIK'] || row['NPWP'] || row['NIK'] || '').trim();
    const uraian = String(row['Uraian Belanja'] || row['Uraian'] || row['uraian'] || '').trim();
    const jenisBelanja = String(row['Jenis Belanja'] || row['jenis belanja'] || 'Material bangunan').trim();
    
    const volume = parseFloat(row['Volume'] || row['volume'] || row['Jumlah'] || 1);
    const satuan = String(row['Satuan'] || row['satuan'] || 'unit').trim();
    const hargaSatuan = parseFloat(row['Harga Satuan'] || row['harga satuan'] || row['Harga'] || 0);

    const jenisPajak = String(row['Jenis Pajak'] || row['jenis pajak'] || 'Tanpa Pajak').trim();
    const tarifPajak = parseFloat(row['Tarif Pajak (%)'] || row['Tarif Pajak'] || row['tarif'] || 0);

    // Validations
    if (!tanggalRaw) {
      errors.push('Tanggal wajib diisi');
    }
    if (!nomorBukti) {
      errors.push('Nomor Bukti wajib diisi');
    } else {
      if (existingNomorBuktiList.includes(nomorBukti)) {
        errors.push(`Nomor Bukti "${nomorBukti}" sudah ada dalam sistem`);
      }
      if (seenNomorBuktiInFile.has(nomorBukti)) {
        errors.push(`Nomor Bukti "${nomorBukti}" duplikat dalam file import`);
      }
      seenNomorBuktiInFile.add(nomorBukti);
    }

    if (!namaPenyedia) {
      errors.push('Nama Penyedia wajib diisi');
    }
    if (!uraian) {
      errors.push('Uraian belanja wajib diisi');
    }
    if (isNaN(volume) || volume <= 0) {
      errors.push('Volume harus angka positif lebih dari 0');
    }
    if (isNaN(hargaSatuan) || hargaSatuan <= 0) {
      errors.push('Harga satuan harus angka positif lebih dari 0');
    }

    const bruto = (!isNaN(volume) && !isNaN(hargaSatuan)) ? volume * hargaSatuan : 0;
    const isValid = errors.length === 0;

    if (isValid) {
      validCount++;
    } else {
      invalidCount++;
    }

    parsedRows.push({
      rowNumber: rowNum,
      tanggal: String(tanggalRaw).trim(),
      nomorBukti,
      namaPenyedia,
      npwpNik,
      uraian,
      jenisBelanja,
      volume: isNaN(volume) ? 1 : volume,
      satuan: satuan || 'unit',
      hargaSatuan: isNaN(hargaSatuan) ? 0 : hargaSatuan,
      jenisPajak,
      tarifPajak: isNaN(tarifPajak) ? 0 : tarifPajak,
      bruto,
      isValid,
      errors,
    });
  });

  return {
    success: true,
    rows: parsedRows,
    validCount,
    invalidCount,
  };
}

export interface FormattedBkuExcelParams {
  entries: LedgerEntry[];
  saldoAwalBulan?: number;
  selectedMonth?: string;
  selectedMonthLabel?: string;
  startDate?: string;
  endDate?: string;
  schoolProfile: SchoolProfile;
  printDate?: string;
  printPlace?: string;
  summary: {
    totalPenerimaan: number;
    totalPengeluaran: number;
    saldoBku: number;
    saldoBank: number;
    saldoTunai: number;
  };
  taxSummary?: BkuTaxReconciliationSummary;
}

/**
 * Ekspor Buku Kas Umum (BKU) ke format Excel (.xlsx) sesuai tata letak resmi PDF "form BKU final":
 * - Judul BUKU KAS UMUM & Periode Bulan/Rentang Tanggal
 * - Tabel 7 Kolom: No | Tanggal (dd/mm/yy) | Uraian | No. Bukti | Penerimaan (Rp) | Pengeluaran (Rp) | Saldo (Rp)
 * - Baris Total Kumulatif (Penerimaan, Pengeluaran, Saldo Akhir)
 * - Berita Acara Penutupan Kas (Saldo BKU, Saldo Bank, Saldo Pembantu Kas Tunai, Perbedaan)
 * - Rekapitulasi pajak (Buku Pembantu Pajak) & Catatan
 * - Tanda Tangan Resmi 3 Pihak (Kepala Sekolah | Mengetahui Ketua P2SP | Bendahara)
 */
export function exportBkuFormattedExcel(params: FormattedBkuExcelParams): void {
  const {
    entries,
    saldoAwalBulan = 0,
    selectedMonth = 'ALL',
    selectedMonthLabel = 'Semua Bulan',
    startDate = '',
    endDate = '',
    schoolProfile,
    printDate = new Date().toISOString().slice(0, 10),
    printPlace = schoolProfile.desaKelurahan?.split(',')[0]?.trim() || 'Lombok Tengah',
    summary,
    taxSummary = { saldoAwalPajak: 0, pajakDipungut: 0, pajakDisetor: 0, pajakBelumDisetor: 0 },
  } = params;

  const wb = XLSX.utils.book_new();
  const aoa: any[][] = [];
  const merges: XLSX.Range[] = [];

  const addFullWidthRow = (text: string) => {
    const rowIdx = aoa.length;
    aoa.push([text, '', '', '', '', '', '']);
    merges.push({ s: { r: rowIdx, c: 0 }, e: { r: rowIdx, c: 6 } });
  };

  // 1. JUDUL RESMI BKU & PERIODE
  addFullWidthRow('BUKU KAS UMUM');
  const cleanMonth = selectedMonthLabel.replace(/\s+\d{4}$/, '').replace(/^Bulan\s+/i, '');
  const hasCustomRange = Boolean(startDate || endDate);
  let titlePeriod = `Tahun Anggaran ${schoolProfile.tahunAnggaran || '2026'}`;
  if (selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM') {
    titlePeriod = `Bulan ${cleanMonth} ${schoolProfile.tahunAnggaran || '2026'}`;
  } else if (hasCustomRange) {
    if (startDate && endDate) {
      titlePeriod = `Periode ${formatDateIndo(startDate)} s/d ${formatDateIndo(endDate)}`;
    } else if (startDate) {
      titlePeriod = `Periode Mulai ${formatDateIndo(startDate)}`;
    } else if (endDate) {
      titlePeriod = `Periode s/d ${formatDateIndo(endDate)}`;
    }
  }
  addFullWidthRow(titlePeriod);
  aoa.push(['', '', '', '', '', '', '']);

  // 2. HEADER TABEL BKU (7 KOLOM SESUAI PDF FINAL)
  const headerRowIdx = aoa.length;
  aoa.push([
    'No',
    'Tanggal',
    'Uraian',
    'No. Bukti',
    'Penerimaan (Rp)',
    'Pengeluaran (Rp)',
    'Saldo (Rp)',
  ]);

  // 3. BARIS SALDO AWAL (PINDAHAN) JIKA FILTER PERIODE AKTIF & NON-NOL
  const showOpening = (selectedMonth !== 'ALL' || hasCustomRange) && saldoAwalBulan !== 0;
  if (showOpening) {
    const y = parseInt(String(schoolProfile.tahunAnggaran || '2026'), 10) || 2026;
    const m = selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM' ? parseInt(selectedMonth, 10) || 1 : 1;
    const startRefDate = startDate || `${y}-${String(m).padStart(2, '0')}-01`;
    const openingLabel =
      selectedMonth !== 'ALL' && selectedMonth !== 'CUSTOM'
        ? `Saldo Kas Awal Bulan ${cleanMonth} (Pindahan)`
        : `Saldo Kas Awal Periode ${formatDateShort(startRefDate)} (Pindahan)`;
    aoa.push([
      '-',
      formatDateDdMmYy(startRefDate),
      openingLabel,
      '-',
      saldoAwalBulan > 0 ? saldoAwalBulan : '',
      saldoAwalBulan < 0 ? Math.abs(saldoAwalBulan) : '',
      saldoAwalBulan,
    ]);
  }

  // 4. BARIS TRANSAKSI MUTASI BKU
  let totalPenerimaanSheet = showOpening && saldoAwalBulan > 0 ? saldoAwalBulan : 0;
  let totalPengeluaranSheet = showOpening && saldoAwalBulan < 0 ? Math.abs(saldoAwalBulan) : 0;

  entries.forEach((item, idx) => {
    const isPindahan = item.uraian.toLowerCase().includes('pindah');
    const noBukti = isPindahan ? '-' : item.nomorBukti || '-';
    if (item.penerimaan > 0) totalPenerimaanSheet += item.penerimaan;
    if (item.pengeluaran > 0) totalPengeluaranSheet += item.pengeluaran;

    aoa.push([
      idx + 1,
      formatDateDdMmYy(item.tanggal),
      item.uraian,
      noBukti,
      item.penerimaan > 0 ? item.penerimaan : '',
      item.pengeluaran > 0 ? item.pengeluaran : '',
      item.saldo,
    ]);
  });

  // 5. BARIS TOTAL
  const totalRowIdx = aoa.length;
  aoa.push([
    '',
    '',
    '',
    'Total',
    totalPenerimaanSheet,
    totalPengeluaranSheet,
    summary.saldoBku,
  ]);

  // 6. BERITA ACARA PENUTUPAN BKU & POSISI BUKU (REKONSILIASI KAS)
  aoa.push(['', '', '', '', '', '', '']);
  aoa.push(['', '', '', '', '', '', '']);

  const dateNarrative = formatDateBastNarrative(printDate);
  const narrativeText = `Pada hari ini ${dateNarrative.hari}, tanggal ${dateNarrative.tanggal} ${dateNarrative.bulan} ${dateNarrative.tahun}, Buku Kas Umum ditutup dengan keadaan/posisi buku sebagai berikut:`;
  addFullWidthRow(narrativeText);

  const baStartIdx = aoa.length;
  const baRow1 = aoa.length;
  aoa.push(['Saldo Buku Kas Umum', '', '', '', '', '', summary.saldoBku]);
  merges.push({ s: { r: baRow1, c: 0 }, e: { r: baRow1, c: 5 } });

  const baRow2 = aoa.length;
  aoa.push(['Terdiri dari', '', '', '', '', '', '']);
  merges.push({ s: { r: baRow2, c: 0 }, e: { r: baRow2, c: 5 } });

  const baRow3 = aoa.length;
  aoa.push(['1. Saldo Bank', '', '', '', '', summary.saldoBank, '']);
  merges.push({ s: { r: baRow3, c: 0 }, e: { r: baRow3, c: 4 } });

  const baRow4 = aoa.length;
  aoa.push(['2. Saldo Pembantu Kas Tunai', '', '', '', '', summary.saldoTunai, '']);
  merges.push({ s: { r: baRow4, c: 0 }, e: { r: baRow4, c: 4 } });

  const totalFisik = summary.saldoBank + summary.saldoTunai;
  const baRow5 = aoa.length;
  aoa.push(['', '', '', '', '', '', totalFisik]);
  merges.push({ s: { r: baRow5, c: 0 }, e: { r: baRow5, c: 3 } });
  merges.push({ s: { r: baRow5, c: 4 }, e: { r: baRow5, c: 5 } });

  const selisih = Math.abs(summary.saldoBku - totalFisik);
  const baRow6 = aoa.length;
  aoa.push(['', '', '', '', 'Perbedaan', '', selisih > 0 ? selisih : '-']);
  merges.push({ s: { r: baRow6, c: 0 }, e: { r: baRow6, c: 3 } });
  merges.push({ s: { r: baRow6, c: 4 }, e: { r: baRow6, c: 5 } });

  // 7. REKAPITULASI PAJAK (BUKU PEMBANTU PAJAK)
  aoa.push(['', '', '', '', '', '', '']);
  addFullWidthRow('Rekapitulasi pajak (Buku Pembantu Pajak):');

  const taxRow1 = aoa.length;
  aoa.push(['Pajak dipungut/dipotong (termasuk saldo awal)', '', '', '', '', '', taxSummary.pajakDipungut]);
  merges.push({ s: { r: taxRow1, c: 0 }, e: { r: taxRow1, c: 5 } });

  const taxRow2 = aoa.length;
  aoa.push(['Pajak disetor', '', '', '', '', '', taxSummary.pajakDisetor]);
  merges.push({ s: { r: taxRow2, c: 0 }, e: { r: taxRow2, c: 5 } });

  const taxRow3 = aoa.length;
  aoa.push(['Pajak belum disetor (termasuk dalam saldo BKU)', '', '', '', '', '', taxSummary.pajakBelumDisetor]);
  merges.push({ s: { r: taxRow3, c: 0 }, e: { r: taxRow3, c: 5 } });

  addFullWidthRow(
    'Catatan: pajak yang belum disetor masih berada di rekening bank/kas tunai dan wajib disetor pada bulan berikutnya.'
  );

  // 8. TANDA TANGAN RESMI 3 PIHAK (KEPALA SEKOLAH | KETUA P2SP | BENDAHARA)
  aoa.push(['', '', '', '', '', '', '']);
  aoa.push(['', '', '', '', '', '', '']);

  const ttdDateRow = aoa.length;
  aoa.push(['', '', '', `${printPlace}, ${formatDateIndo(printDate)}`, '', '', '']);
  merges.push({ s: { r: ttdDateRow, c: 3 }, e: { r: ttdDateRow, c: 4 } });

  const ttdKnowRow = aoa.length;
  aoa.push(['', '', '', 'Mengetahui,', '', '', '']);
  merges.push({ s: { r: ttdKnowRow, c: 3 }, e: { r: ttdKnowRow, c: 4 } });

  const ttdRoleRow = aoa.length;
  aoa.push([
    '',
    `Kepala ${schoolProfile.namaSekolah}`,
    '',
    'Ketua P2SP',
    '',
    'Bendahara',
    '',
  ]);
  merges.push({ s: { r: ttdRoleRow, c: 1 }, e: { r: ttdRoleRow, c: 2 } });
  merges.push({ s: { r: ttdRoleRow, c: 3 }, e: { r: ttdRoleRow, c: 4 } });
  merges.push({ s: { r: ttdRoleRow, c: 5 }, e: { r: ttdRoleRow, c: 6 } });

  aoa.push(['', '', '', '', '', '', '']);
  aoa.push(['', '', '', '', '', '', '']);
  aoa.push(['', '', '', '', '', '', '']);

  const ttdNameRow = aoa.length;
  aoa.push([
    '',
    schoolProfile.namaKepalaSekolah,
    '',
    schoolProfile.namaKetuaP2sp || 'Lalu Dedi Kurniawan',
    '',
    schoolProfile.namaBendahara,
    '',
  ]);
  merges.push({ s: { r: ttdNameRow, c: 1 }, e: { r: ttdNameRow, c: 2 } });
  merges.push({ s: { r: ttdNameRow, c: 3 }, e: { r: ttdNameRow, c: 4 } });
  merges.push({ s: { r: ttdNameRow, c: 5 }, e: { r: ttdNameRow, c: 6 } });

  const ttdNipRow = aoa.length;
  aoa.push([
    '',
    schoolProfile.nipKepalaSekolah && schoolProfile.nipKepalaSekolah !== '-'
      ? `NIP. ${schoolProfile.nipKepalaSekolah}`
      : '',
    '',
    schoolProfile.nipKetuaP2sp && schoolProfile.nipKetuaP2sp !== '-'
      ? `NIP. ${schoolProfile.nipKetuaP2sp}`
      : '',
    '',
    schoolProfile.nipBendahara && schoolProfile.nipBendahara !== '-'
      ? `NIP. ${schoolProfile.nipBendahara}`
      : '',
    '',
  ]);
  merges.push({ s: { r: ttdNipRow, c: 1 }, e: { r: ttdNipRow, c: 2 } });
  merges.push({ s: { r: ttdNipRow, c: 3 }, e: { r: ttdNipRow, c: 4 } });
  merges.push({ s: { r: ttdNipRow, c: 5 }, e: { r: ttdNipRow, c: 6 } });

  // 9. BUAT WORKSHEET & TERAPKAN FORMATTING EXCEL
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!merges'] = merges;

  // Lebar kolom untuk 7 kolom resmi BKU
  ws['!cols'] = [
    { wch: 6 },  // A: No
    { wch: 13 }, // B: Tanggal
    { wch: 56 }, // C: Uraian
    { wch: 18 }, // D: No. Bukti
    { wch: 20 }, // E: Penerimaan (Rp)
    { wch: 20 }, // F: Pengeluaran (Rp)
    { wch: 22 }, // G: Saldo (Rp)
  ];

  // Format angka tabel utama (#,##0.00) dan box rekonsiliasi (#,##0)
  for (let r = headerRowIdx + 1; r <= taxRow3; r++) {
    for (let c = 4; c <= 6; c++) {
      const cellRef = XLSX.utils.encode_cell({ r, c });
      const cell = ws[cellRef];
      if (cell && typeof cell.v === 'number') {
        cell.t = 'n';
        cell.z = r <= totalRowIdx ? '#,##0.00' : '#,##0';
      }
    }
  }

  const sheetName =
    selectedMonth === 'ALL'
      ? 'BKU_Semua_Bulan'
      : selectedMonth === 'CUSTOM'
      ? 'BKU_Rentang_Tanggal'
      : `BKU_${cleanMonth}`;
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));

  const cleanSchool = schoolProfile.namaSekolah.replace(/[^a-zA-Z0-9]/g, '_');
  const rangeSlug =
    selectedMonth === 'CUSTOM' || (selectedMonth === 'ALL' && hasCustomRange)
      ? `${startDate || 'Awal'}_sd_${endDate || 'Akhir'}`
      : cleanMonth.replace(/\s+/g, '_');
  const fileName = `BKU_${cleanSchool}_${rangeSlug}_${schoolProfile.tahunAnggaran || '2026'}.xlsx`;
  XLSX.writeFile(wb, fileName);
}

export interface FormattedTaxBookExcelParams {
  entries: TaxBookEntry[];
  saldoAwalPeriode?: number;
  periodLabel: string;
  schoolProfile: SchoolProfile;
  signingDate?: string;
  signingPlace?: string;
}

/**
 * Ekspor Buku Pembantu Pajak ke format Excel (.xlsx) sesuai tata letak resmi PDF lampiran:
 * - Judul BUKU PEMBANTU PAJAK & Periode/Bulan
 * - Tabel 10 Kolom: No | Tanggal Transaksi (dd/mm/yy) | Uraian Transaksi | No. Bukti Transaksi | Jenis Bukti Pajak | Nomor Bukti Pajak | Jenis Pajak | Penerimaan (Rp) | Pengeluaran (Rp) | Saldo (Rp)
 * - Baris Total & Saldo pajak belum disetor (Penerimaan - Pengeluaran)
 * - Tanda Tangan 3 Pihak (Kepala Sekolah | Mengetahui Ketua P2SP | Bendahara)
 */
export function exportTaxBookFormattedExcel(params: FormattedTaxBookExcelParams): void {
  const {
    entries,
    saldoAwalPeriode = 0,
    periodLabel,
    schoolProfile,
    signingDate = new Date().toISOString().slice(0, 10),
    signingPlace = schoolProfile.desaKelurahan?.split(',')[0]?.trim() || 'Lombok Tengah',
  } = params;

  const wb = XLSX.utils.book_new();
  const aoa: any[][] = [];
  const merges: XLSX.Range[] = [];

  const addFullWidthRow = (text: string) => {
    const rowIdx = aoa.length;
    aoa.push([text, '', '', '', '', '', '', '', '', '']);
    merges.push({ s: { r: rowIdx, c: 0 }, e: { r: rowIdx, c: 9 } });
  };

  // 1. Judul & Periode
  addFullWidthRow('BUKU PEMBANTU PAJAK');
  addFullWidthRow(periodLabel);
  aoa.push(['', '', '', '', '', '', '', '', '', '']);

  // 2. Header Tabel 10 Kolom
  const headerRowIdx = aoa.length;
  aoa.push([
    'No',
    'Tanggal Transaksi',
    'Uraian Transaksi',
    'No. Bukti Transaksi',
    'Jenis Bukti Pajak',
    'Nomor Bukti Pajak',
    'Jenis Pajak',
    'Penerimaan (Rp)',
    'Pengeluaran (Rp)',
    'Saldo (Rp)',
  ]);

  let runningSaldo = saldoAwalPeriode;

  if (saldoAwalPeriode !== 0) {
    aoa.push([
      '-',
      '-',
      'Saldo Pajak Belum Disetor Periode Sebelumnya (Pindahan)',
      '-',
      '-',
      '-',
      '-',
      saldoAwalPeriode > 0 ? saldoAwalPeriode : '',
      saldoAwalPeriode < 0 ? Math.abs(saldoAwalPeriode) : '',
      runningSaldo,
    ]);
  }

  entries.forEach((entry, idx) => {
    runningSaldo = runningSaldo + entry.penerimaan - entry.pengeluaran;
    aoa.push([
      idx + 1,
      formatDateDdMmYy(entry.tanggal),
      entry.uraianTransaksi,
      entry.noBuktiTransaksi,
      entry.jenisBuktiPajak,
      entry.nomorBuktiPajak,
      entry.jenisPajak,
      entry.rowType === 'PUNGUT_POTONG' ? entry.penerimaan : '',
      entry.rowType === 'SETOR' ? entry.pengeluaran : '',
      runningSaldo,
    ]);
  });

  const totalPenerimaan =
    (saldoAwalPeriode > 0 ? saldoAwalPeriode : 0) +
    entries.reduce((sum, e) => sum + e.penerimaan, 0);
  const totalPengeluaran = entries.reduce((sum, e) => sum + e.pengeluaran, 0);
  const saldoAkhir = saldoAwalPeriode + entries.reduce((sum, e) => sum + e.penerimaan - e.pengeluaran, 0);

  // 3. Baris Total
  aoa.push([
    'Total',
    '',
    '',
    '',
    '',
    '',
    '',
    totalPenerimaan,
    totalPengeluaran,
    saldoAkhir,
  ]);

  // 4. Baris Saldo pajak belum disetor
  const saldoBelumSetorRowIdx = aoa.length;
  aoa.push([
    'Saldo pajak belum disetor (Penerimaan - Pengeluaran)',
    '',
    '',
    '',
    '',
    '',
    '',
    saldoAkhir,
    '',
    '',
  ]);
  merges.push({ s: { r: saldoBelumSetorRowIdx, c: 0 }, e: { r: saldoBelumSetorRowIdx, c: 6 } });
  merges.push({ s: { r: saldoBelumSetorRowIdx, c: 7 }, e: { r: saldoBelumSetorRowIdx, c: 9 } });

  // 5. Tanda Tangan Resmi 3 Pihak sesuai PDF Lampiran
  aoa.push(['', '', '', '', '', '', '', '', '', '']);
  aoa.push(['', '', '', '', '', '', '', '', '', '']);

  const ttdDateRow = aoa.length;
  aoa.push(['', '', '', '', '', `${signingPlace}, ${formatDateIndo(signingDate)}`, '', '', '', '']);
  merges.push({ s: { r: ttdDateRow, c: 5 }, e: { r: ttdDateRow, c: 6 } });

  const ttdKnowRow = aoa.length;
  aoa.push(['', '', '', '', '', 'Mengetahui,', '', '', '', '']);
  merges.push({ s: { r: ttdKnowRow, c: 5 }, e: { r: ttdKnowRow, c: 6 } });

  const ttdRoleRow = aoa.length;
  aoa.push([
    '',
    '',
    `Kepala ${schoolProfile.namaSekolah}`,
    '',
    '',
    'Ketua P2SP',
    '',
    'Bendahara',
    '',
    '',
  ]);
  merges.push({ s: { r: ttdRoleRow, c: 5 }, e: { r: ttdRoleRow, c: 6 } });
  merges.push({ s: { r: ttdRoleRow, c: 7 }, e: { r: ttdRoleRow, c: 8 } });

  aoa.push(['', '', '', '', '', '', '', '', '', '']);
  aoa.push(['', '', '', '', '', '', '', '', '', '']);
  aoa.push(['', '', '', '', '', '', '', '', '', '']);

  const ttdNameRow = aoa.length;
  aoa.push([
    '',
    '',
    schoolProfile.namaKepalaSekolah,
    '',
    '',
    schoolProfile.namaKetuaP2sp || 'Lalu Dedi Kurniawan',
    '',
    schoolProfile.namaBendahara,
    '',
    '',
  ]);
  merges.push({ s: { r: ttdNameRow, c: 5 }, e: { r: ttdNameRow, c: 6 } });
  merges.push({ s: { r: ttdNameRow, c: 7 }, e: { r: ttdNameRow, c: 8 } });

  const ttdNipRow = aoa.length;
  aoa.push([
    '',
    '',
    schoolProfile.nipKepalaSekolah && schoolProfile.nipKepalaSekolah !== '-'
      ? `NIP. ${schoolProfile.nipKepalaSekolah}`
      : '',
    '',
    '',
    schoolProfile.nipKetuaP2sp && schoolProfile.nipKetuaP2sp !== '-'
      ? `NIP. ${schoolProfile.nipKetuaP2sp}`
      : '',
    '',
    schoolProfile.nipBendahara && schoolProfile.nipBendahara !== '-'
      ? `NIP. ${schoolProfile.nipBendahara}`
      : '',
    '',
    '',
  ]);
  merges.push({ s: { r: ttdNipRow, c: 5 }, e: { r: ttdNipRow, c: 6 } });
  merges.push({ s: { r: ttdNipRow, c: 7 }, e: { r: ttdNipRow, c: 8 } });

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!merges'] = merges;
  ws['!cols'] = [
    { wch: 6 },  // A: No
    { wch: 15 }, // B: Tanggal Transaksi
    { wch: 50 }, // C: Uraian Transaksi
    { wch: 18 }, // D: No. Bukti Transaksi
    { wch: 16 }, // E: Jenis Bukti Pajak
    { wch: 24 }, // F: Nomor Bukti Pajak
    { wch: 14 }, // G: Jenis Pajak
    { wch: 18 }, // H: Penerimaan (Rp)
    { wch: 18 }, // I: Pengeluaran (Rp)
    { wch: 18 }, // J: Saldo (Rp)
  ];

  // Format angka (#,##0.00) untuk kolom Penerimaan, Pengeluaran, dan Saldo
  for (let r = headerRowIdx + 1; r <= saldoBelumSetorRowIdx; r++) {
    for (let c = 7; c <= 9; c++) {
      const cellRef = XLSX.utils.encode_cell({ r, c });
      const cell = ws[cellRef];
      if (cell && typeof cell.v === 'number') {
        cell.t = 'n';
        cell.z = '#,##0.00';
      }
    }
  }

  XLSX.utils.book_append_sheet(wb, ws, 'Buku Pembantu Pajak');
  const cleanSchool = schoolProfile.namaSekolah.replace(/[^a-zA-Z0-9]/g, '_');
  const fileName = `Buku_Pembantu_Pajak_${cleanSchool}_${schoolProfile.tahunAnggaran || '2026'}.xlsx`;
  XLSX.writeFile(wb, fileName);
}

/**
 * Ekspor data seluruh transaksi ke format CSV standar (dengan UTF-8 BOM untuk kompatibilitas Excel)
 */
export function exportTransactionsCsv(transactions: Transaction[], schoolName: string = 'SDN 1 Medas'): void {
  const headers = [
    'No',
    'Nomor Transaksi',
    'Nomor Bukti',
    'Nomor Kwitansi',
    'Nomor Faktur / Nota',
    'Tanggal Transaksi',
    'Nama Rekanan / Toko',
    'NPWP / NIK',
    'Jenis Belanja',
    'Kegiatan',
    'Sumber Dana',
    'Uraian Belanja',
    'Total Bruto (Rp)',
    'Total Pajak (Rp)',
    'Total Netto (Rp)',
    'Metode Pembayaran',
    'Status Dokumen',
    'Keterangan',
  ];

  const escapeCsv = (val: any) => {
    if (val === null || val === undefined) return '""';
    const s = String(val).replace(/"/g, '""');
    return `"${s}"`;
  };

  const rows = transactions.map((t, idx) => [
    idx + 1,
    escapeCsv(t.nomorTransaksi),
    escapeCsv(t.nomorBukti),
    escapeCsv(t.nomorKwitansi),
    escapeCsv(t.nomorFakturNota || '-'),
    escapeCsv(t.tanggalTransaksi),
    escapeCsv(t.namaVendor),
    escapeCsv(t.npwpNikVendor || '-'),
    escapeCsv(t.namaJenisBelanja),
    escapeCsv(t.namaKegiatan),
    escapeCsv(t.namaSumberDana),
    escapeCsv(t.uraianBelanja),
    t.totalBruto,
    t.totalPajak,
    t.totalNetto,
    escapeCsv(t.metodePembayaran),
    escapeCsv(t.statusDokumen),
    escapeCsv(t.keterangan || '-'),
  ].join(','));

  // UTF-8 BOM (\uFEFF) ensures proper character rendering in Microsoft Excel & Google Sheets
  const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const dateStr = new Date().toISOString().slice(0, 10);
  const cleanSchool = schoolName.replace(/[^a-zA-Z0-9]/g, '_');
  a.download = `TRANSAKSI_CSV_${cleanSchool}_${dateStr}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
