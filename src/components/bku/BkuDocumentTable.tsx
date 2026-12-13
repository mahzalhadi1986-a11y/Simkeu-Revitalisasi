import React from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { LedgerEntry, SchoolProfile } from '../../types';
import { BkuTaxReconciliationSummary } from '../../utils/ledgerGenerator';
import {
  formatDateBastNarrative,
  formatDateDdMmYy,
  formatDateIndo,
  formatRupiah,
  formatRupiahDecimals,
} from '../../utils/formatters';
import { KopSurat } from '../common/KopSurat';

interface BkuDocumentTableProps {
  entries: LedgerEntry[];
  schoolProfile: SchoolProfile;
  periodLabel: string;
  signingDate: string;
  signingPlace: string;
  saldoAwalBulan?: number;
  openingDate?: string;
  openingLabel?: string;
  hasPeriodFilter?: boolean;
  summary: {
    totalPenerimaan: number;
    totalPengeluaran: number;
    saldoBku: number;
    saldoBank: number;
    saldoTunai: number;
  };
  taxSummary: BkuTaxReconciliationSummary;
  showKopSuratOnScreen?: boolean;
  showValidationAlerts?: boolean;
  canDeleteMovement?: boolean;
  onDeleteMovement?: (movementId: string) => void;
}

export const BkuDocumentTable: React.FC<BkuDocumentTableProps> = ({
  entries,
  schoolProfile,
  periodLabel,
  signingDate,
  signingPlace,
  saldoAwalBulan = 0,
  openingDate = '',
  openingLabel = 'Saldo Kas Awal Periode (Pindahan)',
  hasPeriodFilter = false,
  summary,
  taxSummary,
  showKopSuratOnScreen = false,
  showValidationAlerts = false,
  canDeleteMovement = false,
  onDeleteMovement,
}) => {
  const showOpeningRow = hasPeriodFilter && saldoAwalBulan !== 0;

  const periodPenerimaan = entries.reduce((sum, item) => sum + item.penerimaan, 0);
  const periodPengeluaran = entries.reduce((sum, item) => sum + item.pengeluaran, 0);

  const totalPenerimaanDisplay =
    (showOpeningRow && saldoAwalBulan > 0 ? saldoAwalBulan : 0) + periodPenerimaan;
  const totalPengeluaranDisplay =
    (showOpeningRow && saldoAwalBulan < 0 ? Math.abs(saldoAwalBulan) : 0) + periodPengeluaran;

  const saldoAkhirBku = summary.saldoBku;
  const totalBankTunai = summary.saldoBank + summary.saldoTunai;
  const selisihKas = Math.abs(saldoAkhirBku - totalBankTunai);

  const dateNarrative = formatDateBastNarrative(signingDate);
  const showActionCol = Boolean(canDeleteMovement && onDeleteMovement);

  const formatSaldoDecimals = (val: number): string => {
    if (val === 0) return '0,00';
    if (val < 0) return `(${formatRupiahDecimals(Math.abs(val))})`;
    return formatRupiahDecimals(val);
  };

  const formatBoxRp = (val: number, dashWhenZero = false): string => {
    if (val === 0) return dashWhenZero ? '-' : '0';
    if (val < 0) return `(${formatRupiah(Math.abs(val), false)})`;
    return formatRupiah(val, false);
  };

  return (
    <div className="bg-white text-black print:p-0">
      {/* Kop Surat Instansi */}
      <div className={showKopSuratOnScreen ? 'block' : 'hidden print:block'}>
        <KopSurat schoolProfile={schoolProfile} className="mb-2 pb-2" />
      </div>

      {/* Judul Resmi Buku Kas Umum sesuai PDF form BKU final */}
      <div className="text-center my-3 print:my-2">
        <h1 className="text-sm sm:text-base font-bold uppercase tracking-wide text-black">
          BUKU KAS UMUM
        </h1>
        <div className="text-xs sm:text-sm font-bold text-black mt-0.5">{periodLabel}</div>
      </div>

      {/* Tabel Resmi BKU 7 Kolom (Sesuai Lampiran form BKU final.pdf) */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-black text-[11px] print:text-[9px] leading-snug text-black">
          <thead>
            <tr className="bg-[#ffff00] text-black font-bold text-center">
              <th className="border border-black py-2 px-1.5 w-9 align-middle">No</th>
              <th className="border border-black py-2 px-1.5 w-20 align-middle whitespace-nowrap">
                Tanggal
              </th>
              <th className="border border-black py-2 px-2 align-middle min-w-[220px] print:min-w-0">
                Uraian
              </th>
              <th className="border border-black py-2 px-1.5 w-24 align-middle">No. Bukti</th>
              <th className="border border-black py-2 px-1.5 w-28 align-middle">
                Penerimaan (Rp)
              </th>
              <th className="border border-black py-2 px-1.5 w-28 align-middle">
                Pengeluaran (Rp)
              </th>
              <th className="border border-black py-2 px-1.5 w-28 align-middle">Saldo (Rp)</th>
              {showActionCol && (
                <th className="border border-black py-2 px-1.5 w-12 align-middle print:hidden">
                  Aksi
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {showOpeningRow && (
              <tr className="bg-white">
                <td className="border border-black py-1.5 px-1.5 text-center align-middle">-</td>
                <td className="border border-black py-1.5 px-1.5 text-center align-middle whitespace-nowrap">
                  {openingDate ? formatDateDdMmYy(openingDate) : '-'}
                </td>
                <td className="border border-black py-1.5 px-2 align-middle font-medium">
                  {openingLabel}
                </td>
                <td className="border border-black py-1.5 px-1.5 text-center align-middle">-</td>
                <td className="border border-black py-1.5 px-1.5 text-right align-middle whitespace-nowrap">
                  {saldoAwalBulan > 0 ? formatRupiahDecimals(saldoAwalBulan) : ''}
                </td>
                <td className="border border-black py-1.5 px-1.5 text-right align-middle whitespace-nowrap">
                  {saldoAwalBulan < 0 ? formatRupiahDecimals(Math.abs(saldoAwalBulan)) : ''}
                </td>
                <td
                  className={`border border-black py-1.5 px-1.5 text-right align-middle whitespace-nowrap font-medium ${
                    saldoAwalBulan < 0 ? 'bg-rose-100 text-rose-800 font-bold' : 'bg-[#c6efce]'
                  }`}
                >
                  {formatSaldoDecimals(saldoAwalBulan)}
                </td>
                {showActionCol && (
                  <td className="border border-black py-1.5 px-1.5 print:hidden" />
                )}
              </tr>
            )}

            {entries.length === 0 ? (
              <tr>
                <td
                  colSpan={showActionCol ? 8 : 7}
                  className="border border-black py-8 text-center text-slate-500 italic"
                >
                  Tidak ada catatan transaksi pada periode atau filter yang dipilih.
                </td>
              </tr>
            ) : (
              entries.map((item, idx) => {
                const isDeficit = item.hasNegativeBalance || item.saldo < 0;
                const isMovPrimary =
                  item.id.startsWith('mov-') && !item.id.endsWith('-in');
                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      isDeficit ? 'bg-rose-50 hover:bg-rose-100' : 'bg-white hover:bg-amber-50/20'
                    }`}
                  >
                    <td className="border border-black py-1.5 px-1.5 text-center align-middle">
                      {idx + 1}
                    </td>
                    <td className="border border-black py-1.5 px-1.5 text-center align-middle whitespace-nowrap">
                      {formatDateDdMmYy(item.tanggal)}
                    </td>
                    <td className="border border-black py-1.5 px-2 align-middle leading-snug">
                      <div>{item.uraian}</div>
                      {showValidationAlerts && item.hasNegativeBalance && item.validationAlert && (
                        <div className="mt-0.5 print:hidden">
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                            <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" />
                            <span>{item.validationAlert}</span>
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="border border-black py-1.5 px-1.5 text-center align-middle break-all">
                      {item.uraian.toLowerCase().includes('pindah') ? '-' : item.nomorBukti}
                    </td>
                    <td className="border border-black py-1.5 px-1.5 text-right align-middle whitespace-nowrap">
                      {item.penerimaan > 0 ? formatRupiahDecimals(item.penerimaan) : ''}
                    </td>
                    <td className="border border-black py-1.5 px-1.5 text-right align-middle whitespace-nowrap">
                      {item.pengeluaran > 0 ? formatRupiahDecimals(item.pengeluaran) : ''}
                    </td>
                    <td
                      className={`border border-black py-1.5 px-1.5 text-right align-middle whitespace-nowrap font-medium ${
                        item.saldo < 0 ? 'bg-rose-100 text-rose-800 font-bold' : 'bg-[#c6efce]'
                      }`}
                    >
                      {formatSaldoDecimals(item.saldo)}
                    </td>
                    {showActionCol && onDeleteMovement && (
                      <td className="border border-black py-1.5 px-1 text-center align-middle print:hidden">
                        {isMovPrimary && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm('Hapus pencatatan mutasi kas ini?')) {
                                onDeleteMovement(item.referensiId || '');
                              }
                            }}
                            className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded"
                            title="Hapus mutasi kas"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>

          <tfoot>
            <tr className="font-bold text-black">
              <td className="border border-black bg-[#ffff00] py-2 px-1.5" />
              <td className="border border-black bg-[#ffff00] py-2 px-1.5" />
              <td className="border border-black bg-[#ffff00] py-2 px-2" />
              <td className="border border-black bg-[#ffff00] py-2 px-1.5 text-center align-middle">
                Total
              </td>
              <td className="border border-black bg-[#ffff00] py-2 px-1.5 text-right align-middle whitespace-nowrap">
                {formatRupiahDecimals(totalPenerimaanDisplay)}
              </td>
              <td className="border border-black bg-[#ffff00] py-2 px-1.5 text-right align-middle whitespace-nowrap">
                {formatRupiahDecimals(totalPengeluaranDisplay)}
              </td>
              <td
                className={`border border-black py-2 px-1.5 text-right align-middle whitespace-nowrap ${
                  saldoAkhirBku < 0 ? 'bg-rose-200 text-rose-900' : 'bg-[#c6efce]'
                }`}
              >
                {formatSaldoDecimals(saldoAkhirBku)}
              </td>
              {showActionCol && (
                <td className="border border-black bg-[#ffff00] py-2 px-1.5 print:hidden" />
              )}
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Berita Acara Penutupan Kas & Keadaan/Posisi Buku (Sesuai PDF Halaman 3) */}
      <div className="print-avoid-break break-inside-avoid mt-5 text-[11px] print:text-[9.5px] text-black">
        <p className="font-bold mb-2 leading-relaxed">
          Pada hari ini {dateNarrative.hari}, tanggal {dateNarrative.tanggal} {dateNarrative.bulan}{' '}
          {dateNarrative.tahun}, Buku Kas Umum ditutup dengan keadaan/posisi buku sebagai berikut:
        </p>

        <table className="w-full border-collapse border border-black text-[11px] print:text-[9.5px] text-black">
          <colgroup>
            <col className="w-[46%]" />
            <col className="w-[10%]" />
            <col className="w-[22%]" />
            <col className="w-[22%]" />
          </colgroup>
          <tbody>
            <tr>
              <td colSpan={3} className="border border-black py-1.5 px-2 font-bold">
                Saldo Buku Kas Umum
              </td>
              <td
                className={`border border-black py-1.5 px-2 font-bold whitespace-nowrap ${
                  saldoAkhirBku < 0 ? 'bg-rose-100 text-rose-800' : 'bg-[#c6efce]'
                }`}
              >
                <div className="flex justify-between items-center gap-2">
                  <span>Rp</span>
                  <span>{formatBoxRp(saldoAkhirBku)}</span>
                </div>
              </td>
            </tr>

            <tr>
              <td colSpan={3} className="border border-black py-1.5 px-2">
                Terdiri dari
              </td>
              <td className="border border-black py-1.5 px-2" />
            </tr>

            <tr>
              <td colSpan={2} className="border border-black py-1.5 px-2">
                1. Saldo Bank
              </td>
              <td
                className={`border border-black py-1.5 px-2 whitespace-nowrap ${
                  summary.saldoBank < 0 ? 'bg-rose-50 text-rose-700 font-bold' : ''
                }`}
              >
                <div className="flex justify-between items-center gap-2">
                  <span>Rp</span>
                  <span>{formatBoxRp(summary.saldoBank)}</span>
                </div>
              </td>
              <td className="border border-black py-1.5 px-2" />
            </tr>

            <tr>
              <td colSpan={2} className="border border-black py-1.5 px-2">
                2. Saldo Pembantu Kas Tunai
              </td>
              <td
                className={`border border-black py-1.5 px-2 whitespace-nowrap ${
                  summary.saldoTunai < 0 ? 'bg-rose-50 text-rose-700 font-bold' : ''
                }`}
              >
                <div className="flex justify-between items-center gap-2">
                  <span>Rp</span>
                  <span>{formatBoxRp(summary.saldoTunai)}</span>
                </div>
              </td>
              <td className="border border-black py-1.5 px-2" />
            </tr>

            <tr>
              <td className="border border-black py-1.5 px-2" />
              <td colSpan={2} className="border border-black py-1.5 px-2" />
              <td className="border border-black py-1.5 px-2 font-bold bg-[#c6efce] whitespace-nowrap">
                <div className="flex justify-between items-center gap-2">
                  <span>Rp</span>
                  <span>{formatBoxRp(totalBankTunai)}</span>
                </div>
              </td>
            </tr>

            <tr>
              <td className="border border-black py-1.5 px-2" />
              <td colSpan={2} className="border border-black py-1.5 px-2 text-center font-bold">
                Perbedaan
              </td>
              <td
                className={`border border-black py-1.5 px-2 font-bold whitespace-nowrap ${
                  selisihKas > 0 ? 'bg-rose-100 text-rose-800' : 'bg-[#c6efce]'
                }`}
              >
                <div className="flex justify-between items-center gap-2">
                  <span>Rp</span>
                  <span>{selisihKas > 0 ? formatBoxRp(selisihKas) : '-'}</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Rekapitulasi Pajak (Buku Pembantu Pajak) - Sesuai PDF Halaman 3-4 */}
      <div className="print-avoid-break break-inside-avoid mt-4 text-[11px] print:text-[9.5px] text-black">
        <div className="font-bold mb-1.5">Rekapitulasi pajak (Buku Pembantu Pajak):</div>

        <table className="w-full border-collapse border border-black text-[11px] print:text-[9.5px] text-black">
          <colgroup>
            <col className="w-[78%]" />
            <col className="w-[22%]" />
          </colgroup>
          <tbody>
            <tr>
              <td className="border border-black py-1.5 px-2">
                Pajak dipungut/dipotong (termasuk saldo awal)
              </td>
              <td className="border border-black py-1.5 px-2 bg-[#c6efce] whitespace-nowrap">
                <div className="flex justify-between items-center gap-2">
                  <span>Rp</span>
                  <span>{formatBoxRp(taxSummary.pajakDipungut, true)}</span>
                </div>
              </td>
            </tr>

            <tr>
              <td className="border border-black py-1.5 px-2">Pajak disetor</td>
              <td className="border border-black py-1.5 px-2 bg-[#c6efce] whitespace-nowrap">
                <div className="flex justify-between items-center gap-2">
                  <span>Rp</span>
                  <span>{formatBoxRp(taxSummary.pajakDisetor, true)}</span>
                </div>
              </td>
            </tr>

            <tr>
              <td className="border border-black py-1.5 px-2 font-bold">
                Pajak belum disetor (termasuk dalam saldo BKU)
              </td>
              <td className="border border-black py-1.5 px-2 bg-[#c6efce] font-bold whitespace-nowrap">
                <div className="flex justify-between items-center gap-2">
                  <span>Rp</span>
                  <span>{formatBoxRp(taxSummary.pajakBelumDisetor, true)}</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <p className="italic text-[10.5px] print:text-[9px] text-black mt-1">
          Catatan: pajak yang belum disetor masih berada di rekening bank/kas tunai dan wajib
          disetor pada bulan berikutnya.
        </p>
      </div>

      {/* Lembar Tanda Tangan Resmi 3 Pihak (Sesuai PDF Halaman 4: Kepala Sekolah | Ketua P2SP | Bendahara) */}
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
