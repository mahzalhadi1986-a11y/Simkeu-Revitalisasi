import React from 'react';
import { Edit3 } from 'lucide-react';
import { SchoolProfile } from '../../types';
import { TaxBookEntry } from '../../utils/ledgerGenerator';
import { formatDateDdMmYy, formatDateIndo, formatRupiahDecimals } from '../../utils/formatters';
import { KopSurat } from '../common/KopSurat';

interface TaxBookDocumentTableProps {
  entries: TaxBookEntry[];
  schoolProfile: SchoolProfile;
  periodLabel: string;
  signingDate: string;
  signingPlace: string;
  saldoAwalPeriode?: number;
  showKopSuratOnScreen?: boolean;
  canEdit?: boolean;
  onEditEntry?: (entry: TaxBookEntry) => void;
}

export const TaxBookDocumentTable: React.FC<TaxBookDocumentTableProps> = ({
  entries,
  schoolProfile,
  periodLabel,
  signingDate,
  signingPlace,
  saldoAwalPeriode = 0,
  showKopSuratOnScreen = false,
  canEdit = false,
  onEditEntry,
}) => {
  // Hitung running saldo yang konsisten untuk tampilan tabel aktif
  let runningSaldo = saldoAwalPeriode;
  const rowsWithBalance = entries.map((entry) => {
    runningSaldo = runningSaldo + entry.penerimaan - entry.pengeluaran;
    return {
      ...entry,
      displaySaldo: runningSaldo,
    };
  });

  const totalPenerimaan =
    (saldoAwalPeriode > 0 ? saldoAwalPeriode : 0) +
    entries.reduce((sum, e) => sum + e.penerimaan, 0);
  const totalPengeluaran = entries.reduce((sum, e) => sum + e.pengeluaran, 0);
  const saldoAkhir = saldoAwalPeriode + entries.reduce((sum, e) => sum + e.penerimaan - e.pengeluaran, 0);

  const formatCellAmount = (val: number, showZero = false): string => {
    if (val === 0) return showZero ? '0' : '';
    if (val < 0) return `(${formatRupiahDecimals(Math.abs(val))})`;
    return formatRupiahDecimals(val);
  };

  const formatSaldoDisplay = (val: number): string => {
    if (val === 0) return '-';
    if (val < 0) return `(${formatRupiahDecimals(Math.abs(val))})`;
    return formatRupiahDecimals(val);
  };

  const showActionCol = Boolean(onEditEntry && canEdit);

  return (
    <div className="bg-white text-black print:p-0">
      {/* Kop Surat Instansi */}
      <div className={showKopSuratOnScreen ? 'block' : 'hidden print:block'}>
        <KopSurat schoolProfile={schoolProfile} className="mb-2 pb-2" />
      </div>

      {/* Judul Resmi Buku Pembantu Pajak (Sesuai Format PDF Lampiran) */}
      <div className="text-center my-3 print:my-2">
        <h1 className="text-sm sm:text-base font-bold uppercase tracking-wide text-black">
          BUKU PEMBANTU PAJAK
        </h1>
        <div className="text-xs sm:text-sm font-bold text-black mt-0.5">{periodLabel}</div>
      </div>

      {/* Tabel Resmi Buku Pembantu Pajak 10 Kolom */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-black text-[11px] print:text-[9px] leading-snug text-black">
          <thead>
            <tr className="bg-[#ffff00] text-black font-bold text-center">
              <th className="border border-black py-2 px-1.5 w-8 align-middle">No</th>
              <th className="border border-black py-2 px-1.5 w-20 align-middle">
                Tanggal
                <br />
                Transaksi
              </th>
              <th className="border border-black py-2 px-2 align-middle min-w-[200px] print:min-w-0">
                Uraian Transaksi
              </th>
              <th className="border border-black py-2 px-1.5 w-24 align-middle">
                No. Bukti
                <br />
                Transaksi
              </th>
              <th className="border border-black py-2 px-1.5 w-24 align-middle">
                Jenis Bukti
                <br />
                Pajak
              </th>
              <th className="border border-black py-2 px-1.5 w-28 align-middle">
                Nomor Bukti Pajak
              </th>
              <th className="border border-black py-2 px-1.5 w-20 align-middle">Jenis Pajak</th>
              <th className="border border-black py-2 px-1.5 w-24 align-middle">
                Penerimaan (Rp)
              </th>
              <th className="border border-black py-2 px-1.5 w-24 align-middle">
                Pengeluaran (Rp)
              </th>
              <th className="border border-black py-2 px-1.5 w-24 align-middle">Saldo (Rp)</th>
              {showActionCol && (
                <th className="border border-black py-2 px-1.5 w-16 align-middle print:hidden">
                  Aksi
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {saldoAwalPeriode !== 0 && (
              <tr className="bg-white">
                <td className="border border-black py-1.5 px-1.5 text-center align-middle">-</td>
                <td className="border border-black py-1.5 px-1.5 text-center align-middle whitespace-nowrap">
                  -
                </td>
                <td className="border border-black py-1.5 px-2 align-middle font-medium">
                  Saldo Pajak Belum Disetor Periode Sebelumnya (Pindahan)
                </td>
                <td className="border border-black py-1.5 px-1.5 text-center align-middle">-</td>
                <td className="border border-black py-1.5 px-1.5 text-center align-middle">-</td>
                <td className="border border-black py-1.5 px-1.5 text-center align-middle">-</td>
                <td className="border border-black py-1.5 px-1.5 text-center align-middle">-</td>
                <td className="border border-black py-1.5 px-1.5 text-right align-middle whitespace-nowrap">
                  {saldoAwalPeriode > 0 ? formatRupiahDecimals(saldoAwalPeriode) : ''}
                </td>
                <td className="border border-black py-1.5 px-1.5 text-right align-middle whitespace-nowrap">
                  {saldoAwalPeriode < 0 ? formatRupiahDecimals(Math.abs(saldoAwalPeriode)) : ''}
                </td>
                <td className="border border-black py-1.5 px-1.5 text-right align-middle whitespace-nowrap bg-[#c6efce]">
                  {formatSaldoDisplay(saldoAwalPeriode)}
                </td>
                {showActionCol && <td className="border border-black py-1.5 px-1.5 print:hidden" />}
              </tr>
            )}

            {rowsWithBalance.length === 0 ? (
              <tr>
                <td
                  colSpan={showActionCol ? 11 : 10}
                  className="border border-black py-8 text-center text-slate-500 italic"
                >
                  Tidak ada catatan transaksi pajak pada filter ini.
                </td>
              </tr>
            ) : (
              rowsWithBalance.map((entry, idx) => {
                const isSetor = entry.rowType === 'SETOR';
                return (
                  <tr
                    key={entry.id}
                    className={`transition-colors ${
                      isSetor ? 'bg-slate-50/40 hover:bg-slate-50' : 'bg-white hover:bg-amber-50/20'
                    }`}
                  >
                    <td className="border border-black py-1.5 px-1.5 text-center align-middle">
                      {idx + 1}
                    </td>
                    <td className="border border-black py-1.5 px-1.5 text-center align-middle whitespace-nowrap">
                      {formatDateDdMmYy(entry.tanggal)}
                    </td>
                    <td className="border border-black py-1.5 px-2 align-middle">
                      {entry.uraianTransaksi}
                    </td>
                    <td className="border border-black py-1.5 px-1.5 text-center align-middle break-all">
                      {entry.noBuktiTransaksi}
                    </td>
                    <td className="border border-black py-1.5 px-1.5 text-center align-middle whitespace-nowrap">
                      {entry.jenisBuktiPajak}
                    </td>
                    <td className="border border-black py-1.5 px-1.5 text-center align-middle break-all text-[10px] print:text-[8.5px]">
                      {entry.nomorBuktiPajak}
                    </td>
                    <td className="border border-black py-1.5 px-1.5 text-center align-middle whitespace-nowrap">
                      {entry.jenisPajak}
                    </td>
                    <td className="border border-black py-1.5 px-1.5 text-right align-middle whitespace-nowrap">
                      {entry.rowType === 'PUNGUT_POTONG'
                        ? formatCellAmount(entry.penerimaan, true)
                        : ''}
                    </td>
                    <td className="border border-black py-1.5 px-1.5 text-right align-middle whitespace-nowrap">
                      {entry.rowType === 'SETOR' ? formatCellAmount(entry.pengeluaran, true) : ''}
                    </td>
                    <td className="border border-black py-1.5 px-1.5 text-right align-middle whitespace-nowrap bg-[#c6efce] font-medium">
                      {formatSaldoDisplay(entry.displaySaldo)}
                    </td>
                    {showActionCol && onEditEntry && (
                      <td className="border border-black py-1.5 px-1.5 text-center align-middle print:hidden">
                        <button
                          type="button"
                          onClick={() => onEditEntry(entry)}
                          className={`px-2 py-1 rounded text-[10px] font-semibold inline-flex items-center gap-1 transition-colors ${
                            entry.statusSetor === 'SUDAH_SETOR'
                              ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300'
                          }`}
                          title="Edit Bukti Potong / Faktur Pajak & Bukti Setor (NTPN / NTPD)"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>{entry.statusSetor === 'SUDAH_SETOR' ? 'Edit' : 'Setor'}</span>
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>

          <tfoot>
            {/* Baris Total (Kuning + Hijau di Saldo) */}
            <tr className="font-bold text-black">
              <td className="border border-black bg-[#ffff00] py-2 px-1.5 text-center align-middle">
                Total
              </td>
              <td className="border border-black bg-[#ffff00] py-2 px-1.5" />
              <td className="border border-black bg-[#ffff00] py-2 px-2" />
              <td className="border border-black bg-[#ffff00] py-2 px-1.5" />
              <td className="border border-black bg-[#ffff00] py-2 px-1.5" />
              <td className="border border-black bg-[#ffff00] py-2 px-1.5" />
              <td className="border border-black bg-[#ffff00] py-2 px-1.5" />
              <td className="border border-black bg-[#ffff00] py-2 px-1.5 text-right align-middle whitespace-nowrap">
                {formatRupiahDecimals(totalPenerimaan)}
              </td>
              <td className="border border-black bg-[#ffff00] py-2 px-1.5 text-right align-middle whitespace-nowrap">
                {formatRupiahDecimals(totalPengeluaran)}
              </td>
              <td className="border border-black bg-[#c6efce] py-2 px-1.5 text-right align-middle whitespace-nowrap">
                {formatSaldoDisplay(saldoAkhir)}
              </td>
              {showActionCol && (
                <td className="border border-black bg-[#ffff00] py-2 px-1.5 print:hidden" />
              )}
            </tr>

            {/* Baris Saldo pajak belum disetor */}
            <tr className="font-bold text-black">
              <td
                colSpan={7}
                className="border border-black bg-[#ffff00] py-2 px-2 text-center align-middle"
              >
                Saldo pajak belum disetor (Penerimaan - Pengeluaran)
              </td>
              <td
                colSpan={3}
                className="border border-black bg-[#c6efce] py-2 px-2 text-center align-middle whitespace-nowrap"
              >
                {formatSaldoDisplay(saldoAkhir)}
              </td>
              {showActionCol && (
                <td className="border border-black bg-[#ffff00] py-2 px-1.5 print:hidden" />
              )}
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Lembar Tanda Tangan Resmi (Kepala Sekolah | Tempat/Tanggal + Mengetahui + Ketua P2SP | Bendahara) */}
      <div className="print-signature-block print-avoid-break break-inside-avoid mt-6 pt-2">
        <table className="print-signature-table w-full border-collapse border-none text-black text-xs">
          <tbody>
            <tr className="border-none">
              <td className="w-1/3 align-top text-center border-none p-2 text-xs">
                <div className="invisible select-none">&nbsp;</div>
                <div className="invisible select-none">&nbsp;</div>
                <div className="font-bold text-black">Kepala {schoolProfile.namaSekolah}</div>
                <div className="h-20" />
                <div className="font-bold text-black">{schoolProfile.namaKepalaSekolah}</div>
                {schoolProfile.nipKepalaSekolah && schoolProfile.nipKepalaSekolah !== '-' && (
                  <div className="text-[11px] text-slate-800">
                    NIP. {schoolProfile.nipKepalaSekolah}
                  </div>
                )}
              </td>

              <td className="w-1/3 align-top text-center border-none p-2 text-xs">
                <div className="font-bold text-black">
                  {signingPlace}, {formatDateIndo(signingDate)}
                </div>
                <div className="font-bold text-black">Mengetahui,</div>
                <div className="font-bold text-black">Ketua P2SP</div>
                <div className="h-20" />
                <div className="font-bold text-black">
                  {schoolProfile.namaKetuaP2sp || 'Lalu Dedi Kurniawan'}
                </div>
                {schoolProfile.nipKetuaP2sp && schoolProfile.nipKetuaP2sp !== '-' && (
                  <div className="text-[11px] text-slate-800">
                    NIP. {schoolProfile.nipKetuaP2sp}
                  </div>
                )}
              </td>

              <td className="w-1/3 align-top text-center border-none p-2 text-xs">
                <div className="invisible select-none">&nbsp;</div>
                <div className="invisible select-none">&nbsp;</div>
                <div className="font-bold text-black">Bendahara</div>
                <div className="h-20" />
                <div className="font-bold text-black">{schoolProfile.namaBendahara}</div>
                {schoolProfile.nipBendahara && schoolProfile.nipBendahara !== '-' && (
                  <div className="text-[11px] text-slate-800">
                    NIP. {schoolProfile.nipBendahara}
                  </div>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
