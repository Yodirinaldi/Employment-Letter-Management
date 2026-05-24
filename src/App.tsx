/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Users, 
  Briefcase, 
  Calendar, 
  AlertTriangle, 
  Bell, 
  Sparkles, 
  Database,
  RefreshCw,
  Clock,
  IdCard,
  FileText,
  CheckCircle2,
  ListFilter,
  LogOut,
  Download
} from "lucide-react";
import { Employee, Contract, ActivityLog, DashboardStats as StatsType } from "./types";
import DashboardStats from "./components/DashboardStats";
import EmployeeTable from "./components/EmployeeTable";
import ContractTable from "./components/ContractTable";
import LogsPanel from "./components/LogsPanel";
import AddEmployeeModal from "./components/AddEmployeeModal";
import AddContractModal from "./components/AddContractModal";
import EditContractModal from "./components/EditContractModal";
import LoginScreen from "./components/LoginScreen";
import ContractGenerator from "./components/ContractGenerator";
import TrackerProgress from "./components/TrackerProgress";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem("alamtri_auth_token") === "true";
  });
  const [userRole, setUserRole] = useState<"admin" | "manager" | null>(() => {
    return localStorage.getItem("alamtri_user_role") as "admin" | "manager" | null;
  });
  
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [clientStats, setClientStats] = useState<StatsType>({
    totalEmployees: 0,
    totalActiveContracts: 0,
    criticalContracts: 0,
    expiredContracts: 0
  });

  const [loading, setLoading] = useState(true);
  const [errorHeader, setErrorHeader] = useState<string | null>(null);

  // Status filtering from dashboard cards to contract list
  const [contractStatusFilter, setContractStatusFilter] = useState<string>("");

  // Modals state
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [selectedEmployeeForEdit, setSelectedEmployeeForEdit] = useState<Employee | null>(null);
  
  // Selection states for contracts
  const [selectedEmployeeForContract, setSelectedEmployeeForContract] = useState<Employee | null>(null);
  const [selectedContractForRenewal, setSelectedContractForRenewal] = useState<Contract | null>(null);
  const [isEditContractModalOpen, setIsEditContractModalOpen] = useState(false);
  const [selectedContractForEdit, setSelectedContractForEdit] = useState<Contract | null>(null);
  const [draftingEmployeeNik, setDraftingEmployeeNik] = useState<string>("");

  // Sync state from server
  const fetchAllData = async () => {
    setLoading(true);
    setErrorHeader(null);
    try {
      const [empRes, ctrRes, logsRes, statsRes] = await Promise.all([
        fetch("/api/employees"),
        fetch("/api/contracts"),
        fetch("/api/logs"),
        fetch("/api/stats")
      ]);

      if (!empRes.ok || !ctrRes.ok || !logsRes.ok || !statsRes.ok) {
        throw new Error("Gagal mengambil sinkronisasi data terbaru dari server.");
      }

      const emps = await empRes.json();
      const ctrs = await ctrRes.json();
      const lgs = await logsRes.json();
      const stats = await statsRes.json();

      setEmployees(emps);
      setContracts(ctrs);
      setLogs(lgs);
      setClientStats(stats);
    } catch (err: any) {
      console.error(err);
      setErrorHeader("Database offline. Silakan coba klik refresh atau jalankan ulang server dev.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Create or Update Employee
  const handleSaveEmployee = async (employeeData: Omit<Employee, "createdAt">): Promise<boolean> => {
    try {
      const isEdit = !!selectedEmployeeForEdit;
      const url = isEdit ? `/api/employees/${employeeData.nik}` : "/api/employees";
      const method = isEdit ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(employeeData)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `Gagal ${isEdit ? 'memperbarui' : 'menyimpan pendaftaran'} data karyawan.`);
      }
      
      await fetchAllData();
      return true;
    } catch (err: any) {
      alert(err.message);
      return false;
    }
  };

  // Delete an Employee and cascade contract deletion
  const handleDeleteEmployee = async (nik: string) => {
    try {
      const response = await fetch(`/api/employees/${nik}`, {
        method: "DELETE"
      });
      if (!response.ok) {
        throw new Error("Gagal menghapus data karyawan dari database.");
      }
      await fetchAllData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Edit Contract
  const handleEditContract = async (
    id: string,
    updatedContractData: Omit<Contract, "id" | "employeeName" | "endDate" | "status" | "createdAt">
  ): Promise<any> => {
    try {
      const response = await fetch(`/api/contracts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedContractData)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Gagal mengedit keterangan kontrak kerja.");
      }
      
      await fetchAllData();
      return true;
    } catch (err: any) {
      alert(err.message);
      return false;
    }
  };

  // Create or renew a Contract
  const handleSaveContract = async (
    newContractData: Omit<Contract, "id" | "employeeName" | "endDate" | "status" | "createdAt">
  ): Promise<any> => {
    try {
      const response = await fetch("/api/contracts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newContractData)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Gagal menyimpan pengikatan kontrak kerja baru.");
      }
      
      await fetchAllData();
      return data;
    } catch (err: any) {
      alert(err.message);
      return false;
    }
  };

  // Delete a Contract record
  const handleDeleteContract = async (id: string) => {
    try {
      const response = await fetch(`/api/contracts/${id}`, {
        method: "DELETE"
      });
      if (!response.ok) {
        throw new Error("Gagal menghapus data kontrak.");
      }
      await fetchAllData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Direct Contract Renewal trigger
  const handleTriggerRenewal = (contract: Contract) => {
    const matchingEmployee = employees.find(e => e.nik === contract.employeeNik);
    if (!matchingEmployee) {
      alert("Error: Data karyawan kontrak tidak ditemukan.");
      return;
    }
    
    setSelectedEmployeeForContract(matchingEmployee);
    setSelectedContractForRenewal(contract);
    setIsContractModalOpen(true);
  };

  // Direct new Contract trigger for specific employee
  const handleTriggerAddContract = (emp: Employee) => {
    setDraftingEmployeeNik(emp.nik);
    setActiveTab("generator");
  };

  // Clear system audit logs
  const handleClearAllLogs = async () => {
    const pwd = window.prompt("Masukkan password administrator untuk mengosongkan log:");
    if (pwd !== "admin") {
      alert("Password salah. Aksi dibatalkan.");
      return;
    }
    try {
      await fetch("/api/logs/clear", { method: "POST" });
      await fetchAllData();
    } catch (err: any) {
      alert("Gagal mengosongkan log database.");
    }
  };

  const criticalContractsList = contracts.filter(c => c.status === "Kritis");

  if (!isAuthenticated || !userRole) {
    return <LoginScreen onLoginSuccess={(role) => {
      setIsAuthenticated(true);
      setUserRole(role);
      localStorage.setItem("alamtri_user_role", role);
      if (role === "manager") {
        setActiveTab("tracker_progress");
      } else {
        setActiveTab("dashboard");
      }
    }} />;
  }

  return (
    <div className="bg-[#0F0F11] min-h-screen text-slate-100 selection:bg-indigo-500/30 flex flex-col font-sans" id="app_root_layout">
      
      {/* 1. Header Navigation Panel */}
      <header className="bg-[#161618] border-b border-slate-800 sticky top-0 z-40 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <img 
              src="https://assets.stockbit.com/logos/companies/ADRO.png" 
              alt="AlamTri Logo" 
              className="w-10 h-10 object-contain rounded-full shadow-lg shadow-[0_4px_12px_rgba(37,150,190,0.25)] select-none" 
              referrerPolicy="no-referrer"
              id="alamtri_logo_img"
            />
            <div>
              <div className="font-kirkly font-extrabold text-white tracking-tight text-lg flex items-center gap-1.5">
                Employee Letter Management
                <span className="bg-indigo-950/40 border border-indigo-950 text-[10px] text-indigo-300 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                  AlamTri Minerals
                </span>
              </div>
              <p className="text-[11px] font-sans text-slate-400 mt-0.5">Integrated Employee Contract Management.</p>
            </div>
          </div>

          {/* Quick Stats Toolbar & Refresh */}
          <div className="flex items-center gap-3.5 self-end sm:self-center">
            {userRole === "admin" && (
              <a
                href="/api/backup/secure-data"
                download
                className="p-2 text-emerald-400 hover:bg-emerald-950/30 rounded-xl border border-emerald-900/50 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                title="Download Backup Secure Data"
                id="btn_download_secure_data"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">BACKUP DB</span>
              </a>
            )}
            
            <button
              onClick={fetchAllData}
              className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-slate-800/40 rounded-xl border border-slate-700 transition-all cursor-pointer flex items-center gap-1 text-xs font-semibold"
              title="Perbarui Sinkronisasi Data"
              id="btn_navbar_refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-indigo-455 text-indigo-400" : ""}`} />
              SINKRONISASI
            </button>
            
            {userRole === "admin" && (
              <button
                onClick={() => {
                  setSelectedEmployeeForContract(null);
                  setContractStatusFilter("");
                  setIsEmployeeModalOpen(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 px-4 rounded-xl shadow-md cursor-pointer shadow-[0_0_15px_rgba(37,150,190,0.25)] flex items-center gap-2 transition-all"
                id="btn_add_employee_navbar"
              >
                <Sparkles className="w-4 h-4 animate-pulse" />
                Scan Foto KTP Baru
              </button>
            )}

            <button
              onClick={() => {
                localStorage.removeItem("alamtri_auth_token");
                localStorage.removeItem("alamtri_user_role");
                setIsAuthenticated(false);
                setUserRole(null);
              }}
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-950/20 rounded-xl border border-slate-700 hover:border-red-900/40 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
              title="Keluar dari Sistem Aman"
              id="btn_navbar_logout"
            >
              <LogOut className="w-4.5 h-4.5" />
              KELUAR
            </button>
          </div>
        </div>

        {/* Dynamic sub navigation buttons */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800">
          <div className="flex overflow-x-auto py-1 scrollbar-none gap-6 text-xs text-slate-400" id="tabs_navigation">
            {userRole === "manager" ? (
              <button
                onClick={() => { setActiveTab("tracker_progress"); }}
                className={`font-semibold py-3 border-b-2 text-xs transition-colors cursor-pointer shrink-0 ${activeTab === "tracker_progress" ? "border-indigo-500 text-indigo-400 scale-[1.01]" : "border-transparent hover:text-white"}`}
              >
                Progress PKWT/PKWTT
              </button>
            ) : (
              <>
                <button
                  onClick={() => { setActiveTab("dashboard"); }}
                  className={`font-semibold py-3 border-b-2 text-xs transition-colors cursor-pointer shrink-0 ${activeTab === "dashboard" ? "border-indigo-500 text-indigo-400 scale-[1.01]" : "border-transparent hover:text-white"}`}
                  id="tab_trigger_dashboard"
                >
                  Beranda Ringkasan
                </button>
                <button
                  onClick={() => { setActiveTab("karyawan"); }}
                  className={`font-semibold py-3 border-b-2 text-xs transition-colors cursor-pointer shrink-0 ${activeTab === "karyawan" ? "border-indigo-500 text-indigo-400 scale-[1.01]" : "border-transparent hover:text-white"}`}
                  id="tab_trigger_karyawan"
                >
                  Daftar Karyawan ({employees.length})
                </button>
                <button
                  onClick={() => { 
                    setActiveTab("kontrak"); 
                    setContractStatusFilter(""); // Reset filter
                  }}
                  className={`font-semibold py-3 border-b-2 text-xs transition-colors cursor-pointer shrink-0 ${activeTab === "kontrak" ? "border-indigo-500 text-indigo-400 scale-[1.01]" : "border-transparent hover:text-white"}`}
                  id="tab_trigger_kontrak"
                >
                  Pemantau Kontrak PKWT ({contracts.length})
                </button>
                <button
                  onClick={() => { setActiveTab("generator"); }}
                  className={`font-semibold py-3 border-b-2 text-xs transition-colors cursor-pointer shrink-0 ${activeTab === "generator" ? "border-indigo-500 text-indigo-400 scale-[1.01]" : "border-transparent hover:text-white"}`}
                  id="tab_trigger_generator"
                >
                  ✍️ Contract Drafting (BETA)
                </button>
                <button
                  onClick={() => { setActiveTab("logs"); }}
                  className={`font-semibold py-3 border-b-2 text-xs transition-colors cursor-pointer shrink-0 ${activeTab === "logs" ? "border-indigo-500 text-indigo-400 scale-[1.01]" : "border-transparent hover:text-white"}`}
                  id="tab_trigger_logs"
                >
                  Log Audit Server
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Online/Offline Server Warnings */}
      {errorHeader && (
        <div className="bg-red-950/30 text-red-200 px-4 py-3 text-xs border-b border-red-900/50 sticky top-[73px] z-30 backdrop-blur-md" id="alert_connection_error">
          <div className="max-w-7xl mx-auto flex items-center gap-2.5">
            <AlertTriangle className="w-4.5 h-4.5 text-red-400 animate-bounce" />
            <p className="font-semibold">{errorHeader}</p>
          </div>
        </div>
      )}

      {/* 2. Main Body Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        
        {loading && employees.length === 0 && contracts.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-slate-400 text-xs font-mono tracking-wider animate-pulse">Menghubungkan Server Aman & Database PKWT...</p>
          </div>
        ) : (
          <>
            {/* Tab view routing based on state */}
            {activeTab === "dashboard" && (
              <div className="flex flex-col gap-8 animate-fade-in" id="dashboard_tab_view">
                
                {/* Visual Stats Row */}
                <DashboardStats 
                  totalEmployees={clientStats.totalEmployees}
                  totalActiveContracts={clientStats.totalActiveContracts}
                  criticalContracts={clientStats.criticalContracts}
                  expiredContracts={clientStats.expiredContracts}
                  onSelectTab={(tab) => setActiveTab(tab)}
                  onSetStatusFilter={(filter) => setContractStatusFilter(filter)}
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Column (8 cols): Critical contracts warning board */}
                  <div className="lg:col-span-7 flex flex-col gap-6">
                    <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs flex flex-col gap-4">
                      <div>
                        <h3 className="font-sans font-bold tracking-tight text-gray-950 text-base flex items-center gap-2">
                          <Bell className="w-5 h-5 text-amber-500 shrink-0" />
                          Pengingat Masa Kritis Kontrak
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">Daftar kontrak kerja karyawan PKWT yang aktif dan akan berakhir dalam waktu kurang dari 45 hari.</p>
                      </div>

                      {criticalContractsList.length === 0 ? (
                        <div className="py-12 border border-dashed border-gray-150 rounded-2xl bg-emerald-50/10 flex flex-col items-center justify-center text-center">
                          <CheckCircle2 className="w-10 h-10 text-emerald-500 mb-2" />
                          <h4 className="text-xs font-bold text-emerald-800">Semua Kontrak Berjalan Aman</h4>
                          <p className="text-[10px] text-gray-500 mt-1 max-w-xs leading-relaxed">
                            Tidak ada karyawan dengan masa kedaluwarsa kontrak kritis kurang dari 45 hari pada saat ini.
                          </p>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3">
                          {criticalContractsList.map((ctr) => {
                            const today = new Date();
                            const isPermanent = ctr.endDate === "Permanen" || !ctr.endDate;
                            const end = isPermanent ? new Date() : new Date(ctr.endDate);
                            const diff = isPermanent ? 9999 : Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                            
                            return (
                              <div key={ctr.id} className="bg-amber-50/50 border border-amber-100/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:border-amber-200 transition-all">
                                <div className="flex items-start gap-3">
                                  <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 font-bold text-xs flex items-center justify-center shrink-0 uppercase">
                                    {ctr.employeeName[0]}
                                  </div>
                                  <div>
                                    <h4 className="text-xs font-bold text-gray-950">{ctr.employeeName}</h4>
                                    <p className="text-[10px] text-gray-500 font-mono mt-0.5">NIK: {ctr.employeeNik} • Jabatan: **{ctr.position}**</p>
                                    <p className="text-[10px] text-amber-700/90 font-semibold font-sans mt-0.5">
                                      {isPermanent ? (
                                        "Kontrak Berkelanjutan (PKWTT)"
                                      ) : (
                                        <>Sakit kontrak berakhir pada: **{new Date(ctr.endDate).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}**</>
                                      )}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2.5 justify-end">
                                  <span className="text-[10px] font-mono font-extrabold text-orange-600 bg-orange-100/50 border border-orange-200 px-2 py-1 rounded-md">
                                    {diff} HARI LAGI
                                  </span>
                                  <button
                                    onClick={() => handleTriggerRenewal(ctr)}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[10px] px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-xs whitespace-nowrap"
                                  >
                                    Perbarui
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column (5 cols): Assistant recommendations & log previews */}
                  <div className="lg:col-span-5 flex flex-col gap-6">
                    <div className="bg-[#161618] rounded-3xl border border-slate-800 p-6 shadow-xs flex flex-col gap-4">
                      <h4 className="font-sans font-bold text-white text-sm flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
                        Panduan Asisten PKWT
                      </h4>
                      <div className="text-xs leading-5 text-slate-300 flex flex-col gap-3">
                        <div className="flex gap-2.5 text-slate-400">
                          <span className="font-mono font-bold text-indigo-400">01.</span>
                          <p>
                            Gunakan tombol **Scan Foto KTP Baru** di pojok kanan atas untuk memindai NIK KTP secara cerdas tanpa mengetik manual.
                          </p>
                        </div>
                        <div className="flex gap-2.5 text-slate-400">
                          <span className="font-mono font-bold text-indigo-400">02.</span>
                          <p>
                            Sistem melacak duplikasi data berdasarkan **16 digit Nomor Induk Kependudukan (NIK)**. Jika sudah terdaftar, ia akan otomatis memblokir entri redundansi.
                          </p>
                        </div>
                        <div className="flex gap-2.5 text-slate-400">
                          <span className="font-mono font-bold text-indigo-400">03.</span>
                          <p>
                            Gaji pokok default diatur sesuai dengan acuan upah regional. Anda bebas merubah rincian jabatan, nominal slip, dan ketentuan durasi (Preset 6 / 12 / 24 bulan).
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Log widget preview */}
                    <LogsPanel 
                      logs={logs.slice(0, 4)} // Showing preview of last 4 logs
                      onClearLogs={handleClearAllLogs}
                      onRefresh={fetchAllData}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "karyawan" && (
              <div className="animate-fade-in" id="karyawan_tab_view">
                <EmployeeTable 
                  employees={employees}
                  onDeleteEmployee={handleDeleteEmployee}
                  onOpenAddModal={() => {
                    setSelectedEmployeeForEdit(null);
                    setIsEmployeeModalOpen(true);
                  }}
                  onEditEmployee={(emp) => {
                    setSelectedEmployeeForEdit(emp);
                    setIsEmployeeModalOpen(true);
                  }}
                  onAddContractForEmployee={handleTriggerAddContract}
                />
              </div>
            )}

            {activeTab === "kontrak" && (
              <div className="animate-fade-in" id="kontrak_tab_view">
                <ContractTable 
                  contracts={contracts}
                  onDeleteContract={handleDeleteContract}
                  onRenewContract={handleTriggerRenewal}
                  onEditContract={(contract) => {
                    setSelectedContractForEdit(contract);
                    setIsEditContractModalOpen(true);
                  }}
                  statusFilterFromParent={contractStatusFilter}
                  onClearParentFilter={() => setContractStatusFilter("")}
                />
              </div>
            )}

            {activeTab === "generator" && (
              <div className="animate-fade-in" id="generator_tab_view">
                <ContractGenerator 
                  employees={employees}
                  onSaveContract={handleSaveContract}
                  initialEmployeeNik={draftingEmployeeNik}
                />
              </div>
            )}

            {activeTab === "logs" && (
              <div className="animate-fade-in" id="logs_tab_view">
                <LogsPanel 
                  logs={logs}
                  onClearLogs={handleClearAllLogs}
                  onRefresh={fetchAllData}
                />
              </div>
            )}

            {activeTab === "tracker_progress" && (
              <div className="animate-fade-in" id="tracker_progress_tab_view">
                <TrackerProgress 
                  contracts={contracts} 
                  userRole={userRole}
                  onRefresh={fetchAllData}
                />
              </div>
            )}
          </>
        )}
      </main>

      {/* 4. Footer System Information */}
      <footer className="bg-[#161618] border-t border-slate-800 py-6 mt-auto text-center shrink-0" id="footer_tracker_system">
        <div className="max-w-7xl mx-auto px-4 text-[11px] text-slate-500 font-mono">
          © 2026 Made with love by HR Department KAI-KPI-KPS • Khusus penggunaan internal HR Department.
        </div>
      </footer>

      {/* REGISTRATION MODAL WITH INTEGRATED AI OCR */}
      <AddEmployeeModal
        isOpen={isEmployeeModalOpen}
        onClose={() => {
          setIsEmployeeModalOpen(false);
          setSelectedEmployeeForEdit(null);
        }}
        onSave={handleSaveEmployee}
        employeeToEdit={selectedEmployeeForEdit}
      />

      {/* CONTRACT REGISTRATION & DYNAMIC RENEWAL POPUP */}
      <AddContractModal
        isOpen={isContractModalOpen}
        employee={selectedEmployeeForContract}
        renewContractData={selectedContractForRenewal}
        onClose={() => {
          setIsContractModalOpen(false);
          setSelectedEmployeeForContract(null);
          setSelectedContractForRenewal(null);
        }}
        onSave={handleSaveContract}
      />

      {/* EDIT CONTRACT MODAL */}
      <EditContractModal
        isOpen={isEditContractModalOpen}
        contract={selectedContractForEdit}
        onClose={() => {
          setIsEditContractModalOpen(false);
          setSelectedContractForEdit(null);
        }}
        onSave={handleEditContract}
      />
    </div>
  );
}
