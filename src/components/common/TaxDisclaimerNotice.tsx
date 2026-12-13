import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';

export const TaxDisclaimerNotice: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [collapsed, setCollapsed] = useState(compact);

  if (compact && collapsed) {
    return (
      <div className="flex items-center justify-between text-xs bg-amber-50/80 border border-amber-200/80 text-amber-900 px-3 py-1.5 rounded-lg">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>Verifikasi ketentuan & tarif pajak resmi sebelum dokumen digunakan.</span>
        </div>
        <button
          onClick={() => setCollapsed(false)}
          className="text-amber-700 hover:text-amber-900 underline font-medium ml-2"
        >
          Baca Catatan
        </button>
      </div>
    );
  }

  return (
    <div className="bg-amber-50/90 border border-amber-200 text-amber-900 rounded-lg p-3 text-xs leading-relaxed transition-all">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="font-semibold text-amber-950 mb-0.5 flex items-center gap-1.5">
            <span>Pemberitahuan & Ketentuan Perpajakan</span>
          </p>
          <p className="text-amber-800">
            Perhitungan pajak dalam aplikasi ini merupakan alat bantu administrasi internal Program Revitalisasi.
            Pengguna/Bendahara wajib memeriksa kembali jenis pajak, dasar pengenaan (DPP), tarif, pemungutan,
            penyetoran (e-Billing/NTPN), dan pelaporan sesuai ketentuan perpajakan yang berlaku serta Petunjuk
            Teknis Revitalisasi Satuan Pendidikan sebelum dokumen digunakan sebagai dokumen resmi.
          </p>
        </div>
        {compact && (
          <button
            onClick={() => setCollapsed(true)}
            className="text-amber-600 hover:text-amber-800 p-0.5"
            title="Ciutkan"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
