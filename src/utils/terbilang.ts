/**
 * Fungsi Konversi Angka ke Terbilang Bahasa Indonesia
 * Menghasilkan ejaan baku formal untuk kwitansi dan dokumen keuangan resmi
 */

const SATUAN = [
  '',
  'satu',
  'dua',
  'tiga',
  'empat',
  'lima',
  'enam',
  'tujuh',
  'delapan',
  'sembilan',
  'sepuluh',
  'sebelas',
];

function convertBelowThousand(n: number): string {
  if (n === 0) return '';
  if (n < 12) return SATUAN[n];
  if (n < 20) return `${SATUAN[n - 10]} belas`;
  if (n < 100) {
    const sisa = n % 10;
    return `${SATUAN[Math.floor(n / 10)]} puluh${sisa ? ' ' + SATUAN[sisa] : ''}`;
  }
  if (n < 200) {
    const sisa = n - 100;
    return `seratus${sisa ? ' ' + convertBelowThousand(sisa) : ''}`;
  }
  const ratusan = Math.floor(n / 100);
  const sisa = n % 100;
  return `${SATUAN[ratusan]} ratus${sisa ? ' ' + convertBelowThousand(sisa) : ''}`;
}

export function terbilang(n: number | string): string {
  const num = typeof n === 'string' ? parseFloat(n) : n;

  if (isNaN(num)) return 'Nol rupiah';
  if (num === 0) return 'Nol rupiah';

  const isNegative = num < 0;
  const absNum = Math.abs(num);

  const integerPart = Math.floor(absNum);
  const decimalPart = Math.round((absNum - integerPart) * 100);

  if (integerPart === 0 && decimalPart === 0) {
    return 'Nol rupiah';
  }

  const parts: string[] = [];

  // Triliun (10^12)
  const triliun = Math.floor(integerPart / 1_000_000_000_000);
  const sisaTriliun = integerPart % 1_000_000_000_000;
  if (triliun > 0) {
    parts.push(`${convertBelowThousand(triliun)} triliun`);
  }

  // Miliar (10^9)
  const miliar = Math.floor(sisaTriliun / 1_000_000_000);
  const sisaMiliar = sisaTriliun % 1_000_000_000;
  if (miliar > 0) {
    parts.push(`${convertBelowThousand(miliar)} miliar`);
  }

  // Juta (10^6)
  const juta = Math.floor(sisaMiliar / 1_000_000);
  const sisaJuta = sisaMiliar % 1_000_000;
  if (juta > 0) {
    parts.push(`${convertBelowThousand(juta)} juta`);
  }

  // Ribu (10^3)
  const ribu = Math.floor(sisaJuta / 1_000);
  const sisaRibu = sisaJuta % 1_000;
  if (ribu > 0) {
    if (ribu === 1 && parts.length === 0) {
      parts.push('seribu');
    } else {
      parts.push(`${convertBelowThousand(ribu)} ribu`);
    }
  }

  // Sisa ratusan ke bawah
  if (sisaRibu > 0 || parts.length === 0) {
    const text = convertBelowThousand(sisaRibu);
    if (text) {
      parts.push(text);
    }
  }

  let result = parts.join(' ').replace(/\s+/g, ' ').trim();

  if (decimalPart > 0) {
    result += ` koma ${convertBelowThousand(decimalPart)} sen`;
  }

  result = `${isNegative ? 'minus ' : ''}${result} rupiah`;

  // Kapitalisasi huruf pertama
  return result.charAt(0).toUpperCase() + result.slice(1);
}
