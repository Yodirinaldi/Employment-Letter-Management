import React from "react";
import { Users, User, MapPin } from "lucide-react";
import { Employee } from "../../types";

export interface EmployeeDataOverride {
  nik: string;
  name: string;
  placeOfBirth: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  rt: string;
  rw: string;
  village: string;
  district: string;
  city: string;
  province: string;
}

export default function Step2Employee({
  employees,
  selectedEmpNik,
  onSelectEmployee,
  employeeData,
  onChangeEmployeeData
}: {
  employees: Employee[];
  selectedEmpNik: string;
  onSelectEmployee: (nik: string) => void;
  employeeData: EmployeeDataOverride;
  onChangeEmployeeData: (field: keyof EmployeeDataOverride, value: string) => void;
}) {

  return (
    <div className="bg-[#121214] border border-slate-800 rounded-3xl p-6 space-y-6 shadow-xl">
      <div className="border-b border-slate-800 pb-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-400" />
          Langkah 2: Pilih & Verifikasi Karyawan
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Pilih dari daftar karyawan atau ubah data jika hasil OCR KTP terdapat kesalahan.
        </p>
      </div>

      <div className="space-y-3">
        <label className="text-[10px] uppercase font-mono text-indigo-300 font-bold">Pilih Karyawan Terdaftar</label>
        <select
          value={selectedEmpNik}
          onChange={(e) => onSelectEmployee(e.target.value)}
          className="w-full bg-[#0F0F11] border border-slate-700 rounded-xl py-3 px-4 text-sm text-slate-200 outline-none transition-all cursor-pointer font-sans focus:border-indigo-500"
        >
          <option value="">-- PILIH KARYAWAN --</option>
          {employees.map((emp) => (
            <option key={emp.nik} value={emp.nik}>
              {emp.name} (NIK: {emp.nik}) - {emp.city}
            </option>
          ))}
        </select>
      </div>

      {selectedEmpNik && (
        <div className="pt-4 border-t border-slate-800 space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h4 className="text-[11px] font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-emerald-400" />
              Revisi Data Karyawan (Jika OCR Tidak Akurat)
            </h4>
            <span className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full uppercase font-bold tracking-widest">Dapat Diedit</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-slate-400 font-bold">Nama Karyawan</label>
              <input
                type="text"
                value={employeeData.name}
                onChange={(e) => onChangeEmployeeData("name", e.target.value)}
                className="w-full bg-[#0F0F11] border border-slate-800 rounded-xl py-2.5 px-3 focus:border-indigo-500 outline-none text-white transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-slate-400 font-bold">Nomor NIK KTP</label>
              <input
                type="text"
                maxLength={16}
                value={employeeData.nik}
                onChange={(e) => onChangeEmployeeData("nik", e.target.value)}
                className="w-full bg-[#0F0F11] border border-slate-800 rounded-xl py-2.5 px-3 focus:border-indigo-500 outline-none font-mono tracking-widest text-white transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-slate-400 font-bold">Tempat Lahir</label>
              <input
                type="text"
                value={employeeData.placeOfBirth}
                onChange={(e) => onChangeEmployeeData("placeOfBirth", e.target.value)}
                className="w-full bg-[#0F0F11] border border-slate-800 rounded-xl py-2.5 px-3 focus:border-indigo-500 outline-none text-white transition-all"
                placeholder="Ex: JAKARTA"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-slate-400 font-bold">Tanggal Lahir</label>
              <input
                type="date"
                value={employeeData.dateOfBirth}
                onChange={(e) => onChangeEmployeeData("dateOfBirth", e.target.value)}
                className="w-full bg-[#0F0F11] border border-slate-800 rounded-xl py-2.5 px-3 focus:border-indigo-500 outline-none text-white transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-slate-400 font-bold">Jenis Kelamin</label>
              <select
                value={employeeData.gender}
                onChange={(e) => onChangeEmployeeData("gender", e.target.value)}
                className="w-full bg-[#0F0F11] border border-slate-800 rounded-xl py-2.5 px-3 focus:border-indigo-500 outline-none text-white transition-all cursor-pointer"
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-slate-400 font-bold">Alamat Jalan</label>
              <textarea
                rows={2}
                value={employeeData.address}
                onChange={(e) => onChangeEmployeeData("address", e.target.value)}
                className="w-full bg-[#0F0F11] border border-slate-800 rounded-xl py-2.5 px-3 focus:border-indigo-500 outline-none text-white transition-all resize-none leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 space-y-0">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-mono text-slate-400 font-bold">RT</label>
                <input
                  type="text"
                  value={employeeData.rt}
                  onChange={(e) => onChangeEmployeeData("rt", e.target.value)}
                  className="w-full bg-[#0F0F11] border border-slate-800 rounded-xl py-2.5 px-3 focus:border-indigo-500 outline-none text-white transition-all font-mono"
                  placeholder="Ex: 001"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-mono text-slate-400 font-bold">RW</label>
                <input
                  type="text"
                  value={employeeData.rw}
                  onChange={(e) => onChangeEmployeeData("rw", e.target.value)}
                  className="w-full bg-[#0F0F11] border border-slate-800 rounded-xl py-2.5 px-3 focus:border-indigo-500 outline-none text-white transition-all font-mono"
                  placeholder="Ex: 002"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-slate-400 font-bold">Kel/Desa</label>
              <input
                type="text"
                value={employeeData.village}
                onChange={(e) => onChangeEmployeeData("village", e.target.value)}
                className="w-full bg-[#0F0F11] border border-slate-800 rounded-xl py-2.5 px-3 focus:border-indigo-500 outline-none text-white transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-slate-400 font-bold">Kecamatan</label>
              <input
                type="text"
                value={employeeData.district}
                onChange={(e) => onChangeEmployeeData("district", e.target.value)}
                className="w-full bg-[#0F0F11] border border-slate-800 rounded-xl py-2.5 px-3 focus:border-indigo-500 outline-none text-white transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-slate-400 font-bold">Kabupaten/Kota</label>
              <input
                type="text"
                value={employeeData.city}
                onChange={(e) => onChangeEmployeeData("city", e.target.value)}
                className="w-full bg-[#0F0F11] border border-slate-800 rounded-xl py-2.5 px-3 focus:border-indigo-500 outline-none text-white transition-all"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-[10px] uppercase font-mono text-slate-400 font-bold">Provinsi</label>
              <input
                type="text"
                value={employeeData.province}
                onChange={(e) => onChangeEmployeeData("province", e.target.value)}
                className="w-full bg-[#0F0F11] border border-slate-800 rounded-xl py-2.5 px-3 focus:border-indigo-500 outline-none text-white transition-all"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
