export type UserRole = 'ADMIN' | 'OPERATOR' | 'VIEWER';

export interface SchoolProfile {
  namaSekolah: string;
  npsn: string;
  alamat: string;
  desaKelurahan: string;
  kecamatan: string;
  kabupatenKota: string;
  provinsi: string;
  kodePos: string;
  namaProgram: string;
  tahunAnggaran: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
  namaBendahara: string;
  nipBendahara: string;
  namaKetuaP2sp?: string; // Ketua Panitia Pembangunan Satuan Pendidikan (P2SP)
  nipKetuaP2sp?: string;
  namaPpk: string; // Pejabat Pembuat Komitmen / Pelaksana Revitalisasi
  nipPpk: string;
  noTelp: string;
  email: string;
}

export interface Vendor {
  id: string;
  namaToko: string;
  namaPemilik: string;
  npwpNik: string;
  nitku?: string;
  alamat: string;
  noHp: string;
  namaBank?: string;
  noRekening?: string;
  keterangan?: string;
  isDemo?: boolean;
}

export interface ExpenseType {
  id: string;
  kode: string;
  nama: string;
  keterangan?: string;
}

export interface TaxSetting {
  id: string;
  kodePajak: string;
  namaPajak: string;
  dasarPengenaan: 'BRUTO' | 'DPP_100_111' | 'DPP_100_112' | 'CUSTOM';
  tarifPersen: number;
  sifatPajak: 'POTONGAN' | 'PUNGUTAN' | 'TIDAK_DIPOTONG'; // POTONGAN mengurangi netto yang diterima rekanan
  keterangan: string;
  statusAktif: boolean;
}

export interface FundSource {
  id: string;
  kode: string;
  nama: string;
  keterangan?: string;
}

export interface ActivityProject {
  id: string;
  kode: string;
  nama: string;
  keterangan?: string;
}

export type NumberingMode = 'SEQUENTIAL' | 'BY_MONTH' | 'BY_ACTIVITY' | 'BY_MONTH_ACTIVITY';
export type MonthFormatStyle = 'NUMERIC' | 'ROMAN';

export interface NumberingConfig {
  prefixTrx: string;
  prefixKwitansi: string;
  prefixBast?: string;
  prefixPajak: string;
  prefixLaporan: string;
  kodeUnit: string;
  tahun: string;
  nextNumberTrx: number;
  nextNumberKwitansi: number;
  nextNumberBast?: number;
  nextNumberPajak: number;
  resetSetiapTahun: boolean;
  kwitansiMode?: NumberingMode;
  bastMode?: NumberingMode;
  kwitansiTemplate?: string;
  bastTemplate?: string;
  monthFormat?: MonthFormatStyle;
  seqDigits?: number;
  resetSeqPerBulan?: boolean;
  resetSeqPerKegiatan?: boolean;
  syncBastWithKwitansi?: boolean;
}

export interface TransactionItem {
  id: string;
  uraian: string;
  volume: number;
  satuan: string;
  hargaSatuan: number;
  jumlah: number;
}

export type TaxPaymentSourceMode = 'AUTO_TUNAI' | 'TUNAI' | 'BANK';

export interface TransactionTaxItem {
  id: string;
  taxSettingId: string;
  kodePajak: string;
  namaPajak: string;
  dasarPengenaanType: string;
  dasarPengenaanNilai: number; // Nilai DPP
  tarifPersen: number;
  nilaiPajak: number;
  sifatPajak: 'POTONGAN' | 'PUNGUTAN' | 'TIDAK_DIPOTONG';
  nomorBuktiSetor?: string; // NTPN / NTPD / BPN
  tanggalSetor?: string;
  statusSetor: 'BELUM_SETOR' | 'SUDAH_SETOR';
  metodeSetor?: 'AUTO' | 'TUNAI' | 'BANK'; // Sumber kas penyetoran pajak (default mengikuti pengaturan sistem: Kas Tunai Bendahara)
  keteranganSetor?: string;
  jenisBuktiPajak?: string; // Faktur Pajak / Bukti Potong / Bukti Pungut
  nomorBuktiPajak?: string; // Nomor Faktur Pajak / Nomor Bukti Potong / Pungut
  nomorBuktiTransaksiSetor?: string; // Nomor BPN / Bukti Pengeluaran Setor
}

export interface DocumentChecklist {
  notaFaktur: boolean;
  kwitansi: boolean;
  buktiPembayaran: boolean;
  buktiPajak: boolean;
  dokumenPendukung: boolean;
  dokumentasiBarang: boolean;
  dokumenLainnya: boolean;
}

export type DocumentStatus = 'LENGKAP' | 'BELUM_LENGKAP' | 'PERLU_DIPERIKSA';

export interface AttachmentFile {
  id: string;
  name: string;
  type: string;
  dataUrl: string; // Base64 or local blob URL
  size: number;
  kategori: 'NOTA' | 'BUKTI_BAYAR' | 'BUKTI_PAJAK' | 'DOKUMENTASI' | 'LAINNYA';
  uploadedAt: string;
}

export interface Transaction {
  id: string;
  nomorTransaksi: string;
  nomorBukti: string; // Nomor BKU / SPJ
  nomorKwitansi: string;
  nomorBast?: string;
  nomorFakturNota: string;
  tanggalTransaksi: string;
  vendorId: string;
  namaVendor: string;
  npwpNikVendor: string;
  alamatVendor: string;
  jenisBelanjaId: string;
  namaJenisBelanja: string;
  kegiatanId: string;
  namaKegiatan: string;
  sumberDanaId: string;
  namaSumberDana: string;
  uraianBelanja: string;
  
  // Multi-item
  items: TransactionItem[];
  
  // Perhitungan
  totalBruto: number;
  pajakList: TransactionTaxItem[];
  totalPajak: number;
  totalNetto: number; // Nilai yang dibayarkan ke penyedia
  
  // Pembayaran
  metodePembayaran: 'TRANSFER' | 'TUNAI';
  namaBankVendor?: string;
  noRekeningVendor?: string;
  keterangan?: string;
  
  // Checklist & Dokumen
  checklist: DocumentChecklist;
  statusDokumen: DocumentStatus;
  catatanKelengkapan?: string;
  attachments: AttachmentFile[];
  
  // Meta
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: UserRole;
  activity: string;
  referenceNumber: string;
  keterangan: string;
}

export type KasEntryType =
  | 'PENERIMAAN_DANA' // Penerimaan dana masuk ke rekening sekolah
  | 'TARIK_TUNAI' // Penarikan tunai dari rekening bank ke kas tunai bendahara
  | 'SETOR_TUNAI' // Penyetoran sisa kas tunai kembali ke rekening bank
  | 'BUNGA_BANK' // Jasa giro / bunga bank
  | 'BIAYA_ADMIN_BANK' // Biaya administrasi perbankan
  | 'LAINNYA'; // Penerimaan lainnya

export interface KasMovement {
  id: string;
  tanggal: string;
  nomorBukti: string;
  tipe: KasEntryType;
  uraian: string;
  nominal: number;
  dariAkun: 'BANK' | 'TUNAI' | 'EKSTERNAL';
  keAkun: 'BANK' | 'TUNAI' | 'KAS_NEGARA';
  keterangan?: string;
  createdAt: string;
  createdBy: string;
  isDemo?: boolean;
}

export interface LedgerEntry {
  id: string;
  tanggal: string;
  nomorBukti: string;
  nomorTransaksi?: string;
  uraian: string;
  kategori: 'PENERIMAAN' | 'BELANJA' | 'TARIK_TUNAI' | 'SETOR_TUNAI' | 'POTONGAN_PAJAK' | 'SETOR_PAJAK' | 'BIAYA_BANK';
  akunKas: 'BANK' | 'TUNAI' | 'KAS_UMUM';
  penerimaan: number;
  penerimaanTarikTunai?: number;
  pengeluaran: number;
  saldo: number;
  saldoTampilan?: number;
  saldoBankKumulatif?: number;
  saldoTunaiKumulatif?: number;
  hasNegativeBalance?: boolean;
  deficitAccount?: 'BANK' | 'TUNAI' | 'BKU' | 'NONE';
  validationAlert?: string;
  referensiId?: string;
  vendorName?: string;
  isTax?: boolean;
}

export interface BudgetBalanceConfig {
  paguAnggaranMode: 'AUTO_PENERIMAAN' | 'CUSTOM_PAGU';
  customPaguAnggaran: number;
  maxUpahPct: number; // Batas maksimal upah tukang dari seluruh anggaran (default 35%)
  targetMaterialPct: number; // Alokasi belanja material dari seluruh anggaran (default 65%)
  strictBlockOnExceed: boolean; // Blokir simpan transaksi upah jika melebihi batas maksimal 35%
}

