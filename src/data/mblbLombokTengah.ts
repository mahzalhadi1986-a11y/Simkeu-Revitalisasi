// Data Tarif Pajak Retribusi Mineral Bukan Logam dan Batuan (MBLB / PMBLDB)
// Berdasarkan Keputusan Gubernur Nusa Tenggara Barat:
// 1. Nomor 031 - 97 Tahun 2018 (Tanggal 5 Februari 2018) - Berlaku sebelum 3 Oktober 2024
// 2. Nomor 500.10.25.7-631 Tahun 2024 (Tanggal 3 Oktober 2024) - Berlaku setelah 3 Oktober 2024
// Wilayah: Kabupaten Lombok Tengah (Tempat SDN 1 Medas Berada)
// Ketentuan: Tarif Pajak Daerah 20% dari Nilai Standar Patokan (Rp) per Satuan

export interface MblbMaterialItem {
  no: number;
  id: string;
  nama: string;
  satuan: 'm3' | 'Kg';
  hargaStandarSebelum: number | null;
  tarifSebelum: number | null;
  hargaStandarSetelah: number | null; // Berlaku sejak 3 Okt 2024 (terbaru)
  tarifSetelah: number | null;        // 20% dari Harga Standar Setelah 3 Okt 2024
  isCommonForSchool: boolean;        // Material umum revitalisasi sekolah (pasir, batu, tanah, kerikil)
  keterangan?: string;
}

export const MBLB_REGULATION_INFO = {
  nomorSkTerbaru: '500.10.25.7-631 Tahun 2024',
  tanggalSkTerbaru: '3 Oktober 2024',
  tentang: 'Penetapan Harga Patokan Mineral Bukan Logam dan Batuan (PMBLDB)',
  kabupaten: 'Lombok Tengah',
  provinsi: 'Nusa Tenggara Barat',
  tarifPersen: 20, // 20% dari nilai standar patokan
};

export const MBLB_MATERIALS: MblbMaterialItem[] = [
  {
    no: 1,
    id: 'mblb-basalt',
    nama: 'Basalt',
    satuan: 'm3',
    hargaStandarSebelum: 20000,
    tarifSebelum: 4000,
    hargaStandarSetelah: 20000,
    tarifSetelah: 4000,
    isCommonForSchool: false,
  },
  {
    no: 2,
    id: 'mblb-granit',
    nama: 'Granit',
    satuan: 'm3',
    hargaStandarSebelum: null,
    tarifSebelum: null,
    hargaStandarSetelah: null,
    tarifSetelah: null,
    isCommonForSchool: false,
  },
  {
    no: 3,
    id: 'mblb-granodiorit',
    nama: 'Granodiorit',
    satuan: 'm3',
    hargaStandarSebelum: null,
    tarifSebelum: null,
    hargaStandarSetelah: null,
    tarifSetelah: null,
    isCommonForSchool: false,
  },
  {
    no: 4,
    id: 'mblb-leusit',
    nama: 'Leusit',
    satuan: 'm3',
    hargaStandarSebelum: 24000,
    tarifSebelum: 4800,
    hargaStandarSetelah: 24000,
    tarifSetelah: 4800,
    isCommonForSchool: false,
  },
  {
    no: 5,
    id: 'mblb-pumice',
    nama: 'Pumice',
    satuan: 'm3',
    hargaStandarSebelum: 2000,
    tarifSebelum: 400,
    hargaStandarSetelah: 2000,
    tarifSetelah: 400,
    isCommonForSchool: false,
  },
  {
    no: 6,
    id: 'mblb-batu-apung',
    nama: 'Batu Apung',
    satuan: 'm3',
    hargaStandarSebelum: 2000,
    tarifSebelum: 400,
    hargaStandarSetelah: 2000,
    tarifSetelah: 400,
    isCommonForSchool: false,
  },
  {
    no: 7,
    id: 'mblb-kalsedon',
    nama: 'Kalsedon',
    satuan: 'Kg',
    hargaStandarSebelum: 36000,
    tarifSebelum: 7200,
    hargaStandarSetelah: 36000,
    tarifSetelah: 7200,
    isCommonForSchool: false,
  },
  {
    no: 8,
    id: 'mblb-marmer',
    nama: 'Marmer',
    satuan: 'm3',
    hargaStandarSebelum: 45000,
    tarifSebelum: 9000,
    hargaStandarSetelah: 45000,
    tarifSetelah: 9000,
    isCommonForSchool: false,
  },
  {
    no: 9,
    id: 'mblb-batu-gamping',
    nama: 'Batu Gamping',
    satuan: 'm3',
    hargaStandarSebelum: 20000,
    tarifSebelum: 4000,
    hargaStandarSetelah: 20000,
    tarifSetelah: 4000,
    isCommonForSchool: false,
  },
  {
    no: 10,
    id: 'mblb-andesit',
    nama: 'Andesit',
    satuan: 'm3',
    hargaStandarSebelum: 28000,
    tarifSebelum: 5600,
    hargaStandarSetelah: 28000,
    tarifSetelah: 5600,
    isCommonForSchool: false,
  },
  {
    no: 11,
    id: 'mblb-batu-gunung-quarry',
    nama: 'Batu Gunung Quarry Besar',
    satuan: 'm3',
    hargaStandarSebelum: 28000,
    tarifSebelum: 5600,
    hargaStandarSetelah: 28000,
    tarifSetelah: 5600,
    isCommonForSchool: true,
    keterangan: 'Pondasi struktur bangunan sekolah',
  },
  {
    no: 12,
    id: 'mblb-batu-kali',
    nama: 'Batu Kali',
    satuan: 'm3',
    hargaStandarSebelum: null,
    tarifSebelum: null,
    hargaStandarSetelah: 40000,
    tarifSetelah: 8000,
    isCommonForSchool: true,
    keterangan: 'Pondasi pasangan batu kali & talud',
  },
  {
    no: 13,
    id: 'mblb-kerikil-sungai',
    nama: 'Kerikil Sungai / Batu Pecah',
    satuan: 'm3',
    hargaStandarSebelum: 20000,
    tarifSebelum: 4000,
    hargaStandarSetelah: 20000,
    tarifSetelah: 4000,
    isCommonForSchool: true,
    keterangan: 'Campuran cor beton struktur',
  },
  {
    no: 14,
    id: 'mblb-sirtu',
    nama: 'Kerikil Berpasir Alami (Sirtu)',
    satuan: 'm3',
    hargaStandarSebelum: 16000,
    tarifSebelum: 3200,
    hargaStandarSetelah: 16000,
    tarifSetelah: 3200,
    isCommonForSchool: true,
    keterangan: 'Lapisan perkerasan & pengurukan halaman',
  },
  {
    no: 15,
    id: 'mblb-pasir-uruq',
    nama: 'Pasir Uruq',
    satuan: 'm3',
    hargaStandarSebelum: 11000,
    tarifSebelum: 2200,
    hargaStandarSetelah: 20000,
    tarifSetelah: 4000,
    isCommonForSchool: true,
    keterangan: 'Urugan bawah lantai & pondasi (SK 2024: Rp 4.000/m3)',
  },
  {
    no: 16,
    id: 'mblb-pasir-pasang',
    nama: 'Pasir Pasang / Pasir Cor',
    satuan: 'm3',
    hargaStandarSebelum: 20000,
    tarifSebelum: 4000,
    hargaStandarSetelah: 25000,
    tarifSetelah: 5000,
    isCommonForSchool: true,
    keterangan: 'Pasangan bata & plesteran dinding (SK 2024: Rp 5.000/m3)',
  },
  {
    no: 17,
    id: 'mblb-pasir-laut',
    nama: 'Pasir Laut',
    satuan: 'm3',
    hargaStandarSebelum: 45100,
    tarifSebelum: 9020,
    hargaStandarSetelah: 45100,
    tarifSetelah: 9020,
    isCommonForSchool: false,
  },
  {
    no: 18,
    id: 'mblb-tanah-uruq',
    nama: 'Tanah Uruq',
    satuan: 'm3',
    hargaStandarSebelum: 8000,
    tarifSebelum: 1600,
    hargaStandarSetelah: 20000,
    tarifSetelah: 4000,
    isCommonForSchool: true,
    keterangan: 'Pematangan lahan & peninggian lantai (SK 2024: Rp 4.000/m3)',
  },
  {
    no: 19,
    id: 'mblb-tanah-liat',
    nama: 'Tanah Liat',
    satuan: 'm3',
    hargaStandarSebelum: 4000,
    tarifSebelum: 800,
    hargaStandarSetelah: 10000,
    tarifSetelah: 2000,
    isCommonForSchool: false,
  },
  {
    no: 20,
    id: 'mblb-tanah-diatome',
    nama: 'Tanah Diatome',
    satuan: 'm3',
    hargaStandarSebelum: 24000,
    tarifSebelum: 4800,
    hargaStandarSetelah: 24000,
    tarifSetelah: 4800,
    isCommonForSchool: false,
  },
  {
    no: 21,
    id: 'mblb-tanah-serap',
    nama: 'Tanah Serap (Fullers Earth)',
    satuan: 'm3',
    hargaStandarSebelum: 34000,
    tarifSebelum: 6800,
    hargaStandarSetelah: 34000,
    tarifSetelah: 6800,
    isCommonForSchool: false,
  },
  {
    no: 22,
    id: 'mblb-tras',
    nama: 'Tras',
    satuan: 'm3',
    hargaStandarSebelum: 20000,
    tarifSebelum: 4000,
    hargaStandarSetelah: 20000,
    tarifSetelah: 4000,
    isCommonForSchool: false,
  },
  {
    no: 23,
    id: 'mblb-obsidian',
    nama: 'Obsidian',
    satuan: 'm3',
    hargaStandarSebelum: 16000,
    tarifSebelum: 3200,
    hargaStandarSetelah: 16000,
    tarifSetelah: 3200,
    isCommonForSchool: false,
  },
  {
    no: 24,
    id: 'mblb-trakhit',
    nama: 'Trakhit',
    satuan: 'm3',
    hargaStandarSebelum: 20000,
    tarifSebelum: 4000,
    hargaStandarSetelah: 20000,
    tarifSetelah: 4000,
    isCommonForSchool: false,
  },
  {
    no: 25,
    id: 'mblb-asbes',
    nama: 'Asbes',
    satuan: 'm3',
    hargaStandarSebelum: 28000,
    tarifSebelum: 5600,
    hargaStandarSetelah: 30000,
    tarifSetelah: 6000,
    isCommonForSchool: false,
  },
  {
    no: 26,
    id: 'mblb-bentonit',
    nama: 'Bentonit',
    satuan: 'm3',
    hargaStandarSebelum: 39000,
    tarifSebelum: 7800,
    hargaStandarSetelah: 39000,
    tarifSetelah: 7800,
    isCommonForSchool: false,
  },
  {
    no: 27,
    id: 'mblb-dolomit',
    nama: 'Dolomit',
    satuan: 'm3',
    hargaStandarSebelum: 8000,
    tarifSebelum: 1600,
    hargaStandarSetelah: 8000,
    tarifSetelah: 1600,
    isCommonForSchool: false,
  },
  {
    no: 28,
    id: 'mblb-kalsit',
    nama: 'Kalsit',
    satuan: 'm3',
    hargaStandarSebelum: 24000,
    tarifSebelum: 4800,
    hargaStandarSetelah: 24000,
    tarifSetelah: 4800,
    isCommonForSchool: false,
  },
  {
    no: 29,
    id: 'mblb-zeolit',
    nama: 'Zeolit',
    satuan: 'm3',
    hargaStandarSebelum: 24000,
    tarifSebelum: 4800,
    hargaStandarSetelah: 24000,
    tarifSetelah: 4800,
    isCommonForSchool: false,
  },
  {
    no: 30,
    id: 'mblb-gipsum',
    nama: 'Gipsum',
    satuan: 'm3',
    hargaStandarSebelum: 40000,
    tarifSebelum: 8000,
    hargaStandarSetelah: 40000,
    tarifSetelah: 8000,
    isCommonForSchool: false,
  },
  {
    no: 31,
    id: 'mblb-feldspar',
    nama: 'Feldspar',
    satuan: 'm3',
    hargaStandarSebelum: 23000,
    tarifSebelum: 4600,
    hargaStandarSetelah: 23000,
    tarifSetelah: 4600,
    isCommonForSchool: false,
  },
  {
    no: 32,
    id: 'mblb-fosfat',
    nama: 'Fosfat',
    satuan: 'm3',
    hargaStandarSebelum: 20000,
    tarifSebelum: 4000,
    hargaStandarSetelah: 20000,
    tarifSetelah: 4000,
    isCommonForSchool: false,
  },
  {
    no: 33,
    id: 'mblb-grafit',
    nama: 'Grafit',
    satuan: 'm3',
    hargaStandarSebelum: 28000,
    tarifSebelum: 5600,
    hargaStandarSetelah: 28000,
    tarifSetelah: 5600,
    isCommonForSchool: false,
  },
  {
    no: 34,
    id: 'mblb-halit',
    nama: 'Halit',
    satuan: 'm3',
    hargaStandarSebelum: 16000,
    tarifSebelum: 3200,
    hargaStandarSetelah: 16000,
    tarifSetelah: 3200,
    isCommonForSchool: false,
  },
  {
    no: 35,
    id: 'mblb-garam-batu',
    nama: 'Garam Batu',
    satuan: 'm3',
    hargaStandarSebelum: 16000,
    tarifSebelum: 3200,
    hargaStandarSetelah: 16000,
    tarifSetelah: 3200,
    isCommonForSchool: false,
  },
  {
    no: 36,
    id: 'mblb-magnesit',
    nama: 'Magnesit',
    satuan: 'm3',
    hargaStandarSebelum: 24000,
    tarifSebelum: 4800,
    hargaStandarSetelah: 24000,
    tarifSetelah: 4800,
    isCommonForSchool: false,
  },
  {
    no: 37,
    id: 'mblb-oker',
    nama: 'Oker',
    satuan: 'm3',
    hargaStandarSebelum: 26000,
    tarifSebelum: 5200,
    hargaStandarSetelah: 26000,
    tarifSetelah: 5200,
    isCommonForSchool: false,
  },
  {
    no: 38,
    id: 'mblb-pasir-kuarsa',
    nama: 'Pasir Kuarsa',
    satuan: 'm3',
    hargaStandarSebelum: 24000,
    tarifSebelum: 4800,
    hargaStandarSetelah: 24000,
    tarifSetelah: 4800,
    isCommonForSchool: false,
  },
  {
    no: 39,
    id: 'mblb-kaolin',
    nama: 'Kaolin',
    satuan: 'm3',
    hargaStandarSebelum: 40000,
    tarifSebelum: 8000,
    hargaStandarSetelah: 40000,
    tarifSetelah: 8000,
    isCommonForSchool: false,
  },
  {
    no: 40,
    id: 'mblb-perlit',
    nama: 'Perlit',
    satuan: 'm3',
    hargaStandarSebelum: 24000,
    tarifSebelum: 4800,
    hargaStandarSetelah: 24000,
    tarifSetelah: 4800,
    isCommonForSchool: false,
  },
  {
    no: 41,
    id: 'mblb-tawas',
    nama: 'Tawas',
    satuan: 'm3',
    hargaStandarSebelum: 16000,
    tarifSebelum: 3200,
    hargaStandarSetelah: 16000,
    tarifSetelah: 3200,
    isCommonForSchool: false,
  },
  {
    no: 42,
    id: 'mblb-talk',
    nama: 'Talk',
    satuan: 'm3',
    hargaStandarSebelum: 16000,
    tarifSebelum: 3200,
    hargaStandarSetelah: 16000,
    tarifSetelah: 3200,
    isCommonForSchool: false,
  },
  {
    no: 43,
    id: 'mblb-mika',
    nama: 'Mika',
    satuan: 'm3',
    hargaStandarSebelum: 20000,
    tarifSebelum: 4000,
    hargaStandarSetelah: 20000,
    tarifSetelah: 4000,
    isCommonForSchool: false,
  },
  {
    no: 44,
    id: 'mblb-yarosit',
    nama: 'Yarosit',
    satuan: 'm3',
    hargaStandarSebelum: 24000,
    tarifSebelum: 4800,
    hargaStandarSetelah: 24000,
    tarifSetelah: 4800,
    isCommonForSchool: false,
  },
];

/**
 * Kalkulasi Pajak Retribusi MBLB Lombok Tengah
 * Formula: Volume (m3/Kg) x Harga Standar Patokan NTB x 20%
 */
export function calculateMblbRetribusi(
  materialIdOrName: string,
  volume: number,
  useEffective2024: boolean = true
): {
  material: MblbMaterialItem | null;
  volume: number;
  hargaStandarSatuan: number;
  tarifPerSatuan: number;
  dppNilai: number;
  nilaiPajakRetribusi: number;
  rumusPerhitungan: string;
} {
  const norm = materialIdOrName.trim().toLowerCase();
  const material =
    MBLB_MATERIALS.find((m) => m.id === materialIdOrName) ||
    MBLB_MATERIALS.find((m) => m.nama.toLowerCase() === norm) ||
    MBLB_MATERIALS.find((m) => m.nama.toLowerCase().includes(norm)) ||
    null;

  if (!material) {
    return {
      material: null,
      volume,
      hargaStandarSatuan: 0,
      tarifPerSatuan: 0,
      dppNilai: 0,
      nilaiPajakRetribusi: 0,
      rumusPerhitungan: 'Material tidak ditemukan dalam daftar patokan NTB',
    };
  }

  const hargaStandarSatuan = useEffective2024
    ? material.hargaStandarSetelah ?? material.hargaStandarSebelum ?? 0
    : material.hargaStandarSebelum ?? material.hargaStandarSetelah ?? 0;

  const tarifPerSatuan = Math.round(hargaStandarSatuan * 0.2); // 20%
  const dppNilai = Math.round(volume * hargaStandarSatuan);
  const nilaiPajakRetribusi = Math.round(volume * tarifPerSatuan);

  const rumusPerhitungan = `${volume} ${material.satuan} × Rp ${tarifPerSatuan.toLocaleString('id-ID')} (20% dari standar Rp ${hargaStandarSatuan.toLocaleString('id-ID')}) = Rp ${nilaiPajakRetribusi.toLocaleString('id-ID')}`;

  return {
    material,
    volume,
    hargaStandarSatuan,
    tarifPerSatuan,
    dppNilai,
    nilaiPajakRetribusi,
    rumusPerhitungan,
  };
}

export const MBLB_SCHOOL_MATERIALS: MblbMaterialItem[] = MBLB_MATERIALS.filter((m) => m.isCommonForSchool);

export const SDN_1_MEDAS_LOCATION_INFO = {
  namaSekolah: 'SD NEGERI 1 MEDAS',
  npsn: '50200871',
  dusun: 'Dusun Bagu Dasan',
  desa: 'Desa Bagu',
  kecamatan: 'Kecamatan Pringgarata',
  kabupaten: 'Kabupaten Lombok Tengah',
  provinsi: 'Nusa Tenggara Barat',
  bapendaWilayah: 'Badan Pendapatan Daerah (BAPENDA) Kabupaten Lombok Tengah',
  perdaDasar: 'Peraturan Daerah Kabupaten Lombok Tengah tentang Pajak Daerah & Retribusi Daerah (PDRD)',
  skGubernurTerbaru: 'Keputusan Gubernur NTB Nomor 500.10.25.7-631 Tahun 2024',
  tanggalSkTerbaru: '3 Oktober 2024',
  tarifPersen: 20, // 20% dari nilai standar patokan per m3 atau Kg
};

export interface RitConversionOption {
  id: string;
  label: string;
  m3PerRit: number;
  keterangan: string;
}

export const RIT_CONVERSION_OPTIONS: RitConversionOption[] = [
  { id: 'pickup', label: 'Pick Up / Carry (1 rit ≈ 1.5 m³)', m3PerRit: 1.5, keterangan: 'Kapasitas bak pick up kecil' },
  { id: 'colt_diesel', label: 'Colt Diesel Engkel 4 Roda (1 rit ≈ 3.0 m³)', m3PerRit: 3.0, keterangan: 'Truk engkel 4 roda' },
  { id: 'dump_standar', label: 'Dump Truck Sedang 6 Roda (1 rit ≈ 4.0 m³)', m3PerRit: 4.0, keterangan: 'Standar pengiriman pasir & batu kali di Lombok Tengah' },
  { id: 'dump_besar', label: 'Dump Truck Besar / Tronton (1 rit ≈ 8.0 m³)', m3PerRit: 8.0, keterangan: 'Truk kapasitas besar' },
];

