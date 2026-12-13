/**
 * Formatters and string helpers for Indonesian administrative accounting
 */

export function formatRupiah(amount: number | undefined | null, includePrefix = true): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return includePrefix ? 'Rp 0' : '0';
  }
  const formatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(Math.round(amount));

  return includePrefix ? `Rp ${formatted}` : formatted;
}

export function formatRupiahDecimals(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '0,00';
  }
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDateIndo(dateStr: string | undefined | null): string {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateStr;
  }
}

export function formatDateShort(dateStr: string | undefined | null): string {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return dateStr;
  }
}

export function formatDateDdMmYy(dateStr: string | undefined | null): string {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${day}/${month}/${year}`;
  } catch {
    return dateStr;
  }
}

export function formatDateTimeIndo(isoStr: string | undefined | null): string {
  if (!isoStr) return '-';
  try {
    const date = new Date(isoStr);
    if (isNaN(date.getTime())) return isoStr;
    const datePart = formatDateShort(isoStr);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${datePart} ${hours}:${minutes}`;
  } catch {
    return isoStr;
  }
}

export function formatDateBastNarrative(dateStr: string | undefined | null): {
  hari: string;
  tanggal: string;
  bulan: string;
  tahun: string;
  fullNarrative: string;
} {
  const defaultRes = {
    hari: 'Senin',
    tanggal: '02',
    bulan: 'Maret',
    tahun: '2026',
    fullNarrative: 'Senin tanggal 02 bulan Maret tahun 2026',
  };
  if (!dateStr) return defaultRes;
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return defaultRes;
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = [
      'Januari',
      'Februari',
      'Maret',
      'April',
      'Mei',
      'Juni',
      'Juli',
      'Agustus',
      'September',
      'Oktober',
      'November',
      'Desember',
    ];
    const hari = days[d.getDay()];
    const tanggal = String(d.getDate()).padStart(2, '0');
    const bulan = months[d.getMonth()];
    const tahun = String(d.getFullYear());
    return {
      hari,
      tanggal,
      bulan,
      tahun,
      fullNarrative: `${hari} tanggal ${tanggal} bulan ${bulan} tahun ${tahun}`,
    };
  } catch {
    return defaultRes;
  }
}

export function formatPemda(kabupatenKota: string | undefined | null): string {
  if (!kabupatenKota) return 'Pemerintah Kabupaten Lombok Tengah';
  const clean = kabupatenKota.replace(/^Pemerintah\s+/i, '').trim();
  if (/^Kabupaten|^Kota/i.test(clean)) {
    return `Pemerintah ${clean}`;
  }
  return `Pemerintah Kabupaten ${clean}`;
}

export function cleanKabupatenName(kabupatenKota: string | undefined | null): string {
  if (!kabupatenKota) return 'Lombok Tengah';
  return kabupatenKota.replace(/^Pemerintah\s+/i, '').replace(/^Kabupaten\s+/i, '').replace(/^Kota\s+/i, '').trim();
}

