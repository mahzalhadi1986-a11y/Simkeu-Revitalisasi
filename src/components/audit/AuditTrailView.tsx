import React, { useState } from 'react';
import { History, Search, ShieldCheck, UserCheck, Calendar } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateTimeIndo } from '../../utils/formatters';

export const AuditTrailView: React.FC = () => {
  const { auditLogs } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('ALL');

  const filtered = auditLogs.filter((log) => {
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchAct = log.activity.toLowerCase().includes(q);
      const matchRef = log.referenceNumber.toLowerCase().includes(q);
      const matchKet = log.keterangan.toLowerCase().includes(q);
      const matchUser = log.user.toLowerCase().includes(q);
      if (!matchAct && !matchRef && !matchKet && !matchUser) return false;
    }

    if (filterRole !== 'ALL' && log.role !== filterRole) {
      return false;
    }

    return true;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-700" />
            <span>Audit Trail & Log Aktivitas Sistem</span>
          </h1>
          <p className="text-xs text-slate-500">
            Catatan kronologis perubahan data belanja, pembuatan kwitansi, setoran pajak, dan aktivitas administrator
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-2.5 text-xs">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari aktivitas, nomor transaksi, nama pengguna..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
        >
          <option value="ALL">Semua Peran</option>
          <option value="ADMIN">Admin</option>
          <option value="OPERATOR">Operator</option>
          <option value="VIEWER">Viewer</option>
        </select>
      </div>

      {/* Audit Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead className="bg-slate-100 text-slate-700 font-semibold border-b">
              <tr>
                <th className="p-3 w-10 text-center">No</th>
                <th className="p-3 w-40">Waktu & Tanggal</th>
                <th className="p-3 w-40">Pengguna & Peran</th>
                <th className="p-3 w-48">Aktivitas</th>
                <th className="p-3 w-48 font-mono">No. Referensi</th>
                <th className="p-3">Keterangan Aktivitas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Belum ada log aktivitas yang tercatat.
                  </td>
                </tr>
              ) : (
                filtered.map((log, idx) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="p-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                    <td className="p-3 text-slate-600 whitespace-nowrap">
                      {formatDateTimeIndo(log.timestamp)}
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-slate-800">{log.user}</div>
                      <span
                        className={`inline-block px-1.5 py-0.2 rounded text-[10px] font-bold ${
                          log.role === 'ADMIN'
                            ? 'bg-slate-900 text-white'
                            : log.role === 'OPERATOR'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {log.role}
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-slate-900">{log.activity}</td>
                    <td className="p-3 font-mono font-bold text-slate-700">{log.referenceNumber}</td>
                    <td className="p-3 text-slate-600">{log.keterangan}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
