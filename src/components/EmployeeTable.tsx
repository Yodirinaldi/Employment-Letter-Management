/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Search, Trash2, IdCard, UserPlus, FileText, Calendar } from "lucide-react";
import { Employee } from "../types";

interface EmployeeTableProps {
  employees: Employee[];
  onDeleteEmployee: (nik: string) => void;
  onOpenAddModal: () => void;
  onEditEmployee?: (employee: Employee) => void;
  onAddContractForEmployee: (employee: Employee) => void;
}

export default function EmployeeTable({
  employees,
  onDeleteEmployee,
  onOpenAddModal,
  onEditEmployee,
  onAddContractForEmployee
}: EmployeeTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.nik.includes(searchTerm) ||
    (emp.address && emp.address.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="bg-[#161618] rounded-3xl border border-slate-800 shadow-lg overflow-hidden" id="employee_table_container">
      {/* Search Header and Action */}
      <div className="p-6 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="font-sans font-bold tracking-tight text-white text-lg">Basis Data Karyawan</h3>
          <p className="text-xs text-slate-400 mt-1">Daftar lengkap karyawan beserta nomor NIK terdaftar.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari NIK, Nama, Alamat..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 rounded-xl py-2 pl-9 pr-4 text-xs font-sans text-white placeholder-slate-500 outline-none transition-all"
              id="search_employee_input"
            />
          </div>
          
          <button
            onClick={onOpenAddModal}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 px-4 rounded-xl flex items-center gap-2 shadow-md transition-colors cursor-pointer shrink-0"
            id="btn_add_employee_manual"
          >
            <UserPlus className="w-4 h-4" />
            Tambah Karyawan
          </button>
        </div>
      </div>

      {/* Table Section */}
      {filteredEmployees.length === 0 ? (
        <div className="p-12 text-center flex flex-col items-center justify-center bg-[#161618]">
          <div className="w-12 h-12 bg-slate-800 text-slate-400 rounded-full flex items-center justify-center mb-3">
            <IdCard className="w-6 h-6 border-slate-700" />
          </div>
          <p className="text-sm font-sans font-medium text-slate-300">Tidak ada data karyawan ditemukan</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchTerm ? "Cobalah menggunakan kata kunci pencarian lainnya." : "Silakan daftarkan karyawan baru terlebih dahulu menggunakan formulir otomatis atau manual."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/50 border-b border-slate-800">
                <th className="px-6 py-4 text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Karyawan</th>
                <th className="px-6 py-4 text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Nomor NIK KTP</th>
                <th className="px-6 py-4 text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Tempat, Tgl Lahir</th>
                <th className="px-6 py-4 text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Jenis Kelamin</th>
                <th className="px-6 py-4 text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Alamat Sesuai KTP</th>
                <th className="px-6 py-4 text-right text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredEmployees.map((emp) => (
                <tr key={emp.nik} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-slate-800 text-slate-200 rounded-full flex items-center justify-center font-extrabold text-xs uppercase shadow-sm border border-slate-700">
                        {emp.name.split(" ").slice(0, 2).map((part) => part[0]).join("")}
                      </div>
                      <div>
                        <div className="text-xs font-bold font-sans text-white">{emp.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">Daftar: {new Date(emp.createdAt).toLocaleDateString("id-ID")}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-mono text-xs font-semibold text-slate-300 tracking-wider bg-[#0F0F11] px-2.5 py-1 rounded-md border border-slate-800">
                      {emp.nik}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs font-sans text-slate-300">
                    {emp.placeOfBirth || "-"}, {emp.dateOfBirth ? new Date(emp.dateOfBirth).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "-"}
                  </td>
                  <td className="px-6 py-4 text-xs font-sans text-slate-300">
                    {emp.gender || "-"}
                  </td>
                  <td className="px-6 py-4 text-xs font-sans text-slate-400 max-w-xs truncate">
                    {emp.address ? (
                      <div>
                        {emp.address} {emp.rt || emp.rw ? `RT/RW ${emp.rt || "-"}/${emp.rw || "-"}` : ""} {emp.village ? `Kel. ${emp.village}` : ""} {emp.district ? `Kec. ${emp.district}` : ""}
                      </div>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onAddContractForEmployee(emp)}
                        className="text-indigo-400 hover:text-white font-medium text-xs bg-indigo-505/10 bg-indigo-500/10 hover:bg-indigo-600 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-colors cursor-pointer border border-indigo-500/20"
                        title="Buat Kontrak Kerja Baru"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Draft Employee Contract
                      </button>
                      {onEditEmployee && (
                         <button
                           onClick={() => onEditEmployee(emp)}
                           className="text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 p-2 rounded-lg transition-colors cursor-pointer"
                           title="Edit Data Karyawan"
                         >
                           <IdCard className="w-4 h-4" />
                         </button>
                      )}
                      <button
                        onClick={() => {
                          setEmployeeToDelete(emp);
                        }}
                        className="text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 p-2 rounded-lg transition-colors cursor-pointer"
                        title="Hapus Karyawan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {employeeToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1C1C1F] border border-slate-800 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
            <div className="p-6">
              <div className="flex items-center gap-3 text-rose-400 mb-4">
                <Trash2 className="w-6 h-6" />
                <h3 className="font-bold font-sans text-lg text-white">Hapus Karyawan</h3>
              </div>
              <p className="text-sm text-slate-300 mb-2">
                Apakah Anda yakin ingin menghapus data karyawan <strong className="text-white">{employeeToDelete.name}</strong>?
              </p>
              <p className="text-xs text-rose-400/80 p-3 bg-rose-500/10 rounded-xl mb-6 border border-rose-500/20 leading-relaxed font-mono">
                PERINGATAN: Menghapus data karyawan akan menghapus seluruh kontrak kerja (PKWT) miliknya di sistem secara permanen!
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setEmployeeToDelete(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={() => {
                    onDeleteEmployee(employeeToDelete.nik);
                    setEmployeeToDelete(null);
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
