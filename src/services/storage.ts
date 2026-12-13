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
import {
  extractBkuAnalysisRecords,
  aggregateByMaterialGroup,
  aggregateLaborAndBorongan,
} from '../utils/materialAnalysis';
import { getKasReconciliationSummary, validateBkuLedger } from '../utils/ledgerGenerator';
import { DEFAULT_BUDGET_BALANCE_CONFIG, evaluateBudgetBalance } from '../utils/budgetBalance';
import {
  DEFAULT_TAX_PAYMENT_SOURCE,
  getStoredTaxPaymentSource,
  normalizeTaxPaymentSource,
  saveStoredTaxPaymentSource,
} from '../utils/taxPaymentConfig';

export interface BkuPreferences {
  selectedMonth: string;
  startDate: string;
  endDate: string;
  printDate: string;
  printPlace: string;
  filterAccount: 'ALL' | 'BANK' | 'TUNAI';
}

const STORAGE_KEYS = {
  SCHOOL: 'simpajak_sdn1medas_school',
  VENDORS: 'simpajak_sdn1medas_vendors',
  EXPENSE_TYPES: 'simpajak_sdn1medas_expense_types',
  TAX_SETTINGS: 'simpajak_sdn1medas_tax_settings',
  FUND_SOURCES: 'simpajak_sdn1medas_fund_sources',
  ACTIVITIES: 'simpajak_sdn1medas_activities',
  NUMBERING: 'simpajak_sdn1medas_numbering',
  TRANSACTIONS: 'simpajak_sdn1medas_transactions',
  KAS_MOVEMENTS: 'simpajak_sdn1medas_kas_movements',
  AUDIT_LOGS: 'simpajak_sdn1medas_audit_logs',
  USER_ROLE: 'simpajak_sdn1medas_user_role',
  INITIALIZED: 'simpajak_sdn1medas_init_v8',
  LAST_BACKUP: 'simkeu_sdn1medas_last_backup_v1',
  BACKUP_REMINDER_ENABLED: 'simkeu_sdn1medas_backup_reminder_enabled',
  BACKUP_REMINDER_SNOOZE: 'simkeu_sdn1medas_backup_reminder_snooze',
  BKU_PREFERENCES: 'simkeu_sdn1medas_bku_prefs_v1',
  BUDGET_BALANCE_CONFIG: 'simkeu_sdn1medas_budget_balance_v2',
  CUSTOM_OR_RESTORED: 'simkeu_sdn1medas_restored_or_custom_v1',
};

export const defaultSchoolProfile: SchoolProfile = {
  namaSekolah: 'SD NEGERI 1 MEDAS',
  npsn: '50200871',
  alamat: 'Dusun Bagu Dasan',
  desaKelurahan: 'Desa Bagu',
  kecamatan: 'Kecamatan Pringgarata',
  kabupatenKota: 'Lombok Tengah',
  provinsi: 'Nusa Tenggara Barat',
  kodePos: '83562',
  namaProgram: 'Revitalisasi SD NEGERI 1 MEDAS',
  tahunAnggaran: '2026',
  namaKepalaSekolah: 'MUHAMAD HAKIM, S. Pd.I',
  nipKepalaSekolah: '197112312006041119',
  namaBendahara: 'MAHZAL HADI, S. Pd. M. Pd',
  nipBendahara: '198607212019031001',
  namaKetuaP2sp: 'Lalu Dedi Kurniawan',
  nipKetuaP2sp: '-',
  namaPpk: 'LALU SUHERMAN',
  nipPpk: '-',
  noTelp: '0819-0789-2244',
  email: 'sdn1medas.official@gmail.com',
};

export const defaultVendors: Vendor[] = [
  {
    id: 'vnd-1',
    namaToko: 'UD Mitra Bangunan Medas',
    namaPemilik: 'H. Marzuki Efendi',
    npwpNik: '72.194.238.1-915.000',
    nitku: '7219423819150000000000',
    alamat: 'Jl. Raya Medas No. 14, Dusun Bagu Dasan',
    noHp: '0818-0523-7711',
    namaBank: 'Bank NTB Syariah',
    noRekening: '0020100488210',
    keterangan: 'Penyedia bahan bangunan utama & semen',
    isDemo: true,
  },
  {
    id: 'vnd-2',
    namaToko: 'CV Sumber Pasir & Batu Alam Berkah',
    namaPemilik: 'Lalu Hendra Irawan',
    npwpNik: '81.332.901.4-915.000',
    nitku: '8133290149150000000000',
    alamat: 'Jl. Meninting Segara No. 8, Gunungsari',
    noHp: '0878-6544-1290',
    namaBank: 'Bank BRI',
    noRekening: '4718-01-019920-53-4',
    keterangan: 'Penyedia pasir pasang, split, dan batu kali pondasi',
    isDemo: true,
  },
  {
    id: 'vnd-3',
    namaToko: 'Kelompok Tenaga Kerja Swakelola Medas',
    namaPemilik: 'Amaq Rudi (Mandor Kepala)',
    npwpNik: '5201081504820003',
    alamat: 'Dusun Bagu Dasan RT 02, Medas',
    noHp: '0853-3890-4421',
    namaBank: 'Bank NTB Syariah',
    noRekening: '5020200844119',
    keterangan: 'Tenaga kerja upah tukang & pekerja lokal',
    isDemo: true,
  },
  {
    id: 'vnd-4',
    namaToko: 'Toko Berkah ATK & Percetakan',
    namaPemilik: 'Hj. Rohani, S.E.',
    npwpNik: '5201085203850002',
    alamat: 'Pasar Gunungsari Pertokoan No. 5',
    noHp: '0819-1122-3344',
    namaBank: 'Bank BNI',
    noRekening: '0981238472',
    keterangan: 'Belanja perlengkapan administrasi dan pelaporan',
    isDemo: true,
  },
  {
    id: 'vnd-5',
    namaToko: 'CV Rancang Graha Konsultan (Perencana Teknis)',
    namaPemilik: 'Ir. Ahmad Fauzi, S.T., IPM.',
    npwpNik: '71.823.492.3-915.000',
    nitku: '7182349239150000000000',
    alamat: 'Jl. Pejanggik No. 45, Mataram',
    noHp: '0819-0712-4455',
    namaBank: 'Bank BRI',
    noRekening: '4708-01-002811-50-2',
    keterangan: 'Konsultan Perencana Gambar DED, Rencana Anggaran Biaya (RAB) & RKS Revitalisasi (PPh 3%)',
    isDemo: true,
  },
  {
    id: 'vnd-6',
    namaToko: 'CV Bina Pengawas Mandiri (Pengawas Lapangan)',
    namaPemilik: 'Lalu Muhammad Zaini, S.T.',
    npwpNik: '82.491.302.1-915.000',
    nitku: '8249130219150000000000',
    alamat: 'Jl. Diponegoro No. 18, Praya, Lombok Tengah',
    noHp: '0877-6523-8890',
    namaBank: 'Bank BRI',
    noRekening: '4708-01-003922-53-1',
    keterangan: 'Konsultan Pengawas Teknis & Laporan Berkala Progres Fisik Revitalisasi (PPh 4%)',
    isDemo: true,
  },
];

export const defaultExpenseTypes: ExpenseType[] = [
  { id: 'exp-1', kode: 'MAT', nama: 'Material bangunan', keterangan: 'Semen, pasir, besi, keramik, cat, bata' },
  { id: 'exp-2', kode: 'UPH', nama: 'Upah tenaga kerja', keterangan: 'Upah tukang batu, tukang kayu, pekerja' },
  { id: 'exp-3', kode: 'ALT', nama: 'Sewa alat', keterangan: 'Sewa molen cor, scaffolding, gerobak dorong' },
  { id: 'exp-4', kode: 'JSA', nama: 'Jasa', keterangan: 'Jasa perencanaan teknis, pengawasan, kebersihan' },
  { id: 'exp-5', kode: 'TRN', nama: 'Transportasi', keterangan: 'Angkut bahan dan mobilitas material' },
  { id: 'exp-6', kode: 'ADM', nama: 'Administrasi', keterangan: 'ATK, penggandaan SPJ, jilid, materai' },
  { id: 'exp-7', kode: 'LLN', nama: 'Belanja lainnya', keterangan: 'Kebutuhan pendukung revitalisasi lainnya' },
];

export const defaultTaxSettings: TaxSetting[] = [
  {
    id: 'tax-1',
    kodePajak: 'PPh 22',
    namaPajak: 'PPh Pasal 22 (Barang / Material)',
    dasarPengenaan: 'BRUTO',
    tarifPersen: 1.5,
    sifatPajak: 'POTONGAN',
    keterangan: 'Pemotongan atas belanja barang di atas batas ketentuan juknis',
    statusAktif: true,
  },
  {
    id: 'tax-pph-perencana',
    kodePajak: 'PPh Perencana',
    namaPajak: 'PPh Perencana (3%) - Jasa Perencanaan Konstruksi',
    dasarPengenaan: 'BRUTO',
    tarifPersen: 3,
    sifatPajak: 'POTONGAN',
    keterangan: 'PPh Jasa Konsultansi Perencanaan Konstruksi Revitalisasi Sekolah (3% Sesuai PP 9/2022)',
    statusAktif: true,
  },
  {
    id: 'tax-pph-pengawas',
    kodePajak: 'PPh Pengawas',
    namaPajak: 'PPh Pengawas (4%) - Jasa Pengawasan Konstruksi',
    dasarPengenaan: 'BRUTO',
    tarifPersen: 4,
    sifatPajak: 'POTONGAN',
    keterangan: 'PPh Jasa Konsultansi Pengawasan Teknis Lapangan Revitalisasi Sekolah (4% Sesuai PP 9/2022)',
    statusAktif: true,
  },
  {
    id: 'tax-retribusi-mblb',
    kodePajak: 'RETRIBUSI-MBLB',
    namaPajak: 'Pajak Retribusi MBLB / Galian C (Kab. Lombok Tengah)',
    dasarPengenaan: 'CUSTOM',
    tarifPersen: 20,
    sifatPajak: 'POTONGAN',
    keterangan: 'Pajak Daerah MBLB Kab. Lombok Tengah (SK Gub NTB No. 500.10.25.7-631 Th 2024: 20% dari Nilai Standar Patokan per m3/Kg)',
    statusAktif: true,
  },
  {
    id: 'tax-2',
    kodePajak: 'PPN 11%',
    namaPajak: 'PPN 11% (DPP 100/111)',
    dasarPengenaan: 'DPP_100_111',
    tarifPersen: 11,
    sifatPajak: 'POTONGAN',
    keterangan: 'PPN 11% jika nilai belanja bruto sudah termasuk pajak',
    statusAktif: true,
  },
  {
    id: 'tax-3',
    kodePajak: 'PPN 12%',
    namaPajak: 'PPN 12% (DPP 100/112)',
    dasarPengenaan: 'DPP_100_112',
    tarifPersen: 12,
    sifatPajak: 'POTONGAN',
    keterangan: 'PPN 12% jika ketentuan tarif 12% diberlakukan',
    statusAktif: true,
  },
  {
    id: 'tax-4',
    kodePajak: 'PPh 21',
    namaPajak: 'PPh Pasal 21 (Upah Tenaga Kerja Non-PNS)',
    dasarPengenaan: 'BRUTO',
    tarifPersen: 5,
    sifatPajak: 'POTONGAN',
    keterangan: 'Pemotongan upah tukang / pekerja non-pegawai ber-NPWP/NIK',
    statusAktif: true,
  },
  {
    id: 'tax-5',
    kodePajak: 'PPh 23',
    namaPajak: 'PPh Pasal 23 (Sewa Alat / Jasa)',
    dasarPengenaan: 'BRUTO',
    tarifPersen: 2,
    sifatPajak: 'POTONGAN',
    keterangan: 'Pemotongan atas sewa scaffolding, molen, dan jasa teknis',
    statusAktif: true,
  },
  {
    id: 'tax-6',
    kodePajak: 'PPh Final 4(2)',
    namaPajak: 'PPh Final Konstruksi',
    dasarPengenaan: 'BRUTO',
    tarifPersen: 1.75,
    sifatPajak: 'POTONGAN',
    keterangan: 'Jasa pelaksana konstruksi kualifikasi kecil',
    statusAktif: false,
  },
  {
    id: 'tax-0',
    kodePajak: 'NON',
    namaPajak: 'Bebas Pajak / Tanpa Pajak',
    dasarPengenaan: 'BRUTO',
    tarifPersen: 0,
    sifatPajak: 'TIDAK_DIPOTONG',
    keterangan: 'Transaksi di bawah ketentuan pemungutan pajak / non-objek',
    statusAktif: true,
  },
];

export const defaultFundSources: FundSource[] = [
  { id: 'fnd-1', kode: 'REV-26', nama: 'Revitalisasi SDN 1 Medas TA 2026', keterangan: 'Alokasi APBN Kemendikbudristek' },
  { id: 'fnd-2', kode: 'BOS-REG', nama: 'Dana Operasional Pendamping Revitalisasi', keterangan: 'Dana pendamping sekolah' },
];

export const defaultActivities: ActivityProject[] = [
  { id: 'act-1', kode: 'RKB-01', nama: 'Rehabilitasi 3 Ruang Kelas Belajar (RKB)', keterangan: 'Perbaikan atap, dinding plesteran, lantai keramik, kusen' },
  { id: 'act-2', kode: 'TOILET-02', nama: 'Pembangunan Sanitasi / Toilet Siswa Ramah Disabilitas', keterangan: 'Pembangunan 4 bilik toilet dan instalasi air' },
  { id: 'act-3', kode: 'LAB-03', nama: 'Rehabilitasi Ruang Guru & Perpustakaan', keterangan: 'Pengecatan, plafon PVC, dan pencahayaan' },
  { id: 'act-4', kode: 'ADM-04', nama: 'Pengelolaan Administrasi & Dokumentasi SPJ Revitalisasi', keterangan: 'Penyusunan laporan pertanggungjawaban fisik dan keuangan' },
];

export const defaultNumberingConfig: NumberingConfig = {
  prefixTrx: 'TRX',
  prefixKwitansi: 'KW',
  prefixBast: '027/BAST',
  prefixPajak: 'PJK',
  prefixLaporan: 'LAP',
  kodeUnit: 'REV-SDN1MEDAS',
  tahun: '2026',
  nextNumberTrx: 4,
  nextNumberKwitansi: 4,
  nextNumberBast: 4,
  nextNumberPajak: 3,
  resetSetiapTahun: true,
  kwitansiMode: 'BY_MONTH',
  bastMode: 'BY_MONTH_ACTIVITY',
  kwitansiTemplate: '{PREFIX}/{SEQ}/{UNIT}/{BULAN}/{TAHUN}',
  bastTemplate: '{PREFIX}/{SEQ}/{KEGIATAN}/{BULAN}/{TAHUN}',
  monthFormat: 'ROMAN',
  seqDigits: 3,
  resetSeqPerBulan: false,
  resetSeqPerKegiatan: false,
  syncBastWithKwitansi: true,
};

export const defaultDemoTransactions: Transaction[] = [
  {
    id: 'demo-trx-1',
    nomorTransaksi: '001/REV-SDN1MEDAS/2026',
    nomorBukti: 'BKU-01/REV/2026',
    nomorKwitansi: 'KW/001/REV-SDN1MEDAS/2026',
    nomorFakturNota: 'NOTA-MM-2601',
    tanggalTransaksi: '2026-03-02',
    vendorId: 'vnd-1',
    namaVendor: 'UD Mitra Bangunan Medas',
    npwpNikVendor: '72.194.238.1-915.000',
    alamatVendor: 'Jl. Raya Medas No. 14, Dusun Bagu Dasan',
    jenisBelanjaId: 'exp-1',
    namaJenisBelanja: 'Material bangunan',
    kegiatanId: 'act-1',
    namaKegiatan: 'Rehabilitasi 3 Ruang Kelas Belajar (RKB)',
    sumberDanaId: 'fnd-1',
    namaSumberDana: 'Revitalisasi SDN 1 Medas TA 2026',
    uraianBelanja: 'Pengadaan Semen Portland 50kg dan Pasir Pasang untuk Dinding RKB',
    items: [
      { id: 'item-1', uraian: 'Semen Portland Gresik 50 kg', volume: 60, satuan: 'sak', hargaSatuan: 72000, jumlah: 4320000 },
      { id: 'item-2', uraian: 'Pasir Cor Pilihan Sungai Meninting', volume: 4, satuan: 'rit', hargaSatuan: 650000, jumlah: 2600000 },
      { id: 'item-3', uraian: 'Koral / Kerikil Cor 1/2', volume: 2, satuan: 'rit', hargaSatuan: 750000, jumlah: 1500000 },
    ],
    totalBruto: 8420000,
    pajakList: [
      {
        id: 'tax-item-1',
        taxSettingId: 'tax-1',
        kodePajak: 'PPh 22',
        namaPajak: 'PPh Pasal 22 (Barang / Material)',
        dasarPengenaanType: 'BRUTO',
        dasarPengenaanNilai: 8420000,
        tarifPersen: 1.5,
        nilaiPajak: 126300,
        sifatPajak: 'POTONGAN',
        statusSetor: 'SUDAH_SETOR',
        nomorBuktiSetor: 'NTPN-89410294819001',
        tanggalSetor: '2026-03-04',
        keteranganSetor: 'Disetor melalui BSI/Bank NTB Syariah',
      },
    ],
    totalPajak: 126300,
    totalNetto: 8293700,
    metodePembayaran: 'TRANSFER',
    namaBankVendor: 'Bank NTB Syariah',
    noRekeningVendor: '0020100488210',
    keterangan: 'Material tahap pondasi dan perkuatan kolom RKB 1 & 2',
    checklist: {
      notaFaktur: true,
      kwitansi: true,
      buktiPembayaran: true,
      buktiPajak: true,
      dokumenPendukung: true,
      dokumentasiBarang: true,
      dokumenLainnya: false,
    },
    statusDokumen: 'LENGKAP',
    catatanKelengkapan: 'Seluruh berkas fisik telah diverifikasi bendahara dan kepala sekolah.',
    attachments: [],
    isDemo: true,
    createdAt: '2026-03-02T09:15:00.000Z',
    updatedAt: '2026-03-04T11:20:00.000Z',
    createdBy: 'Operator Revitalisasi',
  },
  {
    id: 'demo-trx-2',
    nomorTransaksi: '002/REV-SDN1MEDAS/2026',
    nomorBukti: 'BKU-02/REV/2026',
    nomorKwitansi: 'KW/002/REV-SDN1MEDAS/2026',
    nomorFakturNota: 'DAFTAR-UPAH-M1',
    tanggalTransaksi: '2026-03-08',
    vendorId: 'vnd-3',
    namaVendor: 'Kelompok Tenaga Kerja Swakelola Medas',
    npwpNikVendor: '5201081504820003',
    alamatVendor: 'Dusun Bagu Dasan RT 02, Medas',
    jenisBelanjaId: 'exp-2',
    namaJenisBelanja: 'Upah tenaga kerja',
    kegiatanId: 'act-1',
    namaKegiatan: 'Rehabilitasi 3 Ruang Kelas Belajar (RKB)',
    sumberDanaId: 'fnd-1',
    namaSumberDana: 'Revitalisasi SDN 1 Medas TA 2026',
    uraianBelanja: 'Pembayaran Upah Tukang & Pekerja Minggu Ke-1 Rehabilitasi RKB',
    items: [
      { id: 'item-201', uraian: 'Upah Tukang Batu (2 orang x 6 hari)', volume: 12, satuan: 'HOK', hargaSatuan: 130000, jumlah: 1560000 },
      { id: 'item-202', uraian: 'Upah Pekerja / Pembantu Tukang (3 orang x 6 hari)', volume: 18, satuan: 'HOK', hargaSatuan: 100000, jumlah: 1800000 },
    ],
    totalBruto: 3360000,
    pajakList: [],
    totalPajak: 0,
    totalNetto: 3360000,
    metodePembayaran: 'TUNAI',
    keterangan: 'Dibayarkan tunai dengan daftar hadir dan tanda tangan pekerja terlampir',
    checklist: {
      notaFaktur: true,
      kwitansi: true,
      buktiPembayaran: true,
      buktiPajak: true,
      dokumenPendukung: true,
      dokumentasiBarang: true,
      dokumenLainnya: false,
    },
    statusDokumen: 'LENGKAP',
    catatanKelengkapan: 'Daftar hadir dan foto penyerahan upah lengkap.',
    attachments: [],
    isDemo: true,
    createdAt: '2026-03-08T15:30:00.000Z',
    updatedAt: '2026-03-08T15:30:00.000Z',
    createdBy: 'Bendahara Revitalisasi',
  },
  {
    id: 'demo-trx-3',
    nomorTransaksi: '003/REV-SDN1MEDAS/2026',
    nomorBukti: 'BKU-03/REV/2026',
    nomorKwitansi: 'KW/003/REV-SDN1MEDAS/2026',
    nomorFakturNota: 'INV-SPB-2026-041',
    tanggalTransaksi: '2026-03-12',
    vendorId: 'vnd-2',
    namaVendor: 'CV Sumber Pasir & Batu Alam Berkah',
    npwpNikVendor: '81.332.901.4-915.000',
    alamatVendor: 'Jl. Meninting Segara No. 8, Gunungsari',
    jenisBelanjaId: 'exp-1',
    namaJenisBelanja: 'Material bangunan',
    kegiatanId: 'act-2',
    namaKegiatan: 'Pembangunan Sanitasi / Toilet Siswa Ramah Disabilitas',
    sumberDanaId: 'fnd-1',
    namaSumberDana: 'Revitalisasi SDN 1 Medas TA 2026',
    uraianBelanja: 'Pengadaan Batu Kali Belah & Pasir Pasang Pondasi Toilet Ramah Disabilitas',
    items: [
      { id: 'item-301', uraian: 'Batu Kali Belah Gunung', volume: 6, satuan: 'rit', hargaSatuan: 550000, jumlah: 3300000 },
      { id: 'item-302', uraian: 'Pasir Pasang Kali Sayang', volume: 5, satuan: 'rit', hargaSatuan: 580000, jumlah: 2900000 },
    ],
    totalBruto: 6200000,
    pajakList: [
      {
        id: 'tax-item-3',
        taxSettingId: 'tax-1',
        kodePajak: 'PPh 22',
        namaPajak: 'PPh Pasal 22 (Barang / Material)',
        dasarPengenaanType: 'BRUTO',
        dasarPengenaanNilai: 6200000,
        tarifPersen: 1.5,
        nilaiPajak: 93000,
        sifatPajak: 'POTONGAN',
        statusSetor: 'BELUM_SETOR',
        keteranganSetor: 'Menunggu proses billing e-Billing DJP',
      },
      {
        id: 'tax-item-mblb-3',
        taxSettingId: 'tax-retribusi-mblb',
        kodePajak: 'RETRIBUSI-MBLB',
        namaPajak: 'Pajak Retribusi MBLB / Galian C (Kab. Lombok Tengah)',
        dasarPengenaanType: 'CUSTOM',
        dasarPengenaanNilai: 730000,
        tarifPersen: 20,
        nilaiPajak: 146000,
        sifatPajak: 'POTONGAN',
        statusSetor: 'SUDAH_SETOR',
        nomorBuktiSetor: 'SKPD-MBLB-LOTENG/03/2026-004',
        tanggalSetor: '2026-03-14',
        keteranganSetor: 'Disetor ke Kas Daerah Bapenda Kab. Lombok Tengah (SK Gub NTB No. 500.10.25.7-631 Tahun 2024)',
      },
    ],
    totalPajak: 239000,
    totalNetto: 5961000,
    metodePembayaran: 'TRANSFER',
    namaBankVendor: 'Bank BRI',
    noRekeningVendor: '4718-01-019920-53-4',
    keterangan: 'Pekerjaan galian pondasi toilet siswa',
    checklist: {
      notaFaktur: true,
      kwitansi: true,
      buktiPembayaran: true,
      buktiPajak: false, // Belum setor
      dokumenPendukung: true,
      dokumentasiBarang: false,
      dokumenLainnya: false,
    },
    statusDokumen: 'BELUM_LENGKAP',
    catatanKelengkapan: 'Bukti setor PPh 22 (NTPN) dan foto droping material batu kali belum diunggah.',
    attachments: [],
    isDemo: true,
    createdAt: '2026-03-12T10:00:00.000Z',
    updatedAt: '2026-03-12T10:00:00.000Z',
    createdBy: 'Operator Revitalisasi',
  },
  {
    id: 'demo-trx-4',
    nomorTransaksi: '004/REV-SDN1MEDAS/2026',
    nomorBukti: 'BKU-04/REV/2026',
    nomorKwitansi: 'KW/004/REV-SDN1MEDAS/2026',
    nomorFakturNota: 'SPK-PERENCANA/01/2026',
    tanggalTransaksi: '2026-03-16',
    vendorId: 'vnd-5',
    namaVendor: 'CV Rancang Graha Konsultan (Perencana Teknis)',
    npwpNikVendor: '71.823.492.3-915.000',
    alamatVendor: 'Jl. Pejanggik No. 45, Mataram',
    jenisBelanjaId: 'exp-4',
    namaJenisBelanja: 'Jasa',
    kegiatanId: 'act-1',
    namaKegiatan: 'Rehabilitasi 3 Ruang Kelas Belajar (RKB)',
    sumberDanaId: 'fnd-1',
    namaSumberDana: 'Revitalisasi SDN 1 Medas TA 2026',
    uraianBelanja: 'Pembayaran Honorarium Jasa Konsultansi Perencanaan Teknis (DED & RAB) Revitalisasi SDN 1 Medas',
    items: [
      {
        id: 'item-401',
        uraian: 'Jasa Konsultansi Perencanaan Teknis Gambar Kerja (DED), RAB & RKS Revitalisasi SDN 1 Medas',
        volume: 1,
        satuan: 'paket',
        hargaSatuan: 7500000,
        jumlah: 7500000,
      },
    ],
    totalBruto: 7500000,
    pajakList: [
      {
        id: 'tax-item-perencana-4',
        taxSettingId: 'tax-pph-perencana',
        kodePajak: 'PPh Perencana',
        namaPajak: 'PPh Perencana (3%) - Jasa Perencanaan Konstruksi',
        dasarPengenaanType: 'BRUTO',
        dasarPengenaanNilai: 7500000,
        tarifPersen: 3,
        nilaiPajak: 225000,
        sifatPajak: 'POTONGAN',
        statusSetor: 'SUDAH_SETOR',
        nomorBuktiSetor: 'NTPN-78192039182001',
        tanggalSetor: '2026-03-18',
        keteranganSetor: 'Disetor via DJP Online Billing Kode Akun Pajak (KAP) 411128',
      },
    ],
    totalPajak: 225000,
    totalNetto: 7275000,
    metodePembayaran: 'TRANSFER',
    namaBankVendor: 'Bank BRI',
    noRekeningVendor: '4708-01-002811-50-2',
    keterangan: 'Pekerjaan perencanaan teknis dan penyusunan dokumen lelang/swakelola RKB & Toilet',
    checklist: {
      notaFaktur: true,
      kwitansi: true,
      buktiPembayaran: true,
      buktiPajak: true,
      dokumenPendukung: true,
      dokumentasiBarang: true,
      dokumenLainnya: true,
    },
    statusDokumen: 'LENGKAP',
    catatanKelengkapan: 'Dokumen DED, RAB final, dan NTPN bukti setor PPh Perencana 3% lengkap.',
    attachments: [],
    isDemo: true,
    createdAt: '2026-03-16T11:00:00.000Z',
    updatedAt: '2026-03-18T14:30:00.000Z',
    createdBy: 'Bendahara Revitalisasi',
  },
  {
    id: 'demo-trx-5',
    nomorTransaksi: '005/REV-SDN1MEDAS/2026',
    nomorBukti: 'BKU-05/REV/2026',
    nomorKwitansi: 'KW/005/REV-SDN1MEDAS/2026',
    nomorFakturNota: 'SPK-PENGAWAS/01/2026',
    tanggalTransaksi: '2026-03-22',
    vendorId: 'vnd-6',
    namaVendor: 'CV Bina Pengawas Mandiri (Pengawas Lapangan)',
    npwpNikVendor: '82.491.302.1-915.000',
    alamatVendor: 'Jl. Diponegoro No. 18, Praya, Lombok Tengah',
    jenisBelanjaId: 'exp-4',
    namaJenisBelanja: 'Jasa',
    kegiatanId: 'act-1',
    namaKegiatan: 'Rehabilitasi 3 Ruang Kelas Belajar (RKB)',
    sumberDanaId: 'fnd-1',
    namaSumberDana: 'Revitalisasi SDN 1 Medas TA 2026',
    uraianBelanja: 'Pembayaran Honorarium Jasa Konsultansi Pengawasan Teknis Lapangan Bulan Ke-1 Revitalisasi SDN 1 Medas',
    items: [
      {
        id: 'item-501',
        uraian: 'Jasa Pengawasan Teknis Berkala & Supervisi Mutu Konstruksi Lapangan Tahap Pondasi/Struktur',
        volume: 1,
        satuan: 'bulan',
        hargaSatuan: 5000000,
        jumlah: 5000000,
      },
    ],
    totalBruto: 5000000,
    pajakList: [
      {
        id: 'tax-item-pengawas-5',
        taxSettingId: 'tax-pph-pengawas',
        kodePajak: 'PPh Pengawas',
        namaPajak: 'PPh Pengawas (4%) - Jasa Pengawasan Konstruksi',
        dasarPengenaanType: 'BRUTO',
        dasarPengenaanNilai: 5000000,
        tarifPersen: 4,
        nilaiPajak: 200000,
        sifatPajak: 'POTONGAN',
        statusSetor: 'BELUM_SETOR',
        keteranganSetor: 'Menunggu penerbitan Kode Billing e-Billing DJP',
      },
    ],
    totalPajak: 200000,
    totalNetto: 4800000,
    metodePembayaran: 'TRANSFER',
    namaBankVendor: 'Bank BRI',
    noRekeningVendor: '4708-01-003922-53-1',
    keterangan: 'Supervisi kemajuan fisik mingguan dan uji slump beton',
    checklist: {
      notaFaktur: true,
      kwitansi: true,
      buktiPembayaran: true,
      buktiPajak: false, // Belum setor
      dokumenPendukung: true,
      dokumentasiBarang: true,
      dokumenLainnya: false,
    },
    statusDokumen: 'BELUM_LENGKAP',
    catatanKelengkapan: 'Laporan pengawasan mingguan ada, menunggu pembayaran billing PPh Pengawas 4%.',
    attachments: [],
    isDemo: true,
    createdAt: '2026-03-22T09:30:00.000Z',
    updatedAt: '2026-03-22T09:30:00.000Z',
    createdBy: 'Bendahara Revitalisasi',
  },
];

export const defaultDemoKasMovements: KasMovement[] = [
  {
    id: 'mov-demo-1',
    tanggal: '2026-03-01',
    nomorBukti: 'KAS-IN-01/REV/2026',
    tipe: 'PENERIMAAN_DANA',
    uraian: 'Penerimaan Penyaluran Dana Revitalisasi SDN 1 Medas TA 2026 Tahap 1 (70%) ke Rekening Bank BRI No. 470801000168305',
    nominal: 150000000,
    dariAkun: 'EKSTERNAL',
    keAkun: 'BANK',
    keterangan: 'Pencairan dana tahap 1 berdasarkan Perjanjian Kerja Sama (PKS)',
    createdAt: '2026-03-01T08:00:00.000Z',
    createdBy: 'Bendahara Revitalisasi',
    isDemo: true,
  },
  {
    id: 'mov-demo-2',
    tanggal: '2026-03-07',
    nomorBukti: 'TRK-01/REV/2026',
    tipe: 'TARIK_TUNAI',
    uraian: 'Penarikan Tunai dari Rekening Bank untuk Kas Tunai Operasional & Upah Mandor/Tukang Tahap 1',
    nominal: 10000000,
    dariAkun: 'BANK',
    keAkun: 'TUNAI',
    keterangan: 'Penarikan tunai di teller Bank BRI',
    createdAt: '2026-03-07T09:30:00.000Z',
    createdBy: 'Bendahara Revitalisasi',
    isDemo: true,
  },
];

export const defaultAuditLogs: AuditLog[] = [
  {
    id: 'log-1',
    timestamp: '2026-03-02T09:15:00.000Z',
    user: 'Operator Revitalisasi',
    role: 'OPERATOR',
    activity: 'Tambah Transaksi',
    referenceNumber: '001/REV-SDN1MEDAS/2026',
    keterangan: 'Input transaksi UD Mitra Bangunan Medas (Rp 8.420.000)',
  },
  {
    id: 'log-2',
    timestamp: '2026-03-04T11:20:00.000Z',
    user: 'Bendahara Revitalisasi',
    role: 'ADMIN',
    activity: 'Update Status Pajak',
    referenceNumber: '001/REV-SDN1MEDAS/2026',
    keterangan: 'Input bukti setor PPh 22 NTPN-89410294819001',
  },
  {
    id: 'log-3',
    timestamp: '2026-03-08T15:30:00.000Z',
    user: 'Bendahara Revitalisasi',
    role: 'ADMIN',
    activity: 'Tambah Transaksi',
    referenceNumber: '002/REV-SDN1MEDAS/2026',
    keterangan: 'Input upah tenaga kerja minggu 1 (Rp 3.360.000)',
  },
  {
    id: 'log-4',
    timestamp: '2026-03-12T10:00:00.000Z',
    user: 'Operator Revitalisasi',
    role: 'OPERATOR',
    activity: 'Tambah Transaksi',
    referenceNumber: '003/REV-SDN1MEDAS/2026',
    keterangan: 'Input transaksi material pasir & batu kali (Rp 6.200.000)',
  },
];

function safeJsonParse<T>(raw: string | null, fallback: T): T {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    const cleaned = raw.replace(/^\uFEFF/, '').trim();
    if (!cleaned) return fallback;
    const parsed = JSON.parse(cleaned);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeSetItem(key: string, value: string): { ok: boolean; quotaExceeded?: boolean } {
  try {
    localStorage.setItem(key, value);
    return { ok: true };
  } catch (err: any) {
    const isQuota =
      err?.name === 'QuotaExceededError' ||
      err?.code === 22 ||
      err?.code === 1014 ||
      /quota/i.test(String(err?.message || ''));
    if (isQuota) {
      // Coba bebaskan ruang dari log audit lama & snooze dulu
      try {
        localStorage.removeItem(STORAGE_KEYS.BACKUP_REMINDER_SNOOZE);
        const rawLogs = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
        if (rawLogs) {
          const logs = JSON.parse(rawLogs);
          if (Array.isArray(logs) && logs.length > 25) {
            localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs.slice(0, 25)));
          }
        }
        localStorage.setItem(key, value);
        return { ok: true };
      } catch {
        return { ok: false, quotaExceeded: true };
      }
    }
    return { ok: false };
  }
}

function toNum(val: unknown, fallback = 0): number {
  if (typeof val === 'number') return Number.isFinite(val) ? val : fallback;
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(/[^\d.,-]/g, '');
    if (!cleaned) return fallback;
    const num = Number(cleaned.includes(',') && !cleaned.includes('.') ? cleaned.replace(',', '.') : cleaned.replace(/,/g, ''));
    return Number.isFinite(num) ? num : fallback;
  }
  return fallback;
}

function toStr(val: unknown, fallback = ''): string {
  if (typeof val === 'string') return val;
  if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  return fallback;
}

function normalizeDateIso(val: unknown, fallback = '2026-01-01'): string {
  const raw = toStr(val, '').trim();
  if (!raw) return fallback;
  // Already YYYY-MM-DD or YYYY-MM-DDTHH:mm...
  const isoMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const y = isoMatch[1];
    const m = isoMatch[2].padStart(2, '0');
    const d = isoMatch[3].padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  // DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmyMatch) {
    const d = dmyMatch[1].padStart(2, '0');
    const m = dmyMatch[2].padStart(2, '0');
    const y = dmyMatch[3];
    return `${y}-${m}-${d}`;
  }
  // DD/MM/YY
  const dmyShort = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2})$/);
  if (dmyShort) {
    const d = dmyShort[1].padStart(2, '0');
    const m = dmyShort[2].padStart(2, '0');
    const y = `20${dmyShort[3]}`;
    return `${y}-${m}-${d}`;
  }
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return fallback;
}

function normalizeSchoolProfile(raw: any): SchoolProfile {
  const obj = raw && typeof raw === 'object' ? raw : {};
  return {
    ...defaultSchoolProfile,
    ...obj,
    namaSekolah: toStr(obj.namaSekolah, defaultSchoolProfile.namaSekolah),
    npsn: toStr(obj.npsn, defaultSchoolProfile.npsn),
    alamat: toStr(obj.alamat, defaultSchoolProfile.alamat),
    desaKelurahan: toStr(obj.desaKelurahan, defaultSchoolProfile.desaKelurahan),
    kecamatan: toStr(obj.kecamatan, defaultSchoolProfile.kecamatan),
    kabupatenKota: toStr(obj.kabupatenKota, defaultSchoolProfile.kabupatenKota),
    provinsi: toStr(obj.provinsi, defaultSchoolProfile.provinsi),
    kodePos: toStr(obj.kodePos, defaultSchoolProfile.kodePos),
    namaProgram: toStr(obj.namaProgram, defaultSchoolProfile.namaProgram),
    tahunAnggaran: toStr(obj.tahunAnggaran, defaultSchoolProfile.tahunAnggaran) || '2026',
    namaKepalaSekolah: toStr(obj.namaKepalaSekolah, defaultSchoolProfile.namaKepalaSekolah),
    nipKepalaSekolah: toStr(obj.nipKepalaSekolah, defaultSchoolProfile.nipKepalaSekolah),
    namaBendahara: toStr(obj.namaBendahara, defaultSchoolProfile.namaBendahara),
    nipBendahara: toStr(obj.nipBendahara, defaultSchoolProfile.nipBendahara),
    namaKetuaP2sp: toStr(obj.namaKetuaP2sp, defaultSchoolProfile.namaKetuaP2sp || ''),
    nipKetuaP2sp: toStr(obj.nipKetuaP2sp, defaultSchoolProfile.nipKetuaP2sp || '-'),
    namaPpk: toStr(obj.namaPpk, defaultSchoolProfile.namaPpk),
    nipPpk: toStr(obj.nipPpk, defaultSchoolProfile.nipPpk),
    noTelp: toStr(obj.noTelp, defaultSchoolProfile.noTelp),
    email: toStr(obj.email, defaultSchoolProfile.email),
  };
}

function normalizeVendor(raw: any, idx: number): Vendor {
  const obj = raw && typeof raw === 'object' ? raw : {};
  return {
    id: toStr(obj.id, `vnd-${idx + 1}`),
    namaToko: toStr(obj.namaToko, `Penyedia #${idx + 1}`),
    namaPemilik: toStr(obj.namaPemilik, '-'),
    npwpNik: toStr(obj.npwpNik, '-'),
    nitku: obj.nitku ? toStr(obj.nitku) : undefined,
    alamat: toStr(obj.alamat, '-'),
    noHp: toStr(obj.noHp, '-'),
    namaBank: obj.namaBank ? toStr(obj.namaBank) : undefined,
    noRekening: obj.noRekening ? toStr(obj.noRekening) : undefined,
    keterangan: obj.keterangan ? toStr(obj.keterangan) : undefined,
    isDemo: Boolean(obj.isDemo),
  };
}

function normalizeTaxSetting(raw: any, idx: number): TaxSetting {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const sifat =
    obj.sifatPajak === 'PUNGUTAN' || obj.sifatPajak === 'TIDAK_DIPOTONG' || obj.sifatPajak === 'POTONGAN'
      ? obj.sifatPajak
      : 'POTONGAN';
  const dpp =
    obj.dasarPengenaan === 'DPP_100_111' ||
    obj.dasarPengenaan === 'DPP_100_112' ||
    obj.dasarPengenaan === 'CUSTOM' ||
    obj.dasarPengenaan === 'BRUTO'
      ? obj.dasarPengenaan
      : 'BRUTO';
  return {
    id: toStr(obj.id, `tax-${idx + 1}`),
    kodePajak: toStr(obj.kodePajak, `PJK-${idx + 1}`),
    namaPajak: toStr(obj.namaPajak, toStr(obj.kodePajak, 'Pajak')),
    dasarPengenaan: dpp,
    tarifPersen: toNum(obj.tarifPersen, 0),
    sifatPajak: sifat,
    keterangan: toStr(obj.keterangan, ''),
    statusAktif: typeof obj.statusAktif === 'boolean' ? obj.statusAktif : true,
  };
}

function normalizeTransaction(raw: any, idx: number): Transaction {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const id = toStr(obj.id, `trx-restored-${idx + 1}`);
  const tanggalTransaksi = normalizeDateIso(obj.tanggalTransaksi, '2026-01-01');

  const rawItems = Array.isArray(obj.items) ? obj.items : [];
  const items = rawItems.map((it: any, iIdx: number) => {
    const vol = toNum(it?.volume, 1);
    const harga = toNum(it?.hargaSatuan, 0);
    const jumlah = toNum(it?.jumlah, Math.round(vol * harga));
    return {
      id: toStr(it?.id, `${id}-item-${iIdx + 1}`),
      uraian: toStr(it?.uraian, toStr(obj.uraianBelanja, 'Item Belanja')),
      volume: vol > 0 ? vol : 1,
      satuan: toStr(it?.satuan, 'Unit'),
      hargaSatuan: harga,
      jumlah,
    };
  });

  const rawPajakList = Array.isArray(obj.pajakList) ? obj.pajakList : [];
  const pajakList: Transaction['pajakList'] = rawPajakList.map((p: any, pIdx: number) => {
    const sifat: 'POTONGAN' | 'PUNGUTAN' | 'TIDAK_DIPOTONG' =
      p?.sifatPajak === 'PUNGUTAN' || p?.sifatPajak === 'TIDAK_DIPOTONG' || p?.sifatPajak === 'POTONGAN'
        ? p.sifatPajak
        : 'POTONGAN';
    const statusSetor: 'BELUM_SETOR' | 'SUDAH_SETOR' =
      p?.statusSetor === 'SUDAH_SETOR' ? 'SUDAH_SETOR' : 'BELUM_SETOR';
    return {
      id: toStr(p?.id, `${id}-tax-${pIdx + 1}`),
      taxSettingId: toStr(p?.taxSettingId, ''),
      kodePajak: toStr(p?.kodePajak, 'PAJAK'),
      namaPajak: toStr(p?.namaPajak, toStr(p?.kodePajak, 'Pajak')),
      dasarPengenaanType: toStr(p?.dasarPengenaanType, 'BRUTO'),
      dasarPengenaanNilai: toNum(p?.dasarPengenaanNilai, 0),
      tarifPersen: toNum(p?.tarifPersen, 0),
      nilaiPajak: toNum(p?.nilaiPajak, 0),
      sifatPajak: sifat,
      nomorBuktiSetor: p?.nomorBuktiSetor ? toStr(p.nomorBuktiSetor) : undefined,
      tanggalSetor: p?.tanggalSetor ? normalizeDateIso(p.tanggalSetor, tanggalTransaksi) : undefined,
      statusSetor,
      metodeSetor:
        p?.metodeSetor === 'TUNAI' || p?.metodeSetor === 'BANK' || p?.metodeSetor === 'AUTO'
          ? p.metodeSetor
          : undefined,
      keteranganSetor: p?.keteranganSetor ? toStr(p.keteranganSetor) : undefined,
      jenisBuktiPajak: p?.jenisBuktiPajak ? toStr(p.jenisBuktiPajak) : undefined,
      nomorBuktiPajak: p?.nomorBuktiPajak ? toStr(p.nomorBuktiPajak) : undefined,
      nomorBuktiTransaksiSetor: p?.nomorBuktiTransaksiSetor ? toStr(p.nomorBuktiTransaksiSetor) : undefined,
    };
  });

  const itemsSum = items.reduce((s: number, it: any) => s + it.jumlah, 0);
  const totalBruto = toNum(obj.totalBruto, itemsSum);
  const calculatedTaxSum = pajakList
    .filter((p) => p.sifatPajak !== 'TIDAK_DIPOTONG')
    .reduce((s: number, p) => s + p.nilaiPajak, 0);
  const totalPajak = toNum(obj.totalPajak, calculatedTaxSum);
  const totalNetto = toNum(obj.totalNetto, Math.max(0, totalBruto - calculatedTaxSum));

  const rawChecklist = obj.checklist && typeof obj.checklist === 'object' ? obj.checklist : {};
  const rawAttachments = Array.isArray(obj.attachments) ? obj.attachments : [];

  return {
    id,
    nomorTransaksi: toStr(obj.nomorTransaksi, `TRX-${idx + 1}`),
    nomorBukti: toStr(obj.nomorBukti, `BKU-${idx + 1}`),
    nomorKwitansi: toStr(obj.nomorKwitansi, `KW-${idx + 1}`),
    nomorBast: obj.nomorBast ? toStr(obj.nomorBast) : undefined,
    nomorFakturNota: toStr(obj.nomorFakturNota, '-'),
    tanggalTransaksi,
    vendorId: toStr(obj.vendorId, ''),
    namaVendor: toStr(obj.namaVendor, 'Rekanan / Toko'),
    npwpNikVendor: toStr(obj.npwpNikVendor, '-'),
    alamatVendor: toStr(obj.alamatVendor, '-'),
    jenisBelanjaId: toStr(obj.jenisBelanjaId, 'exp-1'),
    namaJenisBelanja: toStr(obj.namaJenisBelanja, 'Belanja Barang & Material'),
    kegiatanId: toStr(obj.kegiatanId, 'act-1'),
    namaKegiatan: toStr(obj.namaKegiatan, 'Rehabilitasi Sarana Sekolah'),
    sumberDanaId: toStr(obj.sumberDanaId, 'fnd-1'),
    namaSumberDana: toStr(obj.namaSumberDana, 'Revitalisasi SDN 1 Medas TA 2026'),
    uraianBelanja: toStr(obj.uraianBelanja, items[0]?.uraian || 'Belanja Revitalisasi'),
    items,
    totalBruto,
    pajakList,
    totalPajak,
    totalNetto,
    metodePembayaran: obj.metodePembayaran === 'TUNAI' ? 'TUNAI' : 'TRANSFER',
    namaBankVendor: obj.namaBankVendor ? toStr(obj.namaBankVendor) : undefined,
    noRekeningVendor: obj.noRekeningVendor ? toStr(obj.noRekeningVendor) : undefined,
    keterangan: obj.keterangan ? toStr(obj.keterangan) : undefined,
    checklist: {
      notaFaktur: Boolean(rawChecklist.notaFaktur),
      kwitansi: Boolean(rawChecklist.kwitansi),
      buktiPembayaran: Boolean(rawChecklist.buktiPembayaran),
      buktiPajak: Boolean(rawChecklist.buktiPajak),
      dokumenPendukung: Boolean(rawChecklist.dokumenPendukung),
      dokumentasiBarang: Boolean(rawChecklist.dokumentasiBarang),
      dokumenLainnya: Boolean(rawChecklist.dokumenLainnya),
    },
    statusDokumen:
      obj.statusDokumen === 'LENGKAP' || obj.statusDokumen === 'PERLU_DIPERIKSA' || obj.statusDokumen === 'BELUM_LENGKAP'
        ? obj.statusDokumen
        : 'BELUM_LENGKAP',
    catatanKelengkapan: obj.catatanKelengkapan ? toStr(obj.catatanKelengkapan) : undefined,
    attachments: rawAttachments
      .filter((att: any) => att && typeof att === 'object')
      .map((att: any, aIdx: number) => ({
        id: toStr(att.id, `${id}-att-${aIdx + 1}`),
        name: toStr(att.name, `Lampiran-${aIdx + 1}`),
        type: toStr(att.type, 'application/octet-stream'),
        dataUrl: toStr(att.dataUrl, ''),
        size: toNum(att.size, 0),
        kategori:
          att.kategori === 'NOTA' ||
          att.kategori === 'BUKTI_BAYAR' ||
          att.kategori === 'BUKTI_PAJAK' ||
          att.kategori === 'DOKUMENTASI' ||
          att.kategori === 'LAINNYA'
            ? att.kategori
            : 'LAINNYA',
        uploadedAt: toStr(att.uploadedAt, new Date().toISOString()),
      })),
    isDemo: Boolean(obj.isDemo),
    createdAt: toStr(obj.createdAt, new Date().toISOString()),
    updatedAt: toStr(obj.updatedAt, new Date().toISOString()),
    createdBy: toStr(obj.createdBy, 'Bendahara'),
  };
}

function normalizeKasMovement(raw: any, idx: number): KasMovement {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const validTypes = [
    'PENERIMAAN_DANA',
    'TARIK_TUNAI',
    'SETOR_TUNAI',
    'BUNGA_BANK',
    'BIAYA_ADMIN_BANK',
    'LAINNYA',
  ];
  const tipe = validTypes.includes(obj.tipe) ? obj.tipe : 'LAINNYA';
  const dariAkun = obj.dariAkun === 'BANK' || obj.dariAkun === 'TUNAI' || obj.dariAkun === 'EKSTERNAL' ? obj.dariAkun : 'EKSTERNAL';
  const keAkun = obj.keAkun === 'BANK' || obj.keAkun === 'TUNAI' || obj.keAkun === 'KAS_NEGARA' ? obj.keAkun : 'BANK';

  return {
    id: toStr(obj.id, `mov-restored-${idx + 1}`),
    tanggal: normalizeDateIso(obj.tanggal, '2026-01-01'),
    nomorBukti: toStr(obj.nomorBukti, `KAS-${idx + 1}`),
    tipe,
    uraian: toStr(obj.uraian, 'Mutasi Kas'),
    nominal: toNum(obj.nominal, 0),
    dariAkun,
    keAkun,
    keterangan: obj.keterangan ? toStr(obj.keterangan) : undefined,
    createdAt: toStr(obj.createdAt, new Date().toISOString()),
    createdBy: toStr(obj.createdBy, 'Bendahara'),
    isDemo: Boolean(obj.isDemo),
  };
}

function normalizeAuditLog(raw: any, idx: number): AuditLog {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const role: UserRole =
    obj.role === 'ADMIN' || obj.role === 'OPERATOR' || obj.role === 'VIEWER' ? obj.role : 'ADMIN';
  return {
    id: toStr(obj.id, `log-${idx + 1}`),
    timestamp: toStr(obj.timestamp, new Date().toISOString()),
    user: toStr(obj.user, 'Administrator'),
    role,
    activity: toStr(obj.activity, 'Aktivitas Sistem'),
    referenceNumber: toStr(obj.referenceNumber, '-'),
    keterangan: toStr(obj.keterangan, ''),
  };
}

export interface BackupInspectionResult {
  isValid: boolean;
  error?: string;
  payload?: any;
  summary?: {
    app: string;
    version: string;
    formatRevision: string;
    exportedAt: string;
    schoolName: string;
    tahunAnggaran: string;
    transactionsCount: number;
    kasMovementsCount: number;
    vendorsCount: number;
  };
}

export interface RestoreBackupResult {
  success: boolean;
  error?: string;
  warning?: string;
  stats?: {
    transactions: number;
    kasMovements: number;
    vendors: number;
  };
}

export class StorageService {
  private static _hasInitializedOnce = false;

  static initStorage(): void {
    if (typeof window === 'undefined') return;
    if (StorageService._hasInitializedOnce) return;
    StorageService._hasInitializedOnce = true;

    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    const isCustomOrRestored = localStorage.getItem(STORAGE_KEYS.CUSTOM_OR_RESTORED) === 'true';

    if (!initialized) {
      safeSetItem(STORAGE_KEYS.SCHOOL, JSON.stringify(defaultSchoolProfile));
      safeSetItem(STORAGE_KEYS.VENDORS, JSON.stringify(defaultVendors));
      safeSetItem(STORAGE_KEYS.EXPENSE_TYPES, JSON.stringify(defaultExpenseTypes));
      safeSetItem(STORAGE_KEYS.TAX_SETTINGS, JSON.stringify(defaultTaxSettings));
      safeSetItem(STORAGE_KEYS.FUND_SOURCES, JSON.stringify(defaultFundSources));
      safeSetItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(defaultActivities));
      safeSetItem(STORAGE_KEYS.NUMBERING, JSON.stringify(defaultNumberingConfig));
      safeSetItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(defaultDemoTransactions));
      safeSetItem(STORAGE_KEYS.KAS_MOVEMENTS, JSON.stringify(defaultDemoKasMovements));
      safeSetItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(defaultAuditLogs));
      safeSetItem(STORAGE_KEYS.USER_ROLE, 'ADMIN');
      safeSetItem(STORAGE_KEYS.INITIALIZED, 'true');
      return;
    }

    // Jika data sudah berasal dari Restore Backup / Reset / Hapus Demo, JANGAN timpa atau suntik ulang data demo!
    if (isCustomOrRestored) {
      StorageService.repairAndNormalizeAll();
      return;
    }

    // Initialize KAS_MOVEMENTS only if not yet present on non-restored legacy storage
    if (!localStorage.getItem(STORAGE_KEYS.KAS_MOVEMENTS)) {
      safeSetItem(STORAGE_KEYS.KAS_MOVEMENTS, JSON.stringify(defaultDemoKasMovements));
    }

    // Always run non-destructive scrubbing only on legacy demo storage
    try {
      // 1. School Profile & Officials Sync (hanya jika belum pernah disesuaikan atau masih profil lama Lombok Barat)
      const schoolRaw = localStorage.getItem(STORAGE_KEYS.SCHOOL);
      if (schoolRaw) {
        const sc = safeJsonParse<any>(schoolRaw, null);
        if (sc && typeof sc === 'object') {
          let changed = false;
          if (/DAK\s*Fisik/i.test(schoolRaw)) {
            sc.namaProgram = (sc.namaProgram || '').replace(/DAK\s*Fisik\s*[-–—]?\s*/gi, '').trim() || 'Revitalisasi SD NEGERI 1 MEDAS';
            changed = true;
          }
          if (
            sc.kabupatenKota === 'Kabupaten Lombok Barat' ||
            /Lombok\s*Barat/i.test(sc.kabupatenKota || '') ||
            /Gunungsari/i.test(sc.kecamatan || '') ||
            sc.namaSekolah === 'SDN 1 Medas'
          ) {
          sc.namaSekolah = 'SD NEGERI 1 MEDAS';
          sc.kabupatenKota = 'Lombok Tengah';
          sc.alamat = 'Dusun Bagu Dasan';
          sc.desaKelurahan = 'Desa Bagu';
          sc.kecamatan = 'Kecamatan Pringgarata';
          sc.kodePos = '83562';
          if (!sc.namaProgram || /SDN 1 Medas/i.test(sc.namaProgram)) {
            sc.namaProgram = 'Revitalisasi SD NEGERI 1 MEDAS';
          }
          changed = true;
        }
          if (
            sc.namaSekolah === 'SD NEGERI 1 MEDAS' &&
            (sc.namaBendahara !== 'MAHZAL HADI, S. Pd. M. Pd' ||
              sc.nipKepalaSekolah !== '197112312006041119' ||
              !sc.namaKetuaP2sp ||
              sc.namaPpk !== 'LALU SUHERMAN')
          ) {
            sc.namaKepalaSekolah = 'MUHAMAD HAKIM, S. Pd.I';
            sc.nipKepalaSekolah = '197112312006041119';
            sc.namaBendahara = 'MAHZAL HADI, S. Pd. M. Pd';
            sc.nipBendahara = '198607212019031001';
            sc.namaKetuaP2sp = sc.namaKetuaP2sp || 'Lalu Dedi Kurniawan';
            sc.nipKetuaP2sp = sc.nipKetuaP2sp || '-';
            sc.namaPpk = 'LALU SUHERMAN';
            sc.nipPpk = '-';
            changed = true;
          }
          if (changed) {
            safeSetItem(STORAGE_KEYS.SCHOOL, JSON.stringify(sc));
          }
        }
      }

      // 2. Fund Sources
      const fundsRaw = localStorage.getItem(STORAGE_KEYS.FUND_SOURCES);
      if (fundsRaw && /DAK\s*Fisik/i.test(fundsRaw)) {
        const funds = JSON.parse(fundsRaw);
        const cleanedFunds = funds.map((f: any) => ({
          ...f,
          nama: (f.nama || '').replace(/DAK\s*Fisik\s*[-–—]?\s*/gi, '').trim() || 'Revitalisasi SDN 1 Medas TA 2026',
        }));
        localStorage.setItem(STORAGE_KEYS.FUND_SOURCES, JSON.stringify(cleanedFunds));
      }

      // 3. Transactions
      const trxRaw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      if (trxRaw && /DAK\s*Fisik/i.test(trxRaw)) {
        const trxs = JSON.parse(trxRaw);
        const cleanedTrxs = trxs.map((t: any) => ({
          ...t,
          namaSumberDana: (t.namaSumberDana || '').replace(/DAK\s*Fisik\s*[-–—]?\s*/gi, '').trim() || 'Revitalisasi SDN 1 Medas TA 2026',
          uraianBelanja: (t.uraianBelanja || '').replace(/DAK\s*Fisik\s*[-–—]?\s*/gi, '').trim(),
        }));
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(cleanedTrxs));
      }

      // 4. Kas Movements
      const kasRaw = localStorage.getItem(STORAGE_KEYS.KAS_MOVEMENTS);
      if (kasRaw && (/DAK\s*Fisik/i.test(kasRaw) || /Bank\s*NTB/i.test(kasRaw) || /0020100488210/i.test(kasRaw))) {
        const kasses = JSON.parse(kasRaw);
        const cleanedKasses = kasses.map((k: any) => ({
          ...k,
          uraian: (k.uraian || '')
            .replace(/DAK\s*Fisik\s*[-–—]?\s*/gi, '')
            .replace(/Bank\s*NTB\s*Syariah/gi, 'Bank BRI No. 470801000168305')
            .replace(/0020100488210/g, '470801000168305')
            .trim() || 'Revitalisasi SDN 1 Medas TA 2026',
          keterangan: (k.keterangan || '')
            .replace(/Bank\s*NTB\s*Syariah/gi, 'Bank BRI')
            .trim(),
        }));
        localStorage.setItem(STORAGE_KEYS.KAS_MOVEMENTS, JSON.stringify(cleanedKasses));
      }

      // 5. Ensure Pajak Retribusi MBLB and PPh Perencana / Pengawas are synced in tax settings
      const taxSettingsRaw = localStorage.getItem(STORAGE_KEYS.TAX_SETTINGS);
      if (taxSettingsRaw) {
        let currentTaxes: TaxSetting[] = JSON.parse(taxSettingsRaw);
        let taxesChanged = false;

        if (!currentTaxes.some((t) => t.id === 'tax-retribusi-mblb' || t.kodePajak === 'RETRIBUSI-MBLB')) {
          currentTaxes.push({
            id: 'tax-retribusi-mblb',
            kodePajak: 'RETRIBUSI-MBLB',
            namaPajak: 'Pajak Retribusi MBLB / Galian C (Kab. Lombok Tengah)',
            dasarPengenaan: 'CUSTOM',
            tarifPersen: 20,
            sifatPajak: 'POTONGAN',
            keterangan: 'Pajak Daerah MBLB Kab. Lombok Tengah (SK Gub NTB No. 500.10.25.7-631 Th 2024: 20% dari Nilai Standar Patokan per m3/Kg)',
            statusAktif: true,
          });
          taxesChanged = true;
        }

        // PPh Perencana 3%
        const existingPerencana = currentTaxes.find((t) => t.id === 'tax-pph-perencana' || t.kodePajak === 'PPh Perencana');
        if (!existingPerencana) {
          currentTaxes.push({
            id: 'tax-pph-perencana',
            kodePajak: 'PPh Perencana',
            namaPajak: 'PPh Perencana (3%) - Jasa Perencanaan Konstruksi',
            dasarPengenaan: 'BRUTO',
            tarifPersen: 3,
            sifatPajak: 'POTONGAN',
            keterangan: 'PPh Jasa Konsultansi Perencanaan Konstruksi Revitalisasi Sekolah (3% Sesuai PP 9/2022)',
            statusAktif: true,
          });
          taxesChanged = true;
        } else {
          if (existingPerencana.tarifPersen !== 3 || !existingPerencana.statusAktif) {
            existingPerencana.tarifPersen = 3;
            existingPerencana.statusAktif = true;
            existingPerencana.namaPajak = 'PPh Perencana (3%) - Jasa Perencanaan Konstruksi';
            taxesChanged = true;
          }
        }

        // PPh Pengawas 4%
        const existingPengawas = currentTaxes.find((t) => t.id === 'tax-pph-pengawas' || t.kodePajak === 'PPh Pengawas');
        if (!existingPengawas) {
          currentTaxes.push({
            id: 'tax-pph-pengawas',
            kodePajak: 'PPh Pengawas',
            namaPajak: 'PPh Pengawas (4%) - Jasa Pengawasan Konstruksi',
            dasarPengenaan: 'BRUTO',
            tarifPersen: 4,
            sifatPajak: 'POTONGAN',
            keterangan: 'PPh Jasa Konsultansi Pengawasan Teknis Lapangan Revitalisasi Sekolah (4% Sesuai PP 9/2022)',
            statusAktif: true,
          });
          taxesChanged = true;
        } else {
          if (existingPengawas.tarifPersen !== 4 || !existingPengawas.statusAktif) {
            existingPengawas.tarifPersen = 4;
            existingPengawas.statusAktif = true;
            existingPengawas.namaPajak = 'PPh Pengawas (4%) - Jasa Pengawasan Konstruksi';
            taxesChanged = true;
          }
        }

        if (taxesChanged) {
          localStorage.setItem(STORAGE_KEYS.TAX_SETTINGS, JSON.stringify(currentTaxes));
        }
      }

      // 6. Ensure consultant vendors exist ONLY if demo vendors exist
      const vendorsRaw = localStorage.getItem(STORAGE_KEYS.VENDORS);
      if (vendorsRaw) {
        const currentVendors = safeJsonParse<Vendor[]>(vendorsRaw, []);
        if (Array.isArray(currentVendors) && currentVendors.some((v) => v?.isDemo)) {
          let vendorsChanged = false;
          if (!currentVendors.some((v) => v.id === 'vnd-5')) {
            const v5 = defaultVendors.find((v) => v.id === 'vnd-5');
            if (v5) {
              currentVendors.push(v5);
              vendorsChanged = true;
            }
          }
          if (!currentVendors.some((v) => v.id === 'vnd-6')) {
            const v6 = defaultVendors.find((v) => v.id === 'vnd-6');
            if (v6) {
              currentVendors.push(v6);
              vendorsChanged = true;
            }
          }
          if (vendorsChanged) {
            safeSetItem(STORAGE_KEYS.VENDORS, JSON.stringify(currentVendors));
          }
        }
      }

      if (trxRaw) {
        const parsedTrxs = safeJsonParse<any[]>(trxRaw, []);
        if (Array.isArray(parsedTrxs) && parsedTrxs.some((t: any) => t?.isDemo)) {
          let trxChanged = false;
          const trxs = parsedTrxs.map((t: any) => {
            if (t?.id === 'demo-trx-3') {
              const hasRetribusi = t.pajakList?.some((p: any) => p.kodePajak === 'RETRIBUSI-MBLB');
              if (!hasRetribusi) {
                const retribusiItem = {
                  id: 'tax-item-mblb-3',
                  taxSettingId: 'tax-retribusi-mblb',
                  kodePajak: 'RETRIBUSI-MBLB',
                  namaPajak: 'Pajak Retribusi MBLB / Galian C (Kab. Lombok Tengah)',
                  dasarPengenaanType: 'CUSTOM',
                  dasarPengenaanNilai: 730000,
                  tarifPersen: 20,
                  nilaiPajak: 146000,
                  sifatPajak: 'POTONGAN',
                  statusSetor: 'SUDAH_SETOR',
                  nomorBuktiSetor: 'SKPD-MBLB-LOTENG/03/2026-004',
                  tanggalSetor: '2026-03-14',
                  keteranganSetor: 'Disetor ke Kas Daerah Bapenda Kab. Lombok Tengah (SK Gub NTB No. 500.10.25.7-631 Tahun 2024)',
                };
                trxChanged = true;
                const newPajakList = [...(t.pajakList || []), retribusiItem];
                const totalP = newPajakList.reduce((acc: number, cur: any) => acc + (cur.nilaiPajak || 0), 0);
                return {
                  ...t,
                  pajakList: newPajakList,
                  totalPajak: totalP,
                  totalNetto: Math.max(0, (t.totalBruto || 0) - totalP),
                };
              }
            }
            return t;
          });

          if (!trxs.some((t: any) => t?.id === 'demo-trx-4')) {
            const t4 = defaultDemoTransactions.find((t) => t.id === 'demo-trx-4');
            if (t4) {
              trxs.push(t4);
              trxChanged = true;
            }
          }
          if (!trxs.some((t: any) => t?.id === 'demo-trx-5')) {
            const t5 = defaultDemoTransactions.find((t) => t.id === 'demo-trx-5');
            if (t5) {
              trxs.push(t5);
              trxChanged = true;
            }
          }

          if (trxChanged) {
            safeSetItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(trxs));
          }
        }
      }
    } catch (e) {
      console.error('Migration scrubber error', e);
    }

    StorageService.repairAndNormalizeAll();
  }

  static repairAndNormalizeAll(): void {
    if (typeof window === 'undefined') return;
    try {
      StorageService.saveSchool(StorageService.getSchool());
      StorageService.saveVendors(StorageService.getVendors());
      StorageService.saveExpenseTypes(StorageService.getExpenseTypes());
      StorageService.saveTaxSettings(StorageService.getTaxSettings());
      StorageService.saveFundSources(StorageService.getFundSources());
      StorageService.saveActivities(StorageService.getActivities());
      StorageService.saveNumberingConfig(StorageService.getNumberingConfig());
      StorageService.saveTransactions(StorageService.getTransactions());
      StorageService.saveKasMovements(StorageService.getKasMovements());
      StorageService.saveBudgetBalanceConfig(StorageService.getBudgetBalanceConfig());
    } catch (e) {
      console.error('Repair & normalize warning:', e);
    }
  }

  static getSchool(): SchoolProfile {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SCHOOL);
      return data ? normalizeSchoolProfile(safeJsonParse(data, defaultSchoolProfile)) : defaultSchoolProfile;
    } catch {
      return defaultSchoolProfile;
    }
  }

  static saveSchool(school: SchoolProfile): void {
    safeSetItem(STORAGE_KEYS.SCHOOL, JSON.stringify(normalizeSchoolProfile(school)));
  }

  static getVendors(): Vendor[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.VENDORS);
      if (!data) return defaultVendors;
      const parsed = safeJsonParse<any>(data, null);
      if (!Array.isArray(parsed)) return defaultVendors;
      return parsed.map((v, idx) => normalizeVendor(v, idx));
    } catch {
      return defaultVendors;
    }
  }

  static saveVendors(vendors: Vendor[]): void {
    const clean = Array.isArray(vendors) ? vendors.map((v, idx) => normalizeVendor(v, idx)) : [];
    safeSetItem(STORAGE_KEYS.VENDORS, JSON.stringify(clean));
  }

  static getExpenseTypes(): ExpenseType[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EXPENSE_TYPES);
      if (!data) return defaultExpenseTypes;
      const parsed = safeJsonParse<any>(data, null);
      if (!Array.isArray(parsed) || parsed.length === 0) return defaultExpenseTypes;
      return parsed
        .filter((e) => e && typeof e === 'object')
        .map((e, idx) => ({
          id: toStr(e.id, `exp-${idx + 1}`),
          kode: toStr(e.kode, `EXP-${idx + 1}`),
          nama: toStr(e.nama, 'Belanja Lainnya'),
          keterangan: e.keterangan ? toStr(e.keterangan) : undefined,
        }));
    } catch {
      return defaultExpenseTypes;
    }
  }

  static saveExpenseTypes(list: ExpenseType[]): void {
    safeSetItem(STORAGE_KEYS.EXPENSE_TYPES, JSON.stringify(Array.isArray(list) ? list : defaultExpenseTypes));
  }

  static getTaxSettings(): TaxSetting[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TAX_SETTINGS);
      const parsed = data ? safeJsonParse<any>(data, null) : null;
      const list: TaxSetting[] =
        Array.isArray(parsed) && parsed.length > 0
          ? parsed.map((t, idx) => normalizeTaxSetting(t, idx))
          : defaultTaxSettings;
      if (!list.some((t) => t.id === 'tax-retribusi-mblb' || t.kodePajak === 'RETRIBUSI-MBLB')) {
        const retribusiSetting: TaxSetting = {
          id: 'tax-retribusi-mblb',
          kodePajak: 'RETRIBUSI-MBLB',
          namaPajak: 'Pajak Retribusi MBLB / Galian C (Kab. Lombok Tengah)',
          dasarPengenaan: 'CUSTOM',
          tarifPersen: 20,
          sifatPajak: 'POTONGAN',
          keterangan: 'Pajak Daerah MBLB Kab. Lombok Tengah (SK Gub NTB No. 500.10.25.7-631 Th 2024: 20% dari Nilai Standar Patokan per m3/Kg)',
          statusAktif: true,
        };
        const updated = [...list, retribusiSetting];
        safeSetItem(STORAGE_KEYS.TAX_SETTINGS, JSON.stringify(updated));
        return updated;
      }
      return list;
    } catch {
      return defaultTaxSettings;
    }
  }

  static saveTaxSettings(list: TaxSetting[]): void {
    const clean = Array.isArray(list) ? list.map((t, idx) => normalizeTaxSetting(t, idx)) : defaultTaxSettings;
    safeSetItem(STORAGE_KEYS.TAX_SETTINGS, JSON.stringify(clean));
  }

  static getFundSources(): FundSource[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.FUND_SOURCES);
      if (!data) return defaultFundSources;
      const parsed = safeJsonParse<any>(data, null);
      if (!Array.isArray(parsed) || parsed.length === 0) return defaultFundSources;
      return parsed
        .filter((f) => f && typeof f === 'object')
        .map((f, idx) => ({
          id: toStr(f.id, `fnd-${idx + 1}`),
          kode: toStr(f.kode, `FND-${idx + 1}`),
          nama: toStr(f.nama, 'Sumber Dana'),
          keterangan: f.keterangan ? toStr(f.keterangan) : undefined,
        }));
    } catch {
      return defaultFundSources;
    }
  }

  static saveFundSources(list: FundSource[]): void {
    safeSetItem(STORAGE_KEYS.FUND_SOURCES, JSON.stringify(Array.isArray(list) ? list : defaultFundSources));
  }

  static getActivities(): ActivityProject[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ACTIVITIES);
      if (!data) return defaultActivities;
      const parsed = safeJsonParse<any>(data, null);
      if (!Array.isArray(parsed) || parsed.length === 0) return defaultActivities;
      return parsed
        .filter((a) => a && typeof a === 'object')
        .map((a, idx) => ({
          id: toStr(a.id, `act-${idx + 1}`),
          kode: toStr(a.kode, `KEG-${idx + 1}`),
          nama: toStr(a.nama, 'Kegiatan Revitalisasi'),
          keterangan: a.keterangan ? toStr(a.keterangan) : undefined,
        }));
    } catch {
      return defaultActivities;
    }
  }

  static saveActivities(list: ActivityProject[]): void {
    safeSetItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(Array.isArray(list) ? list : defaultActivities));
  }

  static getNumberingConfig(): NumberingConfig {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.NUMBERING);
      const parsed = data ? safeJsonParse<any>(data, {}) : {};
      return {
        ...defaultNumberingConfig,
        ...(parsed && typeof parsed === 'object' ? parsed : {}),
        nextNumberTrx: Math.max(1, toNum(parsed?.nextNumberTrx, defaultNumberingConfig.nextNumberTrx)),
        nextNumberKwitansi: Math.max(1, toNum(parsed?.nextNumberKwitansi, defaultNumberingConfig.nextNumberKwitansi)),
        nextNumberBast: Math.max(1, toNum(parsed?.nextNumberBast, defaultNumberingConfig.nextNumberBast ?? 1)),
        nextNumberPajak: Math.max(1, toNum(parsed?.nextNumberPajak, defaultNumberingConfig.nextNumberPajak)),
        seqDigits: Math.max(1, toNum(parsed?.seqDigits, defaultNumberingConfig.seqDigits ?? 3)),
      };
    } catch {
      return defaultNumberingConfig;
    }
  }

  static saveNumberingConfig(config: NumberingConfig): void {
    safeSetItem(STORAGE_KEYS.NUMBERING, JSON.stringify({ ...defaultNumberingConfig, ...config }));
  }

  static getTransactions(): Transaction[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      if (!data) return defaultDemoTransactions;
      const parsed = safeJsonParse<any>(data, null);
      if (!Array.isArray(parsed)) return defaultDemoTransactions;
      return parsed
        .filter((t) => t && typeof t === 'object')
        .map((t, idx) => normalizeTransaction(t, idx));
    } catch {
      return defaultDemoTransactions;
    }
  }

  static saveTransactions(transactions: Transaction[]): { ok: boolean; quotaExceeded?: boolean } {
    const clean = Array.isArray(transactions)
      ? transactions.map((t, idx) => normalizeTransaction(t, idx))
      : [];
    return safeSetItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(clean));
  }

  static getKasMovements(): KasMovement[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.KAS_MOVEMENTS);
      if (!data) return defaultDemoKasMovements;
      const parsed = safeJsonParse<any>(data, null);
      if (!Array.isArray(parsed)) return defaultDemoKasMovements;
      return parsed
        .filter((m) => m && typeof m === 'object')
        .map((m, idx) => normalizeKasMovement(m, idx));
    } catch {
      return defaultDemoKasMovements;
    }
  }

  static saveKasMovements(movements: KasMovement[]): { ok: boolean; quotaExceeded?: boolean } {
    const clean = Array.isArray(movements)
      ? movements.map((m, idx) => normalizeKasMovement(m, idx))
      : [];
    return safeSetItem(STORAGE_KEYS.KAS_MOVEMENTS, JSON.stringify(clean));
  }

  static addKasMovement(movement: Omit<KasMovement, 'id' | 'createdAt'>): KasMovement {
    const list = StorageService.getKasMovements();
    const newEntry: KasMovement = {
      ...movement,
      id: `mov-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      createdAt: new Date().toISOString(),
    };
    list.unshift(newEntry);
    StorageService.saveKasMovements(list);
    return newEntry;
  }

  static deleteKasMovement(id: string): void {
    const list = StorageService.getKasMovements().filter((m) => m.id !== id);
    StorageService.saveKasMovements(list);
  }

  static getAuditLogs(): AuditLog[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
      if (!data) return defaultAuditLogs;
      const parsed = safeJsonParse<any>(data, null);
      if (!Array.isArray(parsed)) return defaultAuditLogs;
      return parsed
        .filter((l) => l && typeof l === 'object')
        .map((l, idx) => normalizeAuditLog(l, idx));
    } catch {
      return defaultAuditLogs;
    }
  }

  static addAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>): void {
    try {
      const logs = StorageService.getAuditLogs();
      const newEntry: AuditLog = {
        ...log,
        id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        timestamp: new Date().toISOString(),
      };
      logs.unshift(newEntry);
      if (logs.length > 200) logs.pop();
      safeSetItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs));
    } catch (e) {
      console.error('Failed to write audit log', e);
    }
  }

  static getUserRole(): UserRole {
    try {
      const role = localStorage.getItem(STORAGE_KEYS.USER_ROLE) as UserRole;
      return role === 'ADMIN' || role === 'OPERATOR' || role === 'VIEWER' ? role : 'ADMIN';
    } catch {
      return 'ADMIN';
    }
  }

  static saveUserRole(role: UserRole): void {
    safeSetItem(STORAGE_KEYS.USER_ROLE, role);
  }

  static getBkuPreferences(): BkuPreferences {
    const school = StorageService.getSchool();
    const defaultPlace =
      school.desaKelurahan?.split(',')[0]?.trim() ||
      school.kabupatenKota?.replace('Kabupaten ', '')?.trim() ||
      'Lombok Tengah';
    const defaults: BkuPreferences = {
      selectedMonth: 'ALL',
      startDate: '',
      endDate: '',
      printDate: new Date().toISOString().slice(0, 10),
      printPlace: defaultPlace,
      filterAccount: 'ALL',
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.BKU_PREFERENCES);
      if (!raw) return defaults;
      const parsed = safeJsonParse<any>(raw, {});
      if (!parsed || typeof parsed !== 'object') return defaults;
      const startDate = parsed.startDate ? normalizeDateIso(parsed.startDate, '') : '';
      const endDate = parsed.endDate ? normalizeDateIso(parsed.endDate, '') : '';
      return {
        selectedMonth: toStr(parsed.selectedMonth, defaults.selectedMonth) || 'ALL',
        startDate,
        endDate,
        printDate: parsed.printDate ? normalizeDateIso(parsed.printDate, defaults.printDate) : defaults.printDate,
        printPlace: toStr(parsed.printPlace, defaults.printPlace) || defaults.printPlace,
        filterAccount:
          parsed.filterAccount === 'BANK' || parsed.filterAccount === 'TUNAI'
            ? parsed.filterAccount
            : 'ALL',
      };
    } catch {
      return defaults;
    }
  }

  static saveBkuPreferences(prefs: Partial<BkuPreferences>): BkuPreferences {
    const current = StorageService.getBkuPreferences();
    const next: BkuPreferences = { ...current, ...prefs };
    safeSetItem(STORAGE_KEYS.BKU_PREFERENCES, JSON.stringify(next));
    return next;
  }

  static getBudgetBalanceConfig(): BudgetBalanceConfig {
    try {
      const rawV2 = localStorage.getItem(STORAGE_KEYS.BUDGET_BALANCE_CONFIG);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        return {
          ...DEFAULT_BUDGET_BALANCE_CONFIG,
          ...parsed,
          paguAnggaranMode: parsed.paguAnggaranMode === 'CUSTOM_PAGU' ? 'CUSTOM_PAGU' : 'AUTO_PENERIMAAN',
          customPaguAnggaran: Math.max(0, Number(parsed.customPaguAnggaran ?? 0)),
          maxUpahPct: Math.min(100, Math.max(1, Number(parsed.maxUpahPct ?? 35))),
          targetMaterialPct: Math.min(100, Math.max(0, Number(parsed.targetMaterialPct ?? 65))),
          strictBlockOnExceed: typeof parsed.strictBlockOnExceed === 'boolean' ? parsed.strictBlockOnExceed : true,
        };
      }

      // Migrasi otomatis konfigurasi v1: ubah standar lama 30/70 menjadi 35/65
      const rawV1 = localStorage.getItem('simkeu_sdn1medas_budget_balance_v1');
      if (rawV1) {
        const parsed = JSON.parse(rawV1);
        const isLegacyDefault =
          Number(parsed.maxUpahPct) === 30 && Number(parsed.targetMaterialPct) === 70;
        const migrated: BudgetBalanceConfig = {
          ...DEFAULT_BUDGET_BALANCE_CONFIG,
          paguAnggaranMode: parsed.paguAnggaranMode === 'CUSTOM_PAGU' ? 'CUSTOM_PAGU' : 'AUTO_PENERIMAAN',
          customPaguAnggaran: Math.max(0, Number(parsed.customPaguAnggaran ?? 0)),
          maxUpahPct: isLegacyDefault ? 35 : Math.min(100, Math.max(1, Number(parsed.maxUpahPct ?? 35))),
          targetMaterialPct: isLegacyDefault ? 65 : Math.min(100, Math.max(0, Number(parsed.targetMaterialPct ?? 65))),
          strictBlockOnExceed: typeof parsed.strictBlockOnExceed === 'boolean' ? parsed.strictBlockOnExceed : true,
        };
        localStorage.setItem(STORAGE_KEYS.BUDGET_BALANCE_CONFIG, JSON.stringify(migrated));
        return migrated;
      }

      return DEFAULT_BUDGET_BALANCE_CONFIG;
    } catch {
      return DEFAULT_BUDGET_BALANCE_CONFIG;
    }
  }

  static saveBudgetBalanceConfig(config: BudgetBalanceConfig): BudgetBalanceConfig {
    localStorage.setItem(STORAGE_KEYS.BUDGET_BALANCE_CONFIG, JSON.stringify(config));
    return config;
  }

  static getTaxPaymentSource(): TaxPaymentSourceMode {
    return getStoredTaxPaymentSource();
  }

  static saveTaxPaymentSource(mode: TaxPaymentSourceMode): TaxPaymentSourceMode {
    return saveStoredTaxPaymentSource(mode);
  }

  // Backup data
  static getFullBackup() {
    const school = StorageService.getSchool();
    const transactions = StorageService.getTransactions();
    const kasMovements = StorageService.getKasMovements();
    const bkuPreferences = StorageService.getBkuPreferences();
    const budgetBalanceConfig = StorageService.getBudgetBalanceConfig();
    const taxPaymentSource = StorageService.getTaxPaymentSource();
    const nowIso = new Date().toISOString();

    // Compute latest analytics & ledger snapshots
    const bkuSummary = getKasReconciliationSummary(transactions, kasMovements, taxPaymentSource);
    const bkuValidation = validateBkuLedger(transactions, kasMovements, 'ALL', school.tahunAnggaran || '2026', taxPaymentSource);
    const analysisRecords = extractBkuAnalysisRecords(transactions);
    const materialGroups = aggregateByMaterialGroup(analysisRecords, true);
    const laborItems = aggregateLaborAndBorongan(analysisRecords);
    const totalBelanjaMaterial = materialGroups.reduce((acc, g) => acc + g.totalBruto, 0);
    const totalUpahBorongan = laborItems.reduce((acc, l) => acc + l.totalBruto, 0);
    const budgetBalanceSnapshot = evaluateBudgetBalance(transactions, kasMovements, budgetBalanceConfig);

    // Mark current backup timestamp
    StorageService.setLastBackupDate(nowIso);

    return {
      version: '2.3',
      formatRevision: '2026.5-REV-BKU-7KOLOM-PAJAK-BAL6535',
      revisionDescription:
        'Format Terbaru: BKU 7 Kolom Resmi (No, Tanggal dd/mm/yy, Uraian, No. Bukti, Penerimaan, Pengeluaran, Saldo) + Rekapitulasi Pajak, Buku Pembantu Pajak Resmi, Penomoran Otomatis Kwitansi & BAST, Kontrol 65:35, dan Pemulihan Backup Tahan Error',
      exportedAt: nowIso,
      app: 'SIMKEU REVITALISASI SDN 1 MEDAS',
      tahunAnggaran: school.tahunAnggaran || '2026',
      schemaStandard: {
        bkuLayout:
          '7_KOLOM_RESMI (No | Tanggal dd/mm/yy | Uraian | No. Bukti | Penerimaan | Pengeluaran | Saldo)',
        bkuDateRangeFilter: 'MENDUKUNG_RENTANG_TANGGAL_KUSTOM & BERITA_ACARA_REKAP_PAJAK',
        bkuTarikTunai: 'DUA_BARIS_KRONOLOGIS_BERPASANGAN (Pengeluaran Bank lalu Penerimaan Kas Tunai)',
        bkuSignatureLayout: 'TIGA_PIHAK_HORIZONTAL (Kepala Sekolah, Ketua P2SP, Bendahara)',
        budgetBalanceControl: 'MATERIAL_65_UPAH_MAKS_35',
        materialAndLaborAnalysis: 'AKUMULASI_MATERIAL & UPAH_BORONGAN_BERDASARKAN_VOLUME_BKU',
        pajakDaerah: 'Retribusi MBLB Lombok Tengah & PPh Perencana/Pengawas PP 9/2022',
      },
      analyticsSnapshot: {
        bkuSummary: {
          totalPenerimaan: bkuSummary.totalPenerimaan,
          totalPengeluaran: bkuSummary.totalPengeluaran,
          saldoBku: bkuSummary.saldoBku,
          saldoBank: bkuSummary.saldoBank,
          saldoTunai: bkuSummary.saldoTunai,
          isBalance: bkuValidation.isBalance,
          selisih: bkuValidation.selisih,
        },
        materialAndLaborSummary: {
          totalItemBelanja: analysisRecords.length,
          totalBelanjaMaterial,
          totalUpahBorongan,
          budgetBalanceStatus: budgetBalanceSnapshot.status,
          materialTerhadapAnggaranPct: budgetBalanceSnapshot.materialTerhadapAnggaranPct,
          upahTerhadapAnggaranPct: budgetBalanceSnapshot.upahTerhadapAnggaranPct,
          batasMaksUpahRp: budgetBalanceSnapshot.batasMaksUpahRp,
          materialGroups: materialGroups.map((g) => ({
            id: g.meta.id,
            label: g.meta.label,
            transactionCount: g.transactionCount,
            itemCount: g.itemCount,
            totalBruto: g.totalBruto,
            totalNetto: g.totalNetto,
            volumes: g.volumeByUnit,
          })),
          laborItems: laborItems.map((l) => ({
            uraianPekerjaan: l.uraianPekerjaan,
            namaKegiatan: l.namaKegiatan,
            satuan: l.satuan,
            isBorongan: l.isBorongan,
            totalVolume: l.totalVolume,
            totalBruto: l.totalBruto,
          })),
        },
      },
      data: {
        school,
        vendors: StorageService.getVendors(),
        expenseTypes: StorageService.getExpenseTypes(),
        taxSettings: StorageService.getTaxSettings(),
        fundSources: StorageService.getFundSources(),
        activities: StorageService.getActivities(),
        numbering: StorageService.getNumberingConfig(),
        transactions,
        kasMovements,
        auditLogs: StorageService.getAuditLogs(),
        bkuPreferences,
        budgetBalanceConfig,
        taxPaymentSource,
        userRole: StorageService.getUserRole(),
        backupReminderEnabled: StorageService.isBackupReminderEnabled(),
      },
    };
  }

  static inspectBackupPayload(rawInput: string | any): BackupInspectionResult {
    try {
      let parsed: any = rawInput;
      if (typeof rawInput === 'string') {
        const cleaned = rawInput.replace(/^\uFEFF/, '').trim();
        if (!cleaned) {
          return { isValid: false, error: 'File backup kosong (0 byte).' };
        }
        parsed = JSON.parse(cleaned);
      }

      if (!parsed || typeof parsed !== 'object') {
        return { isValid: false, error: 'Struktur file bukan objek JSON yang valid.' };
      }

      // Dukung format standar { data: {...} } maupun format datar { transactions: [...], school: {...} }
      const dataSection =
        parsed.data && typeof parsed.data === 'object'
          ? parsed.data
          : Array.isArray(parsed.transactions) || parsed.school || Array.isArray(parsed.kasMovements)
          ? parsed
          : null;

      if (!dataSection) {
        return {
          isValid: false,
          error: 'Struktur data backup SIMKEU tidak ditemukan (tidak ada objek "data" maupun daftar transaksi).',
        };
      }

      const trxs = Array.isArray(dataSection.transactions) ? dataSection.transactions : [];
      const kas = Array.isArray(dataSection.kasMovements) ? dataSection.kasMovements : [];
      const vendors = Array.isArray(dataSection.vendors) ? dataSection.vendors : [];
      const schoolObj = dataSection.school && typeof dataSection.school === 'object' ? dataSection.school : {};

      const hasAnyKnownField =
        'transactions' in dataSection ||
        'kasMovements' in dataSection ||
        'school' in dataSection ||
        'vendors' in dataSection ||
        'taxSettings' in dataSection ||
        'numbering' in dataSection;

      if (!hasAnyKnownField) {
        return {
          isValid: false,
          error: 'File JSON tidak mengandung entitas data SIMKEU yang dikenali.',
        };
      }

      return {
        isValid: true,
        payload: {
          ...parsed,
          data: dataSection,
        },
        summary: {
          app: toStr(parsed.app, 'SIMKEU Revitalisasi'),
          version: toStr(parsed.version, '1.x/2.x'),
          formatRevision: toStr(parsed.formatRevision, 'Kompatibel Otomatis'),
          exportedAt: toStr(parsed.exportedAt, '-'),
          schoolName: toStr(schoolObj.namaSekolah, defaultSchoolProfile.namaSekolah),
          tahunAnggaran: toStr(parsed.tahunAnggaran || schoolObj.tahunAnggaran, '2026'),
          transactionsCount: trxs.length,
          kasMovementsCount: kas.length,
          vendorsCount: vendors.length,
        },
      };
    } catch (err: any) {
      return {
        isValid: false,
        error: `Gagal mengurai isi file JSON: ${err?.message || 'Format JSON rusak / terpotong'}`,
      };
    }
  }

  static restoreFullBackupDetailed(backupInput: string | any): RestoreBackupResult {
    const inspected = StorageService.inspectBackupPayload(backupInput);
    if (!inspected.isValid || !inspected.payload) {
      return {
        success: false,
        error: inspected.error || 'Format cadangan tidak valid.',
      };
    }

    const backupJson = inspected.payload;
    const data = backupJson.data;
    const warnings: string[] = [];

    // Tandai sebagai sistem terinisialisasi & data kustom/pulihan agar initStorage tidak pernah menimpa ulang
    safeSetItem(STORAGE_KEYS.INITIALIZED, 'true');
    safeSetItem(STORAGE_KEYS.CUSTOM_OR_RESTORED, 'true');

    if (data.school) StorageService.saveSchool(normalizeSchoolProfile(data.school));
    if (Array.isArray(data.vendors)) StorageService.saveVendors(data.vendors);
    if (Array.isArray(data.expenseTypes)) StorageService.saveExpenseTypes(data.expenseTypes);
    if (Array.isArray(data.taxSettings)) StorageService.saveTaxSettings(data.taxSettings);
    if (Array.isArray(data.fundSources)) StorageService.saveFundSources(data.fundSources);
    if (Array.isArray(data.activities)) StorageService.saveActivities(data.activities);
    if (data.numbering) StorageService.saveNumberingConfig(data.numbering);

    const normalizedTrxs: Transaction[] = Array.isArray(data.transactions)
      ? data.transactions.filter((t: any) => t && typeof t === 'object').map((t: any, idx: number) => normalizeTransaction(t, idx))
      : [];

    if (Array.isArray(data.transactions)) {
      const saveTrxRes = StorageService.saveTransactions(normalizedTrxs);
      if (!saveTrxRes.ok && saveTrxRes.quotaExceeded) {
        // Fallback aman: pertahankan metadata lampiran namun kosongkan blob base64 raksasa agar seluruh transaksi & BKU tetap bisa dibuka
        const compactTrxs = normalizedTrxs.map((t) => ({
          ...t,
          attachments: t.attachments.map((att) =>
            att.dataUrl && att.dataUrl.length > 40000 ? { ...att, dataUrl: '' } : att
          ),
        }));
        const retryRes = StorageService.saveTransactions(compactTrxs);
        if (retryRes.ok) {
          warnings.push(
            'Kapasitas penyimpanan browser hampir penuh; file lampiran foto/dokumen berukuran besar dilewati sementara agar seluruh data BKU, Pajak & Transaksi tetap terbuka lancar.'
          );
        } else {
          return {
            success: false,
            error:
              'Kapasitas penyimpanan lokal browser penuh (QuotaExceeded). Bersihkan cache/data situs lama terlebih dahulu sebelum restore.',
          };
        }
      }
    }

    const normalizedKas: KasMovement[] = Array.isArray(data.kasMovements)
      ? data.kasMovements.filter((m: any) => m && typeof m === 'object').map((m: any, idx: number) => normalizeKasMovement(m, idx))
      : [];

    if (Array.isArray(data.kasMovements)) {
      StorageService.saveKasMovements(normalizedKas);
    }

    if (Array.isArray(data.auditLogs)) {
      const cleanLogs = data.auditLogs
        .filter((l: any) => l && typeof l === 'object')
        .slice(0, 150)
        .map((l: any, idx: number) => normalizeAuditLog(l, idx));
      safeSetItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(cleanLogs));
    }

    if (data.bkuPreferences && typeof data.bkuPreferences === 'object') {
      StorageService.saveBkuPreferences(data.bkuPreferences);
    }
    if (data.budgetBalanceConfig && typeof data.budgetBalanceConfig === 'object') {
      StorageService.saveBudgetBalanceConfig(data.budgetBalanceConfig);
    }
    if (data.taxPaymentSource) {
      StorageService.saveTaxPaymentSource(normalizeTaxPaymentSource(data.taxPaymentSource));
    }
    if (data.userRole) {
      StorageService.saveUserRole(data.userRole);
    }
    if (typeof data.backupReminderEnabled === 'boolean') {
      StorageService.setBackupReminderEnabled(data.backupReminderEnabled);
    }

    StorageService.setLastBackupDate();

    StorageService.addAuditLog({
      user: 'Administrator',
      role: 'ADMIN',
      activity: 'Pemulihan Cadangan (Restore Backup)',
      referenceNumber: `RESTORE-${backupJson.version || 'v2.3'}`,
      keterangan: `Memulihkan data cadangan (${normalizedTrxs.length} transaksi, ${normalizedKas.length} mutasi kas) dengan normalisasi otomatis.`,
    });

    return {
      success: true,
      warning: warnings.length > 0 ? warnings.join(' ') : undefined,
      stats: {
        transactions: normalizedTrxs.length,
        kasMovements: normalizedKas.length,
        vendors: Array.isArray(data.vendors) ? data.vendors.length : StorageService.getVendors().length,
      },
    };
  }

  // Restore data (Backward-compatible v1.x / v2.0 / v2.1 / v2.2 / v2.3)
  static restoreFullBackup(backupJson: any): boolean {
    return StorageService.restoreFullBackupDetailed(backupJson).success;
  }

  // Clear demo data only
  static clearDemoData(): void {
    const transactions = StorageService.getTransactions().filter((t) => !t.isDemo);
    const vendors = StorageService.getVendors().filter((v) => !v.isDemo);
    const kasMovements = StorageService.getKasMovements().filter((m) => !m.isDemo);
    safeSetItem(STORAGE_KEYS.CUSTOM_OR_RESTORED, 'true');
    StorageService.saveTransactions(transactions);
    StorageService.saveVendors(vendors);
    StorageService.saveKasMovements(kasMovements);
    StorageService.addAuditLog({
      user: 'Administrator',
      role: 'ADMIN',
      activity: 'Pembersihan Data Demo',
      referenceNumber: 'DEMO-PURGE',
      keterangan: 'Seluruh data demo transaksi, mutasi kas, dan penyedia demo telah dihapus.',
    });
  }

  // Reset entire system to blank
  static resetAllData(): void {
    safeSetItem(STORAGE_KEYS.INITIALIZED, 'true');
    safeSetItem(STORAGE_KEYS.CUSTOM_OR_RESTORED, 'true');
    safeSetItem(STORAGE_KEYS.SCHOOL, JSON.stringify(defaultSchoolProfile));
    safeSetItem(STORAGE_KEYS.VENDORS, JSON.stringify([]));
    safeSetItem(STORAGE_KEYS.EXPENSE_TYPES, JSON.stringify(defaultExpenseTypes));
    safeSetItem(STORAGE_KEYS.TAX_SETTINGS, JSON.stringify(defaultTaxSettings));
    safeSetItem(STORAGE_KEYS.FUND_SOURCES, JSON.stringify(defaultFundSources));
    safeSetItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(defaultActivities));
    safeSetItem(
      STORAGE_KEYS.NUMBERING,
      JSON.stringify({
        ...defaultNumberingConfig,
        nextNumberTrx: 1,
        nextNumberKwitansi: 1,
        nextNumberBast: 1,
        nextNumberPajak: 1,
      })
    );
    safeSetItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([]));
    safeSetItem(STORAGE_KEYS.KAS_MOVEMENTS, JSON.stringify([]));
    safeSetItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify([]));
    localStorage.removeItem(STORAGE_KEYS.BKU_PREFERENCES);
    safeSetItem(STORAGE_KEYS.BUDGET_BALANCE_CONFIG, JSON.stringify(DEFAULT_BUDGET_BALANCE_CONFIG));
    saveStoredTaxPaymentSource(DEFAULT_TAX_PAYMENT_SOURCE);
    StorageService.addAuditLog({
      user: 'Administrator',
      role: 'ADMIN',
      activity: 'Reset Sistem Total',
      referenceNumber: 'SYS-RESET',
      keterangan: 'Sistem di-reset ke kondisi kosong siap pakai.',
    });
  }

  // Backup Tracking & Weekly Reminder System
  static getLastBackupDate(): string | null {
    return localStorage.getItem(STORAGE_KEYS.LAST_BACKUP);
  }

  static setLastBackupDate(dateIso: string = new Date().toISOString()): void {
    safeSetItem(STORAGE_KEYS.LAST_BACKUP, dateIso);
    localStorage.removeItem(STORAGE_KEYS.BACKUP_REMINDER_SNOOZE);
  }

  static isBackupReminderEnabled(): boolean {
    const val = localStorage.getItem(STORAGE_KEYS.BACKUP_REMINDER_ENABLED);
    return val !== 'false';
  }

  static setBackupReminderEnabled(enabled: boolean): void {
    safeSetItem(STORAGE_KEYS.BACKUP_REMINDER_ENABLED, enabled ? 'true' : 'false');
  }

  static getBackupSnoozeUntil(): string | null {
    return localStorage.getItem(STORAGE_KEYS.BACKUP_REMINDER_SNOOZE);
  }

  static snoozeBackupReminder(days: number = 1): void {
    const snoozeDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
    safeSetItem(STORAGE_KEYS.BACKUP_REMINDER_SNOOZE, snoozeDate);
  }

  static checkWeeklyBackupStatus(): {
    shouldRemind: boolean;
    daysSinceLastBackup: number;
    lastBackupDate: string | null;
    isOverdue: boolean;
    isEnabled: boolean;
    formatVersion: string;
    revisionNote: string;
  } {
    const isEnabled = StorageService.isBackupReminderEnabled();
    let lastBackup = StorageService.getLastBackupDate();
    if (!lastBackup) {
      lastBackup = new Date().toISOString();
      StorageService.setLastBackupDate(lastBackup);
    }
    const snooze = StorageService.getBackupSnoozeUntil();

    let daysSinceLastBackup = 0;
    if (lastBackup) {
      const parsedTime = new Date(lastBackup).getTime();
      const diffMs = Number.isFinite(parsedTime) ? Date.now() - parsedTime : 0;
      daysSinceLastBackup = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
    }

    const isOverdue = daysSinceLastBackup >= 7;
    const isSnoozed = snooze ? Date.now() < new Date(snooze).getTime() : false;
    const shouldRemind = isEnabled && isOverdue && !isSnoozed;

    return {
      shouldRemind,
      daysSinceLastBackup,
      lastBackupDate: lastBackup,
      isOverdue,
      isEnabled,
      formatVersion: 'v2.3 (Format Terbaru 2026)',
      revisionNote: 'BKU 7 Kolom Resmi, Buku Pajak Resmi, Penomoran Otomatis & Kontrol 65:35',
    };
  }
}
