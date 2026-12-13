import React, { useState } from 'react';
import { X, ArrowDownRight, ArrowUpRight, DollarSign, Wallet, Building2, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { KasEntryType } from '../../types';
import { formatRupiah } from '../../utils/formatters';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const KasMovementModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { addKasMovement, numberingConfig, showToast } = useApp();

  const [tanggal, setTanggal] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [tipe, setTipe] = useState<KasEntryType>('PENERIMAAN_DANA');
  const [nomorBukti, setNomorBukti] = useState<string>('KAS-IN-02/REV/2026');
  const [nominal, setNominal] = useState<number>(0);
  const [uraian, setUraian] = useState<string>('');
  const [keterangan, setKeterangan] = useState<string>('');

  const handleTipeChange = (newTipe: KasEntryType) => {
    setTipe(newTipe);
    const yr = numberingConfig.tahun || '2026';
    if (newTipe === 'PENERIMAAN_DANA') {
      setNomorBukti(`KAS-IN-${Date.now().toString().slice(-3)}/REV/${yr}`);
      if (!uraian) setUraian('Penerimaan Penyaluran Dana Revitalisasi SDN 1 Medas TA 2026 ke Rekening Bank');
    } else if (newTipe === 'TARIK_TUNAI') {
      setNomorBukti(`TRK-${Date.now().toString().slice(-3)}/REV/${yr}`);
      if (!uraian) setUraian('Penarikan Tunai dari Rekening Bank untuk Kas Tunai Operasional Bendahara');
    } else if (newTipe === 'SETOR_TUNAI') {
      setNomorBukti(`STR-${Date.now().toString().slice(-3)}/REV/${yr}`);
      if (!uraian) setUraian('Penyetoran Sisa Kas Tunai ke Rekening Bank');
    } else if (newTipe === 'BUNGA_BANK') {
      setNomorBukti(`BUNGA-${Date.now().toString().slice(-3)}/REV/${yr}`);
      if (!uraian) setUraian('Pendapatan Bunga Bank / Jasa Giro Rekening Revitalisasi');
    } else if (newTipe === 'BIAYA_ADMIN_BANK') {
      setNomorBukti(`ADM-${Date.now().toString().slice(-3)}/REV/${yr}`);
      if (!uraian) setUraian('Biaya Administrasi Buku Tabungan / Rekening Bank');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tanggal || !nomorBukti || nominal <= 0 || !uraian.trim()) {
      showToast('Harap lengkapi semua kolom dengan benar', 'error');
      return;
    }

    let dariAkun: 'BANK' | 'TUNAI' | 'EKSTERNAL' = 'EKSTERNAL';
    let keAkun: 'BANK' | 'TUNAI' | 'KAS_NEGARA' = 'BANK';

    if (tipe === 'PENERIMAAN_DANA' || tipe === 'BUNGA_BANK' || tipe === 'LAINNYA') {
      dariAkun = 'EKSTERNAL';
      keAkun = 'BANK';
    } else if (tipe === 'TARIK_TUNAI') {
      dariAkun = 'BANK';
      keAkun = 'TUNAI';
    } else if (tipe === 'SETOR_TUNAI') {
      dariAkun = 'TUNAI';
      keAkun = 'BANK';
    } else if (tipe === 'BIAYA_ADMIN_BANK') {
      dariAkun = 'BANK';
      keAkun = 'KAS_NEGARA';
    }

    addKasMovement({
      tanggal,
      nomorBukti,
      tipe,
      uraian,
      nominal,
      dariAkun,
      keAkun,
      keterangan,
      createdBy: 'Bendahara Revitalisasi',
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Catat Mutasi / Penerimaan Kas</h2>
              <p className="text-xs text-slate-500">Penerimaan dana, penarikan kas tunai, atau transaksi perbankan</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Jenis Transaksi Kas *</label>
            <select
              value={tipe}
              onChange={(e) => handleTipeChange(e.target.value as KasEntryType)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="PENERIMAAN_DANA">1. Penerimaan Penyaluran Dana (Masuk ke Rekening Bank)</option>
              <option value="TARIK_TUNAI">2. Penarikan Tunai dari Bank (Bank ➔ Kas Tunai Bendahara)</option>
              <option value="SETOR_TUNAI">3. Penyetoran Kas Tunai ke Bank (Kas Tunai ➔ Bank)</option>
              <option value="BUNGA_BANK">4. Jasa Giro / Bunga Bank (Masuk ke Bank)</option>
              <option value="BIAYA_ADMIN_BANK">5. Biaya Administrasi Bank (Keluar dari Bank)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Tanggal Transaksi *</label>
              <input
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Nomor Bukti Kas *</label>
              <input
                type="text"
                value={nomorBukti}
                onChange={(e) => setNomorBukti(e.target.value)}
                placeholder="No. BKU / Slip Bank"
                className="w-full px-3 py-2 border rounded-lg font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Nominal Transaksi (Rp) *</label>
            <input
              type="number"
              min="1"
              step="any"
              value={nominal || ''}
              onChange={(e) => setNominal(parseFloat(e.target.value) || 0)}
              placeholder="Contoh: 150000000"
              className="w-full px-3 py-2 border rounded-lg font-mono text-base font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              required
            />
            <div className="text-[11px] text-emerald-800 font-semibold mt-1">
              Terbaca: {formatRupiah(nominal)}
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Uraian Pembukuan *</label>
            <textarea
              rows={2}
              value={uraian}
              onChange={(e) => setUraian(e.target.value)}
              placeholder="Uraian yang akan dicatat pada Buku Kas Umum & Buku Pembantu"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Keterangan Tambahan / Ref Bank</label>
            <input
              type="text"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="No. rekening / slip setor / catatan khusus"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg shadow-sm"
            >
              Simpan Mutasi Kas
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
