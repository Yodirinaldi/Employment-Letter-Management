import React, { useState, useMemo } from "react";
import { Contract } from "../types";
import { 
  FileText, 
  DownloadCloud, 
  UploadCloud, 
  CheckCircle2, 
  Clock, 
  Search,
  Filter,
  AlertTriangle,
  FileCheck,
  ShieldAlert
} from "lucide-react";

interface TrackerProgressProps {
  contracts: Contract[];
  userRole: "admin" | "manager" | null;
  onRefresh: () => void;
}

export default function TrackerProgress({ contracts, userRole, onRefresh }: TrackerProgressProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // "all", "pending", "completed"
  const [contractToUpload, setContractToUpload] = useState<Contract | null>(null);

  const { aktif, akanHabis, sudahHabis } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thisYear = today.getFullYear();
    
    let a = 0;
    let ah = 0;
    let sh = 0;

    contracts.forEach(c => {
      if (c.endDate === "Permanen") {
        a++;
        return;
      }
      const ed = new Date(c.endDate);
      const diffTime = ed.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 0) {
        if (ed.getFullYear() === thisYear) sh++;
      } else if (diffDays <= 45) {
        if (ed.getFullYear() === thisYear) ah++;
        a++;
      } else {
        a++;
      }
    });

    return { aktif: a, akanHabis: ah, sudahHabis: sh };
  }, [contracts]);

  const filteredContracts = contracts.filter(c => {
    const matchesSearch = c.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.employeeNik.includes(searchQuery);
    
    // Determine progress state for admin
    const isCompleted = c.elGeneratedDate && c.elDownloadedDate && c.elUploadedDate;
    
    if (userRole === "admin") {
      if (filterStatus === "completed" && !isCompleted) return false;
      if (filterStatus === "pending" && isCompleted) return false;
    }
    
    return matchesSearch;
  });

  const executeUploadContract = async (id: string) => {
    try {
      const response = await fetch(`/api/contracts/${id}/tracker`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "upload" })
      });
      if (response.ok) {
        onRefresh();
      } else {
        console.error("Gagal memperbarui status upload kontrak.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUploadContract = (contract: Contract) => {
    if (userRole !== "admin") return;
    setContractToUpload(contract);
  };

  const getSisaMasa = (endDate: string) => {
    if (endDate === "Permanen") return { days: Infinity, text: "Permanen" };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const ed = new Date(endDate);
    const diffTime = ed.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return { days: diffDays, text: `${diffDays} Hari` };
  };

  return (
    <div className="flex flex-col gap-6">
      {userRole === "manager" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
          <div className="bg-[#161618] border border-slate-800 p-4 rounded-2xl flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-950/40 border border-emerald-900/50 rounded-xl flex items-center justify-center text-emerald-400">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-slate-400 text-xs font-semibold">Kontrak Aktif</div>
              <div className="text-2xl font-bold text-white font-mono">{aktif}</div>
            </div>
          </div>
          <div className="bg-[#161618] border border-slate-800 p-4 rounded-2xl flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-950/40 border border-amber-900/50 rounded-xl flex items-center justify-center text-amber-400">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <div className="text-slate-400 text-xs font-semibold">Akan Habis (Tahun Ini)</div>
              <div className="text-2xl font-bold text-white font-mono">{akanHabis}</div>
            </div>
          </div>
          <div className="bg-[#161618] border border-slate-800 p-4 rounded-2xl flex items-center gap-4">
            <div className="w-12 h-12 bg-red-950/40 border border-red-900/50 rounded-xl flex items-center justify-center text-red-400">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="text-slate-400 text-xs font-semibold">Sudah Habis (Tahun Ini)</div>
              <div className="text-2xl font-bold text-white font-mono">{sudahHabis}</div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans text-white flex items-center gap-2">
            <Clock className="w-6 h-6 text-indigo-400" />
            {userRole === "manager" ? "Pemantauan Masa Berlaku Kontrak" : "Pemantauan Progress Employment Letter (EL)"}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {userRole === "manager" 
              ? "Lacak tanggal mulai, sisa hari, dan status kelayakan kontrak pekerja."
              : "Lacak status pembuatan (Generate), pengunduhan untuk TTD (Download), hingga arsip final (Upload) dokumen kontrak fisik."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Cari NIK atau Nama..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#161618] border border-slate-700 py-2 pl-9 pr-3 rounded-lg text-xs text-white outline-none focus:border-indigo-500 transition-colors w-64"
            />
          </div>
          {userRole === "admin" && (
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-[#161618] border border-slate-700 py-2 px-3 rounded-lg text-xs text-white outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Proses (Pending)</option>
              <option value="completed">Selesai (Arsip)</option>
            </select>
          )}
        </div>
      </div>

      <div className="bg-[#161618] border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 border-b border-slate-800 text-[10px] uppercase font-mono tracking-wider text-slate-400">
                <th className="p-4 font-semibold">Karyawan & Posisi</th>
                {userRole === "manager" ? (
                  <>
                    <th className="p-4 font-semibold">Perusahaan</th>
                    <th className="p-4 font-semibold">Join Date</th>
                    <th className="p-4 font-semibold">Sisa Masa Kontrak</th>
                    <th className="p-4 font-semibold">Status</th>
                  </>
                ) : (
                  <>
                    <th className="p-4 font-semibold">Generate (Draf)</th>
                    <th className="p-4 font-semibold">Download (Cetak)</th>
                    <th className="p-4 font-semibold">Upload (Tandatangan)</th>
                    <th className="p-4 font-semibold">Kesimpulan Progress</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="text-xs divide-y divide-slate-800/80">
              {filteredContracts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-slate-500 font-mono">
                    <FileText className="w-8 h-8 mx-auto mb-3 opacity-20" />
                    Tidak ada data ditemukan
                  </td>
                </tr>
              ) : (
                filteredContracts.map((ctr) => {
                  const sisaInfo = getSisaMasa(ctr.endDate);

                  return (
                    <tr key={ctr.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-white font-sans">{ctr.employeeName}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">NIK: {ctr.employeeNik}</div>
                        <div className="text-[10px] text-indigo-400 font-mono mt-0.5">{ctr.position} {userRole === "admin" && `(${ctr.durationMonths === -1 ? 'PKWTT' : 'PKWT'})`}</div>
                      </td>

                      {userRole === "manager" ? (
                        <>
                          <td className="p-4 text-slate-300 font-medium">
                            {ctr.companyName || "PT. Alamtri Resources Indonesia"}
                          </td>
                          <td className="p-4 text-slate-300 font-mono">
                            {new Date(ctr.startDate).toLocaleDateString("id-ID", { day: 'numeric', month: 'short', year: 'numeric' })}
                          </td>
                          <td className="p-4 font-mono font-medium">
                            <span className={sisaInfo.days < 20 ? "text-red-400" : sisaInfo.days <= 45 ? "text-amber-400" : "text-emerald-400"}>
                              {sisaInfo.text}
                            </span>
                          </td>
                          <td className="p-4">
                            {sisaInfo.days < 20 ? (
                               <div className="px-2 py-1 bg-red-950 text-red-400 text-[10px] font-bold rounded inline-flex items-center gap-1 border border-red-900/50">
                                 <ShieldAlert className="w-3 h-3" />
                                 Perlu Diperhatikan Kritis
                               </div>
                            ) : sisaInfo.days <= 45 ? (
                               <div className="px-2 py-1 bg-amber-950 text-amber-400 text-[10px] font-bold rounded inline-flex items-center gap-1 border border-amber-900/50">
                                 <AlertTriangle className="w-3 h-3" />
                                 Perlu Review Kontrak
                               </div>
                            ) : (
                               <div className="px-2 py-1 bg-emerald-950 text-emerald-400 text-[10px] font-bold rounded inline-flex items-center gap-1 border border-emerald-900/50">
                                 <CheckCircle2 className="w-3 h-3" />
                                 Aman
                               </div>
                            )}
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="p-4">
                            {ctr.elGeneratedDate ? (
                              <div className="flex items-start gap-1.5 text-emerald-400">
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                <div>
                                  <span className="block font-bold">Generated</span>
                                  <span className="text-[9px] text-slate-500 font-mono">{new Date(ctr.elGeneratedDate).toLocaleString("id-ID")}</span>
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-500 font-mono text-[10px]">— Belum Dibuat</span>
                            )}
                          </td>

                          <td className="p-4">
                            {ctr.elDownloadedDate ? (
                              <div className="flex items-start gap-1.5 text-emerald-400">
                                <DownloadCloud className="w-4 h-4 shrink-0" />
                                <div>
                                  <span className="block font-bold">Downloaded</span>
                                  <span className="text-[9px] text-slate-500 font-mono">{new Date(ctr.elDownloadedDate).toLocaleString("id-ID")}</span>
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-500 font-mono text-[10px]">— Belum Diunduh</span>
                            )}
                          </td>

                          <td className="p-4">
                            {ctr.elUploadedDate ? (
                              <div className="flex items-start gap-1.5 text-blue-400">
                                <UploadCloud className="w-4 h-4 shrink-0" />
                                <div>
                                  <span className="block font-bold">Uploaded & Archived</span>
                                  <span className="text-[9px] text-slate-500 font-mono">{new Date(ctr.elUploadedDate).toLocaleString("id-ID")}</span>
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-col gap-2">
                                 <span className="text-orange-400/80 font-mono text-[10px]">— Menunggu File Fisik</span>
                                 {userRole === "admin" && ctr.elGeneratedDate && ctr.elDownloadedDate && (
                                   <button 
                                    onClick={() => handleUploadContract(ctr)}
                                    className="bg-slate-800 hover:bg-indigo-600 text-[10px] font-bold text-white px-2 py-1 rounded transition-colors w-max"
                                   >
                                     Konfirmasi Unggah
                                   </button>
                                 )}
                              </div>
                            )}
                          </td>

                          <td className="p-4">
                            {(ctr.elGeneratedDate && ctr.elDownloadedDate && ctr.elUploadedDate) ? (
                               <div className="px-2 py-1 bg-emerald-950 text-emerald-400 text-[10px] font-bold rounded min-w-[max-content] inline-flex items-center gap-1 border border-emerald-900/50">
                                 <CheckCircle2 className="w-3 h-3" />
                                 KONTRAK TUNTAS
                               </div>
                            ) : (
                               <div className="px-2 py-1 bg-amber-950 text-amber-400 text-[10px] font-bold rounded min-w-[max-content] inline-flex items-center gap-1 border border-amber-900/50">
                                 <Clock className="w-3 h-3" />
                                 DALAM PROSES
                               </div>
                            )}
                          </td>
                        </>
                      )}
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Custom Confirmation Modal for Upload */}
      {contractToUpload && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1C1C1F] border border-slate-800 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
            <div className="p-6">
              <div className="flex items-center gap-3 text-indigo-400 mb-4">
                <UploadCloud className="w-6 h-6" />
                <h3 className="font-bold font-sans text-lg text-white">Konfirmasi Arsip Fisik</h3>
              </div>
              <p className="text-sm text-slate-300 mb-6 leading-relaxed">
                Tandai bahwa dokumen fisik EL (Employment Letter) untuk <strong className="text-white">{contractToUpload.employeeName}</strong> telah diunggah dan terarsip?
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setContractToUpload(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={() => {
                    executeUploadContract(contractToUpload.id);
                    setContractToUpload(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-500 text-white hover:bg-indigo-600 transition-all shadow-sm"
                >
                  Ya, Tandai Selesai
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
