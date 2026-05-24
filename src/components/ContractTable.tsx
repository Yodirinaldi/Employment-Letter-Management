/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Search, Trash2, Calendar, FileText, Filter, AlertTriangle, RefreshCw, CheckCircle2, DollarSign, Edit } from "lucide-react";
import { Contract } from "../types";

interface ContractTableProps {
  contracts: Contract[];
  onDeleteContract: (id: string) => void;
  onRenewContract: (contract: Contract) => void;
  onEditContract?: (contract: Contract) => void;
  statusFilterFromParent?: string;
  onClearParentFilter?: () => void;
}

export default function ContractTable({
  contracts,
  onDeleteContract,
  onRenewContract,
  onEditContract,
  statusFilterFromParent = "",
  onClearParentFilter
}: ContractTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [contractToDelete, setContractToDelete] = useState<Contract | null>(null);

  const activeFilter = statusFilterFromParent || statusFilter;

  // Clear filter logic handling both internal and parent states
  const handleClearFilter = () => {
    setStatusFilter("");
    if (onClearParentFilter) {
      onClearParentFilter();
    }
  };

  const handleInternalFilterChange = (val: string) => {
    setStatusFilter(val);
    if (onClearParentFilter) {
      onClearParentFilter(); // Reset parent filter to prevent lockups
    }
  };

  const filteredContracts = contracts.filter(ctr => {
    const matchesSearch = 
      ctr.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ctr.employeeNik.includes(searchTerm) ||
      ctr.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ctr.department.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = activeFilter ? ctr.status === activeFilter : true;
    
    return matchesSearch && matchesStatus;
  });

  const toYMD = (indoStr: string) => {
    if (!indoStr || indoStr.includes("-")) return indoStr;
    const INDO_MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const parts = indoStr.split(' ');
    if (parts.length === 3) {
       const d = parts[0].padStart(2, '0');
       const mIdx = INDO_MONTHS.findIndex(m => m.toLowerCase() === parts[1].toLowerCase());
       if (mIdx !== -1) {
          const m = (mIdx + 1).toString().padStart(2, '0');
          return `${parts[2]}-${m}-${d}`;
       }
    }
    return indoStr;
  };

  const getDaysRemainingText = (endDateStr: string, status: string) => {
    if (!endDateStr || endDateStr === "Permanen" || endDateStr === "N/A" || endDateStr === "-") {
      return { text: "Hubungan Kerja Aktif (PKWTT)", color: "text-indigo-400 font-bold" };
    }

    const today = new Date();
    today.setHours(0,0,0,0);
    const end = new Date(toYMD(endDateStr));
    end.setHours(0,0,0,0);
    
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (status === "Diperbarui") {
      return { text: "Diarsipkan (Sudah Ditingkatkan)", color: "text-slate-500" };
    }
    
    if (diffDays < 0) {
      return { text: `Telah Berakhir (${Math.abs(diffDays)} hari yang lalu)`, color: "text-rose-400 font-semibold" };
    } else if (diffDays === 0) {
      return { text: "Berakhir Hari Ini!", color: "text-rose-500 font-black animate-pulse" };
    } else if (diffDays <= 45) {
      return { text: `Sisa Kontrak: ${diffDays} Hari Kritis`, color: "text-amber-400 font-bold animate-pulse" };
    } else {
      return { text: `${diffDays} hari tersisa`, color: "text-emerald-400 font-medium" };
    }
  };

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(num);
  };

  return (
    <div className="bg-[#161618] rounded-3xl border border-slate-800 shadow-lg overflow-hidden" id="contract_table_container">
      {/* Filters and Search Bar Container */}
      <div className="p-6 border-b border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="font-sans font-bold tracking-tight text-white text-lg flex items-center gap-2">
            Pelacakan Kontrak PKWT
            {activeFilter && (
              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                Filter: {activeFilter}
              </span>
            )}
          </h3>
          <p className="text-xs text-slate-400 mt-1">Daftar kontrak berjalan, pengingat 45 hari masa kritis, dan riwayat perpanjangan secara real-time.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Internal search input */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari Kontrak..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 text-white placeholder-slate-500 rounded-xl py-2 pl-9 pr-4 text-xs font-sans outline-none transition-all"
              id="search_contract_input"
            />
          </div>

          {/* Filter Dropdown */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <select
              value={activeFilter}
              onChange={(e) => handleInternalFilterChange(e.target.value)}
              className="bg-[#0F0F11] border border-slate-700 text-slate-305 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-slate-300 outline-none transition-all cursor-pointer font-sans"
              id="filter_contract_status_select"
            >
              <option value="">Semua Status</option>
              <option value="Aktif">Aktif (Aman)</option>
              <option value="Kritis">Kritis (&lt; 45 Hari)</option>
              <option value="Habis Kontrak">Habis Kontrak</option>
              <option value="Diperbarui">Diperbarui (Arsip)</option>
            </select>
          </div>

          {activeFilter && (
            <button
              onClick={handleClearFilter}
              className="text-xs text-slate-400 hover:text-indigo-400 font-medium cursor-pointer"
              id="btn_clear_status_filter"
            >
              Bersihkan Filter
            </button>
          )}
        </div>
      </div>

      {/* Main Table Content */}
      {filteredContracts.length === 0 ? (
        <div className="p-12 text-center flex flex-col items-center justify-center bg-[#161618]">
          <div className="w-12 h-12 bg-slate-800 text-slate-400 rounded-full flex items-center justify-center mb-3">
            <FileText className="w-6 h-6 border-slate-700" />
          </div>
          <p className="text-sm font-sans font-medium text-slate-300">Tidak ada kontrak kerja ditemukan</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchTerm || activeFilter ? "Cobalah bereskan filter pencarian atau status." : "Karyawan terpilih belum ditautkan kontrak kerja. Buka tab karyawan dan klik tombol 'Draft Employee Contract' untuk mulai."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/50 border-b border-slate-800">
                <th className="px-6 py-4 text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Karyawan</th>
                <th className="px-6 py-4 text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Peran / Jabatan</th>
                <th className="px-6 py-4 text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Masa Berlaku Kontrak</th>
                <th className="px-6 py-4 text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Sisa Waktu Kerja</th>
                <th className="px-6 py-4 text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Upah Pokok</th>
                <th className="px-6 py-4 text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Status</th>
                <th className="px-6 py-4 text-right text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredContracts.map((ctr) => {
                const clockInfo = getDaysRemainingText(ctr.endDate, ctr.status);
                
                return (
                  <tr key={ctr.id} className={`hover:bg-white/[0.01] transition-colors ${ctr.status === "Diperbarui" ? "opacity-50 bg-slate-900/10" : ""}`}>
                    {/* Employee Profile info */}
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-xs font-bold font-sans text-white">{ctr.employeeName}</div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">NIK: {ctr.employeeNik}</div>
                      </div>
                    </td>

                    {/* Position/Job details */}
                    <td className="px-6 py-4">
                      <div className="text-xs font-semibold text-slate-200 font-sans">{ctr.position}</div>
                      <div className="text-[10px] text-slate-500 uppercase font-mono mt-0.5">{ctr.department}</div>
                    </td>

                    {/* Timeline */}
                    <td className="px-6 py-4">
                      <div className="text-xs font-medium text-slate-300 font-sans">
                        {new Date(ctr.startDate.includes("-") ? ctr.startDate : toYMD(ctr.startDate)).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })} - 
                        <br />
                        {ctr.endDate === "Permanen" ? (
                          <span className="text-indigo-400 font-extrabold uppercase text-[10px] tracking-wide bg-indigo-950/40 px-1.5 py-0.5 rounded border border-indigo-900/60 inline-block mt-0.5">PKWTT Permanen</span>
                        ) : (
                          new Date(ctr.endDate.includes("-") ? ctr.endDate : toYMD(ctr.endDate)).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        Durasi: {ctr.durationMonths === -1 ? "Permanen" : `${ctr.durationMonths} Bulan`}
                      </div>
                    </td>

                    {/* Days left counter */}
                    <td className="px-6 py-4">
                      <div className={`text-xs ${clockInfo.color}`}>{clockInfo.text}</div>
                    </td>

                    {/* Wages */}
                    <td className="px-6 py-4">
                      <div className="text-xs text-slate-200 font-semibold font-mono">
                        {formatRupiah(ctr.salary)}
                      </div>
                    </td>

                    {/* Status badge and animated pulses */}
                    <td className="px-6 py-4">
                      {ctr.status === "Aktif" && (
                        <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold px-2.5 py-1 rounded-full">
                          <CheckCircle2 className="w-3 h-3" />
                          AKTIF
                        </span>
                      )}
                      
                      {ctr.status === "Kritis" && (
                        <span className="inline-flex items-center gap-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold px-2.5 py-1 rounded-full animate-pulse">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                          KRITIS (&lt;45 Hari)
                        </span>
                      )}

                      {ctr.status === "Habis Kontrak" && (
                        <span className="inline-flex items-center gap-1 bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-bold px-2.5 py-1 rounded-full">
                          <AlertTriangle className="w-3 h-3" />
                          KEDALUWARSA
                        </span>
                      )}

                      {ctr.status === "Diperbarui" && (
                        <span className="inline-flex items-center gap-1 bg-slate-800 text-slate-400 border border-slate-750 text-[10px] font-medium px-2.5 py-1 rounded-full">
                          ARSIP
                        </span>
                      )}
                    </td>

                    {/* User Quick Controls */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {ctr.status !== "Diperbarui" && onEditContract && (
                          <button
                            onClick={() => onEditContract(ctr)}
                            className="bg-emerald-500/10 hover:bg-emerald-600 border border-emerald-500/20 text-emerald-400 hover:text-white font-semibold text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="Edit / Mutasi"
                          >
                            <Edit className="w-3 h-3" />
                            Mutasi
                          </button>
                        )}

                        {ctr.status !== "Diperbarui" && (
                          <button
                            onClick={() => onRenewContract(ctr)}
                            className="bg-indigo-500/10 hover:bg-indigo-600 border border-indigo-500/20 text-indigo-400 hover:text-white font-semibold text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                            id={`btn_renew_ctr_${ctr.id}`}
                            title="Tingkatkan / Perbarui masa kontrak kerja (PKWT) karyawan"
                          >
                            <RefreshCw className="w-3 h-3" />
                            Perbarui
                          </button>
                        )}
                        
                        <button
                          onClick={() => {
                            setContractToDelete(ctr);
                          }}
                          className="text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 p-2 rounded-lg transition-colors cursor-pointer"
                          id={`btn_delete_ctr_${ctr.id}`}
                          title="Hapus Kontrak"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {contractToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1C1C1F] border border-slate-800 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
            <div className="p-6">
              <div className="flex items-center gap-3 text-rose-400 mb-4">
                <Trash2 className="w-6 h-6" />
                <h3 className="font-bold font-sans text-lg text-white">Hapus Kontrak</h3>
              </div>
              <p className="text-sm text-slate-300 mb-2">
                Apakah Anda yakin ingin menghapus catatan kontrak kerja <strong>{contractToDelete.position}</strong> untuk <strong className="text-white">{contractToDelete.employeeName}</strong>?
              </p>
              <p className="text-xs text-rose-400/80 p-3 bg-rose-500/10 rounded-xl mb-6 border border-rose-500/20 leading-relaxed font-mono">
                PERINGATAN: Tindakan ini bersifat permanen!
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setContractToDelete(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={() => {
                    onDeleteContract(contractToDelete.id);
                    setContractToDelete(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border border-rose-500/20 transition-all shadow-sm"
                >
                  Hapus Permanen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
