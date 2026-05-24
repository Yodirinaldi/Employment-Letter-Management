/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ShieldCheck, Clock, Trash2, Database, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { ActivityLog } from "../types";

interface LogsPanelProps {
  logs: ActivityLog[];
  onClearLogs: () => void;
  onRefresh: () => void;
}

export default function LogsPanel({ logs, onClearLogs, onRefresh }: LogsPanelProps) {
  
  const getLogTypeBadge = (type: ActivityLog["type"]) => {
    switch (type) {
      case "SUCCESS":
        return {
          bg: "bg-emerald-950/25 text-emerald-300 border-emerald-900/40",
          icon: <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
        };
      case "WARNING":
        return {
          bg: "bg-amber-950/25 text-amber-300 border-amber-900/40",
          icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
        };
      case "ERROR":
        return {
          bg: "bg-red-950/25 text-red-300 border-red-900/40",
          icon: <AlertTriangle className="w-3.5 h-3.5 text-red-400 animate-pulse" />
        };
      case "INFO":
      default:
        return {
          bg: "bg-indigo-950/25 text-indigo-300 border-indigo-900/40",
          icon: <Info className="w-3.5 h-3.5 text-indigo-400" />
        };
    }
  };

  return (
    <div className="bg-[#161618] rounded-3xl border border-slate-800 p-6 shadow-xs flex flex-col gap-4" id="logs_panel_container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-sans font-bold tracking-tight text-white text-base flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-400" />
            Log Aktivitas & Audit Keamanan
          </h3>
          <p className="text-xs text-slate-450 text-slate-400 mt-1">Riwayat operasi server dari pembacaan AI KTP dan sinkronisasi database secure.</p>
        </div>
        
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onRefresh}
            className="text-xs font-semibold text-slate-300 border border-slate-700 hover:border-slate-600 bg-[#0F0F11] px-3 py-1.5 rounded-xl transition-all cursor-pointer hover:bg-slate-800/50"
          >
            Penyegaran (Refresh)
          </button>
          
          {logs.length > 0 && (
            <button
              onClick={() => {
                onClearLogs();
              }}
              className="text-xs font-semibold text-red-400 hover:text-red-350 px-3 py-1.5 rounded-xl hover:bg-red-950/20 transition-all flex items-center gap-1 cursor-pointer"
              id="btn_clear_logs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Kosongkan Log
            </button>
          )}
        </div>
      </div>

      {logs.length === 0 ? (
        <div className="py-12 text-center flex flex-col items-center justify-center border border-dashed border-slate-800 rounded-2xl bg-[#0F0F11]/50">
          <ShieldCheck className="w-10 h-10 text-slate-600 mb-2 animate-pulse" />
          <p className="text-xs text-slate-450 text-slate-405 text-slate-400 font-sans font-medium">Belum ada aktivitas terekam</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Seluruh aktivitas KTP Scan dan pembuatan kontrak akan dicatat di sini secara real-time.</p>
        </div>
      ) : (
        <div className="border border-slate-800 rounded-2xl overflow-hidden max-h-[350px] overflow-y-auto bg-[#0F0F11]/50">
          <div className="divide-y divide-slate-800">
            {logs.map((log) => {
              const badge = getLogTypeBadge(log.type);
              return (
                <div key={log.id} className="p-4 hover:bg-slate-800/20 transition-colors flex items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className={`p-1.5 rounded-lg border shrink-0 ${badge.bg}`}>
                      {badge.icon}
                    </div>
                    <div>
                      <p className="text-xs font-sans text-slate-200 font-medium leading-relaxed">{log.description}</p>
                      <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-500 font-mono">
                        <Clock className="w-3 h-3 text-slate-600" />
                        {new Date(log.timestamp).toLocaleString("id-ID")}
                      </div>
                    </div>
                  </div>
                  
                  <span className={`text-[9px] font-mono font-bold tracking-wide border px-2 py-0.5 rounded-md self-start sm:self-center uppercase shrink-0 ${badge.bg}`}>
                    {log.type}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
