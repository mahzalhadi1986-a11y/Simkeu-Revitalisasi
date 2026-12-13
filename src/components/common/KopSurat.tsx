import React from 'react';
import { SchoolProfile } from '../../types';
import { formatPemda } from '../../utils/formatters';
import { LogoKemdikdasmen } from './LogoKemdikdasmen';

interface KopSuratProps {
  schoolProfile: SchoolProfile;
  subTitle?: string;
  documentTitle?: string;
  documentSubtitle?: string;
  className?: string;
}

export const KopSurat: React.FC<KopSuratProps> = ({
  schoolProfile,
  subTitle,
  documentTitle,
  documentSubtitle,
  className = '',
}) => {
  return (
    <div className={`pb-3 mb-5 text-center relative ${className}`}>
      {/* Baris Utama Kop: Logo Kiri + Teks Tengah + Spacer Kanan Penyeimbang */}
      <div className="flex items-center justify-between gap-3 sm:gap-4">
        {/* Logo Kemdikdasmen di sisi kiri */}
        <div className="shrink-0 w-16 sm:w-20 flex items-center justify-center">
          <LogoKemdikdasmen className="w-14 h-14 sm:w-18 sm:h-18" />
        </div>

        {/* Teks Identitas Resmi Instansi di tengah */}
        <div className="flex-1 text-center space-y-0.5">
          <div className="text-xs sm:text-sm font-semibold tracking-wider uppercase text-slate-700">
            {formatPemda(schoolProfile.kabupatenKota)}
          </div>
          <div className="text-xs sm:text-sm font-bold tracking-wider uppercase text-slate-800">
            Dinas Pendidikan dan Kebudayaan
          </div>
          <div className="text-base sm:text-xl font-black uppercase tracking-tight text-slate-950">
            {schoolProfile.namaSekolah}
          </div>
          <div className="text-[11px] sm:text-xs text-slate-700 font-medium">
            {schoolProfile.alamat}, {schoolProfile.desaKelurahan}, {schoolProfile.kecamatan}
            {schoolProfile.kodePos ? ` · Kode Pos ${schoolProfile.kodePos}` : ''}
          </div>
          {subTitle ? (
            <div className="text-[10px] sm:text-[11px] font-bold text-slate-900 uppercase tracking-wide">
              {subTitle}
            </div>
          ) : (
            <div className="text-[10px] sm:text-[11px] font-bold text-slate-900 uppercase tracking-wide">
              Program {schoolProfile.namaProgram} · Tahun Anggaran {schoolProfile.tahunAnggaran}
            </div>
          )}
        </div>

        {/* Penyeimbang Kanan (Spacer transparan dengan lebar identik logo agar teks kop presisi dan seimbang di tengah) */}
        <div
          className="shrink-0 w-16 sm:w-20 flex items-center justify-center opacity-0 pointer-events-none select-none print:flex"
          aria-hidden="true"
        >
          <div className="w-14 h-14 sm:w-18 sm:h-18" />
        </div>
      </div>

      {/* Garis Ganda Resmi Kop Surat (Kop Surat Border) */}
      <div className="w-full mt-3 border-b-4 border-double border-slate-950 kop-surat-border" />

      {/* Judul Dokumen Tambahan (jika disediakan, e.g. BKU, Buku Bank) */}
      {documentTitle && (
        <div className="mt-2.5">
          <div className="text-sm font-black text-slate-950 uppercase underline tracking-wider">
            {documentTitle}
          </div>
          {documentSubtitle && (
            <div className="text-xs text-slate-800 font-semibold mt-0.5">
              {documentSubtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
