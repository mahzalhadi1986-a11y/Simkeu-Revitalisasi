/**
 * Data Referensi Panduan Pelaksanaan & Laporan Bantuan Pemerintah
 * Program Revitalisasi Satuan Pendidikan Sekolah Dasar (SD)
 * dan Panduan Penggunaan Aplikasi SIMKEU Revitalisasi 2026.
 */

export interface GuideStep {
  stepNumber: number;
  title: string;
  shortDesc: string;
  iconName: string;
  targetView: string;
  buttonLabel: string;
  details: string[];
  tips: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  category: 'UMUM' | 'PAJAK' | 'BKU' | 'SPJ_BAST' | 'BACKUP';
}

export interface DocumentChecklistItem {
  id: string;
  kategori: 'PERSIAPAN' | 'TAHAP_1' | 'TAHAP_2' | 'AKHIR_100';
  namaDokumen: string;
  keterangan: string;
  penerbit: string;
  statusKetersediaanDefault: boolean;
}

export const REVITALISASI_REFERENCE = {
  judulPanduan: 'Panduan Pelaksanaan dan Laporan Bantuan Pemerintah Program Revitalisasi Satuan Pendidikan Sekolah Dasar',
  kementerian: 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi',
  direktorat: 'Direktorat Sekolah Dasar / Ditjen PAUD, Dikdas, dan Dikmen',
  tahunAnggaran: '2026',
  prinsipUtama: [
    {
      judul: 'Swakelola Partisipatif',
      deskripsi: 'Dikelola secara mandiri oleh Panitia Pembangunan Satuan Pendidikan (P2SP) yang dibentuk melalui musyawarah komite dan sekolah.',
    },
    {
      judul: 'Akuntabel & Transparan',
      deskripsi: 'Seluruh pemasukan, pengeluaran kas tunai, penarikan bank, dan potongan pajak tercatat runtut di Buku Kas Umum (BKU).',
    },
    {
      judul: 'Kepatuhan Perpajakan',
      deskripsi: 'Wajib memotong dan menyetor PPN, PPh 21, PPh 22, PPh Final Perencana (3%), PPh Pengawas (4%), dan Pajak Daerah MBLB.',
    },
    {
      judul: 'Tepat Sasaran & Waktu',
      deskripsi: 'Penyaluran dana bertahap (Tahap I 70% dan Tahap II 30%) disesuaikan dengan laporan kemajuan fisik dan penggunaan dana.',
    },
  ],
};

export const TAHAPAN_PENYALURAN_DANA = [
  {
    tahap: 'Tahap I (70%)',
    persentase: '70% dari Total Bantuan',
    syaratPencairan: [
      'Surat Perjanjian Kerja Sama (PKS) yang ditandatangani Kepala Sekolah & PPK',
      'SK Penetapan Panitia Pembangunan Satuan Pendidikan (P2SP) dan Tim Teknis',
      'Rencana Anggaran Biaya (RAB) Pelaksanaan yang disahkan dinas/PPK',
      'Surat Pernyataan Tanggung Jawab Mutlak (SPTJM) Tahap I',
      'Buku Rekening Bank aktif atas nama P2SP Satuan Pendidikan',
      'Kuitansi tanda terima penyaluran dana Tahap I',
    ],
    fokusPenggunaan: [
      'Pekerjaan persiapan dan pembongkaran awal',
      'Pengadaan material bangunan struktur utama, dinding, dan atap',
      'Pembayaran upah tukang dan pekerja harian/mingguan (HOK)',
      'Uang muka/jasa perencana teknis konstruksi (dipotong PPh 3%)',
      'Mencapai progres fisik minimal 50% sebelum pengajuan Tahap II',
    ],
  },
  {
    tahap: 'Tahap II (30%)',
    persentase: '30% dari Total Bantuan',
    syaratPencairan: [
      'Laporan Kemajuan Pekerjaan Fisik Tahap I mencapai minimal 50%',
      'Laporan Penggunaan Dana (LPD) Tahap I (70%) beserta BKU dan rekening koran',
      'Berita Acara Kemajuan Fisik (BAKF) yang ditandatangani Tim Teknis & Kepala Sekolah',
      'Foto dokumentasi fisik berwarna (kondisi 0%, 25%, dan 50%) dari sudut pandang tetap',
      'Surat permohonan penyaluran dana Tahap II',
      'SPTJM Pencairan Tahap II',
    ],
    fokusPenggunaan: [
      'Penyelesaian pekerjaan arsitektural dan finishing (lantai, cat, pintu, jendela)',
      'Instalasi listrik, sanitasi, dan perpipaan',
      'Pelunasan upah tukang dan pekerja',
      'Pelunasan jasa pengawas teknis konstruksi (dipotong PPh 4%)',
      'Penyelesaian seluruh administrasi SPJ, BAST 100%, dan penutupan/penihilan rekening kas',
    ],
  },
];

export const TARIF_PAJAK_JUKNIS = [
  {
    jenis: 'PPh Final Jasa Perencana Konstruksi',
    tarif: '3%',
    dasarHukum: 'PP No. 9 Tahun 2021 & PMK No. 141/PMK.03/2016',
    ketentuan: 'Dikenakan atas pembayaran honorarium / imbalan jasa perencanaan teknis/arsitektur renovasi satuan pendidikan yang memiliki kualifikasi usaha kecil/perseorangan bersertifikat.',
    kodeAkun: '411128',
    kodeJenisSetoran: '409',
  },
  {
    jenis: 'PPh Final Jasa Pengawas Konstruksi',
    tarif: '4%',
    dasarHukum: 'PP No. 9 Tahun 2021 & PMK No. 141/PMK.03/2016',
    ketentuan: 'Dikenakan atas pembayaran imbalan jasa pengawasan pelaksanaan konstruksi fisik revitalisasi di lapangan.',
    kodeAkun: '411128',
    kodeJenisSetoran: '409',
  },
  {
    jenis: 'Pajak Pertambahan Nilai (PPN)',
    tarif: '11%',
    dasarHukum: 'UU No. 7 Tahun 2021 tentang HPP',
    ketentuan: 'Dikenakan atas belanja barang/material kena pajak dari Pengusaha Kena Pajak (PKP) atau toko ber-NPWP di atas Rp 2.000.000.',
    kodeAkun: '411211',
    kodeJenisSetoran: '910 / 920',
  },
  {
    jenis: 'PPh Pasal 22 (Belanja Barang)',
    tarif: '1,5%',
    dasarHukum: 'PMK No. 59/PMK.03/2022',
    ketentuan: 'Dipungut oleh bendahara pemerintah atas belanja barang/material bangunan dari rekanan dengan nilai transaksi di atas Rp 2.000.000 (tidak termasuk PPN). Rekanan tanpa NPWP dikenakan 100% lebih tinggi (3%).',
    kodeAkun: '411122',
    kodeJenisSetoran: '910 / 920',
  },
  {
    jenis: 'PPh Pasal 21 (Upah Tukang / Tenaga Kerja)',
    tarif: 'Tarif Efektif / PTKP',
    dasarHukum: 'PP No. 58 Tahun 2023 & PMK No. 168 Tahun 2023',
    ketentuan: 'Upah pekerja harian lepas di bawah Rp 450.000/hari tidak dipotong PPh 21 sepanjang akumulasi dalam bulan takwin belum melebihi Rp 4.500.000.',
    kodeAkun: '411121',
    kodeJenisSetoran: '100 / 402',
  },
  {
    jenis: 'Pajak Mineral Bukan Logam & Batuan (MBLB)',
    tarif: 'Sesuai Perda Pemda Kab. Lombok Tengah',
    dasarHukum: 'Peraturan Daerah Kabupaten Lombok Tengah tentang Pajak Daerah & Retribusi',
    ketentuan: 'Dikenakan atas pemanfaatan material galian C seperti pasir pasang, batu belah, koral, dan tanah timbun yang digunakan pada pekerjaan pondasi dan urugan revitalisasi sekolah.',
    kodeAkun: 'Pajak Daerah',
    kodeJenisSetoran: 'Kas Daerah Pemkab',
  },
];

export const APPLICATION_GUIDE_STEPS: GuideStep[] = [
  {
    stepNumber: 1,
    title: 'Isi Data Awal Satuan Pendidikan & Tim P2SP',
    shortDesc: 'Konfigurasi identitas sekolah, Kepala Sekolah, Bendahara P2SP, Tim Teknis, dan alokasi bantuan.',
    iconName: 'School',
    targetView: 'profile_modal',
    buttonLabel: 'Buka Profil Sekolah',
    details: [
      'Klik tombol "Data Awal Sekolah" di Header atau di Sidebar sebelah kiri.',
      'Lengkapi nama satuan pendidikan (SDN 1 Medas), NPSN, alamat lengkap, desa, dan kecamatan.',
      'Isi Nama dan NIP Kepala Sekolah selaku Penanggung Jawab P2SP.',
      'Isi Nama dan NIP Bendahara P2SP yang mengelola pencatatan kas dan perpajakan.',
      'Isi data Ketua Tim Pelaksana P2SP dan Tim Teknis/Perencana.',
      'Klik "Simpan Data Sekolah" untuk menerapkan identitas pada seluruh kop surat, kwitansi, dan BAST.',
    ],
    tips: 'Data awal ini otomatis menjadi rujukan baku pada seluruh lembar cetak Kwitansi Resmi, BKU, BAST, dan SPTJM.',
  },
  {
    stepNumber: 2,
    title: 'Registrasi Rekanan Toko & Master Kegiatan',
    shortDesc: 'Daftarkan toko material bangunan, tukang, tim perencana/pengawas, dan jenis pekerjaan RAB.',
    iconName: 'Database',
    targetView: 'master',
    buttonLabel: 'Buka Master Data',
    details: [
      'Pilih menu "Master Data" di navigasi Sidebar.',
      'Pada tab "Rekanan / Penyedia", daftarkan toko bangunan penyedia semen, besi, bata, cat, dll.',
      'Masukkan NPWP / NIK rekanan secara valid (menentukan tarif PPh 22 apakah 1,5% atau non-NPWP 3%).',
      'Pada tab "Kegiatan / Pekerjaan", sesuaikan kode sub-kegiatan: Ruang Kelas Baru (RKB), Toilet/Sanitasi, Ruang Guru, Laboratorium, dsb.',
      'Pastikan rekening bank toko dicatat untuk kemudahan transfer dan verifikasi audit.',
    ],
    tips: 'Pencatatan NPWP toko yang valid akan menghindarkan sekolah dari kelebihan/kesalahan pungutan pajak PPh 22.',
  },
  {
    stepNumber: 3,
    title: 'Pencatatan Saldo Bank & Mutasi Kas (Tarik Tunai)',
    shortDesc: 'Catat pencairan dana bantuan ke rekening bank sekolah serta penarikan kas tunai secara tertib.',
    iconName: 'Landmark',
    targetView: 'bankbook',
    buttonLabel: 'Buka Buku Kas Bank',
    details: [
      'Buka menu "Buku Pembantu Bank" atau klik "Mutasi Kas" di dashboard.',
      'Catat saldo masuk pencairan dana Bantuan Pemerintah Tahap I (70%) sesuai mutasi rekening koran.',
      'Setiap kali bendahara menarik uang tunai dari bank untuk belanja harian/upah tukang, catat transaksi "Penarikan Kas Tunai (Bank ke Kas Tunai)".',
      'Aplikasi secara otomatis mencatat pengeluaran di Buku Pembantu Bank dan penerimaan di Buku Kas Tunai, serta membukukan keduanya di BKU.',
    ],
    tips: 'Saldo BKU selalu merupakan akumulasi dari sisa saldo di Rekening Bank ditambah uang fisik di Brankas Kas Tunai.',
  },
  {
    stepNumber: 4,
    title: 'Input Transaksi Belanja & Otomasi Pajak',
    shortDesc: 'Catat belanja material, sewa alat, upah pekerja, serta hitung otomatis PPN, PPh, & Retribusi MBLB.',
    iconName: 'Receipt',
    targetView: 'transactions',
    buttonLabel: 'Buka Transaksi Belanja',
    details: [
      'Klik tombol "Tambah Transaksi" berwarna hijau di Header atau buka menu "Transaksi Belanja".',
      'Pilih tanggal transaksi, rekanan penyedia, dan jenis belanja (Material, Upah, Jasa, dsb.).',
      'Pilih metode pembayaran: "TUNAI" atau "TRANSFER BANK".',
      'Rinci item barang yang dibeli (nama bahan, volume, satuan, harga satuan).',
      'Centang opsi pajak yang berlaku: PPN 11%, PPh 22 (1,5%), PPh Final Perencana (3%), PPh Pengawas (4%), atau Retribusi MBLB.',
      'Aplikasi menghitung Nilai Bruto, Potongan Pajak, dan Nilai Netto yang dibayarkan secara presisi.',
      'Simpan transaksi; nomor transaksi dan nomor kwitansi SPJ terisi secara otomatis.',
    ],
    tips: 'Gunakan kalkulator cepat PPh Perencana (3%) & PPh Pengawas (4%) di submenu Buku Pembantu Pajak untuk menghitung honor tim teknis.',
  },
  {
    stepNumber: 5,
    title: 'Pembukuan Kas & Penentuan Bulan Cetak BKU',
    shortDesc: 'Kelola Buku Kas Umum (BKU), Buku Bank, Kas Tunai, dan atur bulan serta tanggal cetak BKU.',
    iconName: 'BookOpen',
    targetView: 'bku',
    buttonLabel: 'Buka Buku Kas Umum (BKU)',
    details: [
      'Buka menu "Buku Kas Umum (BKU)".',
      'Gunakan pemilih "Pilih Bulan BKU" di bagian atas tabel untuk menyaring buku kas per bulan (Januari s.d. Desember atau Seluruh Periode).',
      'Tentukan "Tanggal Cetak Dokumen" dan "Tempat Cetak" (misal: Medas, Lombok Tengah) sesuai tanggal penutupan kas bulanan sekolah.',
      'Periksa Rekonsiliasi Kas di bawah tabel: Saldo Kas Tunai + Saldo Bank harus bernilai pas dengan Saldo Akhir BKU.',
      'Klik "Cetak BKU (A4)" untuk menghasilkan berkas cetak siap tanda tangan Kepala Sekolah & Bendahara.',
    ],
    tips: 'Setiap akhir bulan bendahara wajib melakukan penutupan BKU dan memverifikasi sisa fisik uang kas dengan Kepala Sekolah.',
  },
  {
    stepNumber: 6,
    title: 'Pencetakan Kwitansi Resmi, BAST & Berkas SPJ',
    shortDesc: 'Cetak kwitansi pembayaran lengkap terbilang rupiah, BAST barang/jasa, dan Berita Acara Pemeriksaan.',
    iconName: 'Printer',
    targetView: 'print_center',
    buttonLabel: 'Buka Pusat Cetak Dokumen',
    details: [
      'Buka menu "Kwitansi & Berita Acara" atau klik tombol "Cetak Dokumen" di Header.',
      'Pilih transaksi yang ingin dicetak berkasnya.',
      'Pilih jenis dokumen: Kwitansi Resmi SPJ, Rincian Belanja, Berita Acara Serah Terima (BAST), atau Berita Acara Pemeriksaan Barang.',
      'Kwitansi otomatis dilengkapi nominal terbilang huruf, rincian potongan pajak, meterai jika > Rp 5.000.000, serta tanda tangan 3 pihak (Penerima, Bendahara, Kepala Sekolah).',
      'Tersedia tombol "Cetak Bundel Lengkap SPJ" untuk mencetak seluruh paket dokumen dalam satu klik.',
    ],
    tips: 'Semua dokumen telah diformat ramah cetak A4 presisi tanpa terpotong margin halaman.',
  },
  {
    stepNumber: 7,
    title: 'Penyetoran Pajak & Penginputan NTPN e-Billing',
    shortDesc: 'Monitoring pemotongan pajak dan pencatatan Nomor Transaksi Penerimaan Negara (NTPN).',
    iconName: 'Landmark',
    targetView: 'taxbook',
    buttonLabel: 'Buka Buku Pembantu Pajak',
    details: [
      'Buka menu "Buku Pembantu Pajak".',
      'Pantau seluruh pajak yang telah dipungut namun belum disetorkan (status merah/peringatan).',
      'Setelah bendahara membuat Kode Billing di DJP Online dan menyetor ke Bank Persepsi/Kantor Pos, catat kode NTPN dan tanggal setor.',
      'Status pajak akan otomatis berubah menjadi "LUNAS / DISETOR" dan siap diaudit inspektorat/BPK.',
    ],
    tips: 'Batas penyetoran pajak pemerintah paling lambat tanggal 10 bulan berikutnya setelah masa pajak berakhir.',
  },
  {
    stepNumber: 8,
    title: 'Laporan Realisasi, Ekspor Excel & Backup Database',
    shortDesc: 'Ekspor rekapitulasi ke format Microsoft Excel dan unduh file cadangan database JSON.',
    iconName: 'ArrowDownUp',
    targetView: 'import-export',
    buttonLabel: 'Buka Backup & Export',
    details: [
      'Buka menu "Laporan Keuangan" untuk melihat rekapitulasi belanja per bulan, per rekanan, per jenis belanja, dan per kegiatan.',
      'Klik tombol "Ekspor Excel (.xlsx)" pada laporan yang diinginkan untuk diolah di spreadsheet.',
      'Buka menu "Import / Export & Backup" dan klik "Unduh Cadangan Lengkap (JSON)".',
      'Simpan file cadangan di flashdisk atau Google Drive secara rutin setiap selesai input transaksi.',
      'Jika terjadi kendala pada komputer/browser, gunakan tombol "Pulihkan dari File Backup" untuk mengembalikan data secara utuh.',
    ],
    tips: 'Sangat disarankan melakukan Backup Database setiap akhir pekan atau setelah selesai menyelesaikan SPJ bulanan.',
  },
];

export const TECHNICAL_SUPPORT_FAQS: FaqItem[] = [
  {
    category: 'UMUM',
    question: 'Siapakah kontak pengembang resmi jika sekolah membutuhkan bantuan teknis atau asistensi SPJ?',
    answer: 'Pengembang resmi aplikasi SIMKEU Revitalisasi SDN 1 Medas adalah Mahzal Hadi, S. Pd. M. Pd (HP/WhatsApp: 087861641199). Anda dapat menghubungi beliau secara langsung via chat WhatsApp dengan menekan tombol hijau "WhatsApp Pengembang" di bagian bawah layar atau menu samping.',
  },
  {
    category: 'BKU',
    question: 'Bagaimana cara menentukan bulan dan tanggal cetak pada Buku Kas Umum (BKU)?',
    answer: 'Buka menu "Buku Kas Umum (BKU)". Di atas tabel transaksi, gunakan dropdown "Pilih Bulan BKU" untuk memfilter bulan yang diinginkan (contoh: Januari, Februari, dst.). Anda juga dapat mengisi kolom "Tanggal Cetak BKU" dan "Tempat Cetak" (misalnya: Medas, 31 Januari 2026). Tanggal tersebut otomatis tercetak pada lembar penandatanganan Kepala Sekolah dan Bendahara.',
  },
  {
    category: 'PAJAK',
    question: 'Kapan PPh Perencana (3%) dan PPh Pengawas (4%) harus dipotong?',
    answer: 'Berdasarkan PP No. 9 Tahun 2021 dan PMK No. 141/PMK.03/2016, PPh Final Jasa Perencana Konstruksi (3%) dipotong saat pembayaran honor/imbalan jasa perencanaan teknis atau gambar kerja. Sedangkan PPh Final Jasa Pengawas Konstruksi (4%) dipotong saat pembayaran jasa pengawasan teknis di lapangan. Gunakan fitur kalkulator di menu Pajak -> PPh Perencana / PPh Pengawas untuk menghitung otomatis DPP, potongan, dan nominal bersih yang diterima tenaga ahli.',
  },
  {
    category: 'PAJAK',
    question: 'Apakah belanja material di bawah Rp 2.000.000 dipungut PPh Pasal 22?',
    answer: 'Sesuai ketentuan PMK No. 59/PMK.03/2022, belanja barang dengan nilai pembayaran paling banyak Rp 2.000.000 (tidak termasuk PPN) TIDAK dipungut PPh Pasal 22. Jika nilai belanja di atas Rp 2.000.000, maka dipungut PPh Pasal 22 sebesar 1,5% bagi rekanan yang memiliki NPWP, atau 3% jika tidak memiliki NPWP.',
  },
  {
    category: 'SPJ_BAST',
    question: 'Kapan kwitansi belanja harus ditempeli meterai Rp 10.000?',
    answer: 'Berdasarkan UU No. 10 Tahun 2020 tentang Bea Meterai, dokumen kwitansi / tanda penerimaan uang dengan nominal pembayaran di atas Rp 5.000.000 wajib dibubuhi meterai tempel Rp 10.000 dan ditandatangani mengenai meterai tersebut. Untuk nominal sampai dengan Rp 5.000.000 tidak dikenakan bea meterai.',
  },
  {
    category: 'SPJ_BAST',
    question: 'Apa saja dokumen yang wajib ada dalam 1 bundel SPJ transaksi belanja?',
    answer: 'Setiap transaksi belanja yang dapat dipertanggungjawabkan minimal memiliki: (1) Nota Kontan/Faktur asli bermaterai jika perlu, (2) Kwitansi Resmi SPJ SIMKEU, (3) Rincian Perhitungan Belanja, (4) Berita Acara Penerimaan/Pemeriksaan Barang, (5) Berita Acara Serah Terima (BAST), (6) Bukti Setor Pajak (SSP/BPN) jika ada pungutan pajak, dan (7) Foto dokumentasi material/pekerjaan.',
  },
  {
    category: 'BACKUP',
    question: 'Apakah data yang diinput di SIMKEU aman jika komputer dimatikan atau internet terputus?',
    answer: 'Ya, seluruh data tersimpan secara otomatis dan persisten di penyimpanan browser lokal (IndexedDB & LocalStorage). Namun demi keamanan ekstra dari risiko pembersihan browser atau kerusakan laptop, SANGAT DISARANKAN untuk mengunduh Backup JSON secara berkala melalui menu "Import / Export & Backup". File backup tersebut dapat dipulihkan kapan saja di komputer mana pun.',
  },
];

export const SPJ_DOCUMENT_CHECKLIST: DocumentChecklistItem[] = [
  // 1. Persiapan
  {
    id: 'DOC-01',
    kategori: 'PERSIAPAN',
    namaDokumen: 'Surat Perjanjian Kerja Sama (PKS) Bantuan Pemerintah',
    keterangan: 'PKS antara Kepala Satuan Pendidikan dengan Pejabat Pembuat Komitmen (PPK) Direktorat Sekolah Dasar',
    penerbit: 'PPK & Satpen',
    statusKetersediaanDefault: true,
  },
  {
    id: 'DOC-02',
    kategori: 'PERSIAPAN',
    namaDokumen: 'Berita Acara Musyawarah Pembentukan Tim P2SP',
    keterangan: 'Musyawarah komite sekolah, kepala sekolah, dan dewan guru membentuk Panitia Pembangunan Satuan Pendidikan',
    penerbit: 'Satpen & Komite',
    statusKetersediaanDefault: true,
  },
  {
    id: 'DOC-03',
    kategori: 'PERSIAPAN',
    namaDokumen: 'SK Penetapan Tim Pelaksana P2SP & Tim Teknis',
    keterangan: 'Surat Keputusan Kepala Sekolah tentang pengangkatan pengurus P2SP, perencana, dan pengawas teknis',
    penerbit: 'Kepala Sekolah',
    statusKetersediaanDefault: true,
  },
  {
    id: 'DOC-04',
    kategori: 'PERSIAPAN',
    namaDokumen: 'Pakta Integritas Pelaksanaan Bantuan Pemerintah',
    keterangan: 'Surat pernyataan kesanggupan melaksanakan bantuan secara jujur, transparan, dan bebas KKN bermaterai',
    penerbit: 'Kepala Sekolah & P2SP',
    statusKetersediaanDefault: true,
  },
  {
    id: 'DOC-05',
    kategori: 'PERSIAPAN',
    namaDokumen: 'Rencana Anggaran Biaya (RAB) Pelaksanaan Awal',
    keterangan: 'RAB terinci yang disusun tim perencana teknis dan diverifikasi oleh dinas/tim teknis kementerian',
    penerbit: 'Tim Teknis P2SP',
    statusKetersediaanDefault: true,
  },

  // 2. Tahap 1 (70%)
  {
    id: 'DOC-06',
    kategori: 'TAHAP_1',
    namaDokumen: 'Surat Permohonan Penyaluran Dana Tahap I',
    keterangan: 'Permohonan resmi pencairan dana 70% dilampiri nomor rekening bank operasional P2SP',
    penerbit: 'Kepala Sekolah',
    statusKetersediaanDefault: true,
  },
  {
    id: 'DOC-07',
    kategori: 'TAHAP_1',
    namaDokumen: 'Kuitansi Penerimaan Dana Bantuan Tahap I (70%)',
    keterangan: 'Kuitansi resmi tanda penerimaan hibah bantuan pemerintah bermaterai Rp 10.000',
    penerbit: 'Bendahara & Kepsek',
    statusKetersediaanDefault: true,
  },
  {
    id: 'DOC-08',
    kategori: 'TAHAP_1',
    namaDokumen: 'SPTJM Penyaluran Tahap I',
    keterangan: 'Surat Pernyataan Tanggung Jawab Mutlak pencairan 70% bermaterai',
    penerbit: 'Kepala Sekolah',
    statusKetersediaanDefault: true,
  },
  {
    id: 'DOC-09',
    kategori: 'TAHAP_1',
    namaDokumen: 'Foto Dokumentasi Kondisi Fisik 0% (Kondisi Awal)',
    keterangan: 'Foto berwarna seluruh ruangan/titik revitalisasi sebelum pekerjaan dimulai dari titik sudut tetap',
    penerbit: 'Tim Teknis & P2SP',
    statusKetersediaanDefault: true,
  },

  // 3. Tahap 2 (30%)
  {
    id: 'DOC-10',
    kategori: 'TAHAP_2',
    namaDokumen: 'Laporan Kemajuan Pekerjaan Fisik Tahap I (Minimal 50%)',
    keterangan: 'Laporan prestasi kemajuan fisik mingguan/bulanan yang ditandatangani Tim Pengawas Teknis',
    penerbit: 'Tim Pengawas Teknis',
    statusKetersediaanDefault: false,
  },
  {
    id: 'DOC-11',
    kategori: 'TAHAP_2',
    namaDokumen: 'Laporan Penggunaan Dana (LPD) Tahap I (70%)',
    keterangan: 'Rekapitulasi realisasi belanja 70% lengkap dengan BKU dan fotokopi rekening koran bank',
    penerbit: 'Bendahara P2SP',
    statusKetersediaanDefault: false,
  },
  {
    id: 'DOC-12',
    kategori: 'TAHAP_2',
    namaDokumen: 'Berita Acara Kemajuan Fisik (BAKF) 50%',
    keterangan: 'Berita acara pemeriksaan fisik bersama tim teknis menyatakan pekerjaan telah mencapai target 50%',
    penerbit: 'P2SP & Tim Teknis',
    statusKetersediaanDefault: false,
  },
  {
    id: 'DOC-13',
    kategori: 'TAHAP_2',
    namaDokumen: 'Foto Dokumentasi Kondisi Fisik 25% dan 50%',
    keterangan: 'Foto progres tahapan pembangunan dari sudut pandang yang sama dengan foto 0%',
    penerbit: 'P2SP',
    statusKetersediaanDefault: false,
  },
  {
    id: 'DOC-14',
    kategori: 'TAHAP_2',
    namaDokumen: 'Kuitansi & SPTJM Penyaluran Dana Tahap II (30%)',
    keterangan: 'Kuitansi bermaterai tanda penerimaan dana tahap akhir 30%',
    penerbit: 'Kepala Sekolah',
    statusKetersediaanDefault: false,
  },

  // 4. Laporan Akhir (100%)
  {
    id: 'DOC-15',
    kategori: 'AKHIR_100',
    namaDokumen: 'Berita Acara Serah Terima (BAST) Pekerjaan Akhir 100%',
    keterangan: 'BAST antara Ketua P2SP dengan Kepala Satpen, dan BAST kepada PPK / Dinas Pendidikan',
    penerbit: 'P2SP & Kepala Sekolah',
    statusKetersediaanDefault: false,
  },
  {
    id: 'DOC-16',
    kategori: 'AKHIR_100',
    namaDokumen: 'Buku Kas Umum (BKU) Lengkap Tutup Buku',
    keterangan: 'BKU final cetak ditandatangani Kepala Sekolah dan Bendahara P2SP dengan saldo akhir nihil',
    penerbit: 'Bendahara P2SP',
    statusKetersediaanDefault: false,
  },
  {
    id: 'DOC-17',
    kategori: 'AKHIR_100',
    namaDokumen: 'Buku Pembantu Bank, Kas Tunai & Buku Pajak',
    keterangan: 'Seluruh buku pembantu penatausahaan kas dan perpajakan lengkap dengan NTPN setoran',
    penerbit: 'Bendahara P2SP',
    statusKetersediaanDefault: false,
  },
  {
    id: 'DOC-18',
    kategori: 'AKHIR_100',
    namaDokumen: 'SPTJM Laporan Pertanggungjawaban Akhir (100%)',
    keterangan: 'Surat Pernyataan Tanggung Jawab Mutlak atas seluruh penggunaan dana bantuan bermaterai Rp 10.000',
    penerbit: 'Kepala Sekolah',
    statusKetersediaanDefault: false,
  },
  {
    id: 'DOC-19',
    kategori: 'AKHIR_100',
    namaDokumen: 'Bukti Penutupan Rekening / Rekening Koran Nihil',
    keterangan: 'Rekening koran bank yang membuktikan dana bantuan telah terserap 100% tanpa sisa tidak wajar',
    penerbit: 'Bank Penyalur',
    statusKetersediaanDefault: false,
  },
  {
    id: 'DOC-20',
    kategori: 'AKHIR_100',
    namaDokumen: 'Album Foto Dokumentasi Fisik 100% dan Laporan Narasi',
    keterangan: 'Foto akhir bangunan revitalisasi siap dimanfaatkan beserta narasi hasil pelaksanaan pekerjaan',
    penerbit: 'Tim Teknis & P2SP',
    statusKetersediaanDefault: false,
  },
];
