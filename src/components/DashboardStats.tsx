/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Users, Briefcase, AlertTriangle, Clock } from "lucide-react";

interface DashboardStatsProps {
  totalEmployees: number;
  totalActiveContracts: number;
  criticalContracts: number;
  expiredContracts: number;
  onSelectTab: (tab: string) => void;
  onSetStatusFilter: (status: string) => void;
}

export default function DashboardStats({
  totalEmployees,
  totalActiveContracts,
  criticalContracts,
  expiredContracts,
  onSelectTab,
  onSetStatusFilter,
}: DashboardStatsProps) {
  
  const handleCardClick = (tab: string, filter: string) => {
    onSelectTab(tab);
    onSetStatusFilter(filter);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="dashboard_stats_grid">
      {/* 1. Total Karyawan */}
      <div 
        onClick={() => { onSelectTab("karyawan"); }}
        className="bg-[#161618] rounded-3xl border border-slate-800 p-6 shadow-xs hover:border-indigo-500/40 transition-all cursor-pointer group hover:shadow-lg hover:shadow-indigo-500/5"
        id="stat_card_total_employees"
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Total Karyawan</span>
          <div className="w-10 h-10 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform">
            <Users className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-sans font-bold tracking-tight text-white">{totalEmployees}</span>
          <span className="text-xs text-slate-400">Orang</span>
        </div>
        <p className="text-xs text-slate-500 mt-2 font-sans">Karyawan terdaftar aktif</p>
      </div>

      {/* 2. PKWT Aktif */}
      <div 
        onClick={() => handleCardClick("kontrak", "Aktif")}
        className="bg-[#161618] rounded-3xl border border-slate-800 p-6 shadow-xs hover:border-emerald-500/40 transition-all cursor-pointer group hover:shadow-lg hover:shadow-emerald-500/5"
        id="stat_card_active_contracts"
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">PKWT Aktif</span>
          <div className="w-10 h-10 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform">
            <Briefcase className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-sans font-bold tracking-tight text-white">{totalActiveContracts}</span>
          <span className="text-xs text-slate-400">Kontrak</span>
        </div>
        <p className="text-xs text-slate-500 mt-2 font-sans flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          Berjalan normal & aman
        </p>
      </div>

      {/* 3. Warning Kritis (<45 Hari) */}
      <div 
        onClick={() => handleCardClick("kontrak", "Kritis")}
        className="bg-[#161618] rounded-3xl border border-amber-500/30 p-6 shadow-xs hover:border-amber-500/60 transition-all cursor-pointer group hover:shadow-lg hover:shadow-amber-500/5 relative overflow-hidden"
        id="stat_card_critical_contracts"
      >
        {criticalContracts > 0 && (
          <div className="absolute right-0 top-0 bg-amber-500 text-[#0F0F11] font-mono text-[9px] font-extrabold px-2 py-0.5 rounded-bl-xl tracking-tight animate-bounce">
            URGENT
          </div>
        )}
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-mono font-bold tracking-wider text-amber-400 uppercase">Segera Berakhir</span>
          <div className="w-10 h-10 bg-amber-500/15 text-amber-400 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform relative">
            <AlertTriangle className="w-5 h-5" />
            {criticalContracts > 0 && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border-2 border-[#161618] rounded-full animate-ping"></span>
            )}
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-sans font-bold tracking-tight text-amber-400">{criticalContracts}</span>
          <span className="text-xs text-amber-400 font-bold">PKWT</span>
        </div>
        <p className="text-xs text-amber-500/80 mt-2 font-sans flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
          Kurang dari 45 Hari selesai
        </p>
      </div>

      {/* 4. Kontrak Kedaluwarsa */}
      <div 
        onClick={() => handleCardClick("kontrak", "Habis Kontrak")}
        className="bg-[#161618] rounded-3xl border border-slate-800 p-6 shadow-xs hover:border-rose-500/40 transition-all cursor-pointer group hover:shadow-lg hover:shadow-rose-500/5"
        id="stat_card_expired_contracts"
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Habis Kontrak</span>
          <div className="w-10 h-10 bg-[#e11d48]/10 text-rose-450 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-sans font-bold tracking-tight text-[#f43f5e]">{expiredContracts}</span>
          <span className="text-xs text-[#f43f5e]/80">Kontrak</span>
        </div>
        <p className="text-xs text-slate-500 mt-2 font-sans flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#f43f5e]"></span>
          Perlu segera ditindak lanjuti
        </p>
      </div>
    </div>
  );
}
