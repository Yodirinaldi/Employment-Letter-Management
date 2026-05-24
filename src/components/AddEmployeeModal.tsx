/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { X, UserPlus, Sparkles, Check, AlertTriangle, ShieldCheck } from "lucide-react";
import { Employee } from "../types";
import KTPScanner from "./KTPScanner";

interface AddEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (employeeData: Omit<Employee, "createdAt">) => Promise<boolean>;
  employeeToEdit?: Employee | null;
}

export default function AddEmployeeModal({ isOpen, onClose, onSave, employeeToEdit }: AddEmployeeModalProps) {
  const [formData, setFormData] = useState<Omit<Employee, "createdAt">>({
    nik: "",
    name: "",
    placeOfBirth: "",
    dateOfBirth: "",
    gender: "Laki-laki",
    address: "",
    rt: "",
    rw: "",
    village: "",
    district: "",
    city: "",
    province: "",
    religion: "",
    maritalStatus: "",
    occupation: "",
  });

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  // State to hold existing record if a duplicate is found
  const [duplicateEmployee, setDuplicateEmployee] = useState<Employee | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (employeeToEdit) {
        setFormData({
          nik: employeeToEdit.nik || "",
          name: employeeToEdit.name || "",
          placeOfBirth: employeeToEdit.placeOfBirth || "",
          dateOfBirth: employeeToEdit.dateOfBirth || "",
          gender: employeeToEdit.gender || "Laki-laki",
          address: employeeToEdit.address || "",
          rt: employeeToEdit.rt || "",
          rw: employeeToEdit.rw || "",
          village: employeeToEdit.village || "",
          district: employeeToEdit.district || "",
          city: employeeToEdit.city || "",
          province: employeeToEdit.province || "",
          religion: employeeToEdit.religion || "",
          maritalStatus: employeeToEdit.maritalStatus || "",
          occupation: employeeToEdit.occupation || "",
        });
      } else {
        // Clear data on open
        setFormData({
          nik: "",
          name: "",
          placeOfBirth: "",
          dateOfBirth: "",
          gender: "Laki-laki",
          address: "",
          rt: "",
          rw: "",
          village: "",
          district: "",
          city: "",
          province: "",
          religion: "",
          maritalStatus: "",
          occupation: "",
        });
      }
      setErrorMessage(null);
      setSuccessMsg(null);
      setDuplicateEmployee(null);
    }
  }, [isOpen, employeeToEdit]);

  if (!isOpen) return null;

  // Triggered when KTP OCR finds a match
  const handleScanComplete = (scannedData: Partial<Employee>) => {
    setFormData((prev) => ({
      ...prev,
      nik: scannedData.nik || prev.nik,
      name: (scannedData.name || prev.name).toUpperCase(),
      placeOfBirth: scannedData.placeOfBirth || prev.placeOfBirth,
      dateOfBirth: scannedData.dateOfBirth || prev.dateOfBirth,
      gender: (scannedData.gender === "Perempuan" ? "Perempuan" : "Laki-laki"),
      address: scannedData.address || prev.address,
      rt: scannedData.rt || prev.rt,
      rw: scannedData.rw || prev.rw,
      village: scannedData.village || prev.village,
      district: scannedData.district || prev.district,
      city: scannedData.city || prev.city,
      province: scannedData.province || prev.province,
      religion: scannedData.religion || prev.religion,
      maritalStatus: scannedData.maritalStatus || prev.maritalStatus,
      occupation: scannedData.occupation || prev.occupation,
    }));
    
    setSuccessMsg("AI berhasil memindai beberapa kolom KTP! Harap periksa isian kembali.");
    setTimeout(() => setSuccessMsg(null), 8000);
  };

  const handleDuplicateFound = (emp: Employee) => {
    setDuplicateEmployee(emp);
    setErrorMessage("Peringatan: Karyawan dengan nomor KTP ini sudah terdaftar!");
  };

  const handleClearDuplicate = () => {
    setDuplicateEmployee(null);
    if (errorMessage === "Peringatan: Karyawan dengan nomor KTP ini sudah terdaftar!") {
      setErrorMessage(null);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Auto capitalize name inputs
    const finalValue = value;
    
    setFormData((prev) => ({
      ...prev,
      [name]: finalValue,
    }));
    
    // Clear duplicates warning if editing NIK
    if (name === "nik") {
      setDuplicateEmployee(null);
      setErrorMessage(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    
    const cleanNik = formData.nik.replace(/\D/g, "");
    if (cleanNik.length !== 16) {
      setErrorMessage("NIK KTP harus berjumlah tepat 16 digit angka.");
      return;
    }
    
    if (!formData.name.trim()) {
      setErrorMessage("Nama Lengkap wajib diisi.");
      return;
    }
    
    if (duplicateEmployee && !employeeToEdit) {
      setErrorMessage("Karyawan ini sudah terdaftar dalam database.");
      return;
    }

    setSaving(true);
    try {
      const isSuccess = await onSave({
        ...formData,
        nik: cleanNik,
        name: formData.name.trim().toUpperCase()
      });
      
      if (isSuccess) {
        onClose();
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Gagal menyimpan data karyawan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#0F0F11] w-full max-w-5xl rounded-3xl shadow-2xl border border-slate-800 flex flex-col max-h-[90vh] overflow-hidden" id="add_employee_modal">
        
        {/* Modal Header */}
        <div className="bg-[#161618] px-6 py-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-indigo-400" />
            <h2 className="font-sans font-bold text-white text-base">
              {employeeToEdit ? "Edit Data Karyawan" : "Registrasi Karyawan Baru"}
            </h2>
          </div>
          <button 
            onClick={onClose} 
            className="w-8 h-8 rounded-full hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
            id="btn_close_modal"
          >
            <X className="w-5 h-5 animate-pulse" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-6 flex-1 bg-[#0F0F11]">
          {errorMessage && (
            <div className={`p-4 rounded-xl border flex gap-3 mb-6 ${duplicateEmployee ? "bg-amber-955/20 bg-amber-950/20 border-amber-900/50 text-amber-200" : "bg-red-955/20 bg-red-950/20 border-red-900/50 text-red-200"}`} id="modal_error_alert">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-500" />
              <div>
                <p className="text-xs font-bold font-sans">{duplicateEmployee ? "Data Sudah Terdaftar & Double!" : "Gagal Menyimpan Data"}</p>
                <p className="text-xs mt-1 leading-relaxed">{errorMessage}</p>
                {duplicateEmployee && (
                  <div className="mt-2.5 bg-[#0F0F11]/90 border border-amber-900/40 p-2.5 rounded-lg text-xs leading-5">
                    <strong className="text-slate-400">Nama Terdaftar:</strong> <span className="text-white">{duplicateEmployee.name}</span><br />
                    <strong className="text-slate-400">NIK terdaftar:</strong> <span className="text-white font-mono">{duplicateEmployee.nik}</span><br />
                    <strong className="text-slate-400">Alamat:</strong> <span className="text-white">{duplicateEmployee.address || "-"}</span><br />
                    <span className="text-[10px] text-amber-400 font-semibold mt-1 block">Gunakan menu pencarian di daftar karyawan untuk memodifikasi datanya.</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-950/20 text-emerald-200 p-4 rounded-xl border border-emerald-900/50 flex gap-3 mb-6 font-sans" id="modal_success_alert">
              <Check className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" />
              <p className="text-xs">{successMsg}</p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: AI OCR KTP Upload */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <KTPScanner 
                onScanComplete={handleScanComplete} 
                onDuplicateFound={handleDuplicateFound}
                onClearDuplicate={handleClearDuplicate}
              />
              <div className="bg-[#161618] rounded-2xl p-4 border border-slate-800 text-[10px] leading-relaxed text-slate-400 flex gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 animate-pulse" />
                <p>
                  Sistem database dienkripsi secara privat di dalam server container. Data NIK berfungsi sebagai validator unik demi menghindari redudansi registrasi ganda karyawan. Pemindaian OCR KTP dilakukan secara privat dan tidak menyebarkan foto asli ke internet.
                </p>
              </div>
            </div>

            {/* Right Column: Employee Registration Form Layout */}
            <form onSubmit={handleSubmit} className="lg:col-span-7 bg-[#161618] rounded-3xl border border-slate-800 p-6 flex flex-col gap-4">
              <h3 className="text-xs font-mono font-bold tracking-wider text-slate-450 uppercase mb-2">Formulir Manual / Verifikasi AI</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* NIK KTP Field */}
                <div>
                  <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5 flex items-center justify-between">
                    <span>NIK KTP (16 Digit) *</span>
                    {formData.nik.replace(/\D/g,"").length === 16 && (
                      <span className="text-emerald-450 font-bold lowercase flex items-center gap-0.5 text-[10px] text-emerald-400">✓ valid</span>
                    )}
                  </label>
                  <input
                    type="text"
                    name="nik"
                    value={formData.nik}
                    onChange={handleChange}
                    maxLength={16}
                    placeholder="Contoh: 3171012304910002"
                    disabled={!!employeeToEdit}
                    className={`w-full ${employeeToEdit ? "bg-slate-800 text-slate-400 cursor-not-allowed" : "bg-[#0F0F11] text-white"} border border-slate-700 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs placeholder-slate-600 outline-none transition-all font-mono font-semibold`}
                    required
                  />
                  {employeeToEdit && (
                     <p className="text-[10px] text-slate-500 mt-1">NIK tidak dapat diubah (Primary Key).</p>
                  )}
                </div>

                {/* Name Field */}
                <div>
                  <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5">Nama Lengkap *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="NAMA LENGKAP SESUAI KTP"
                    className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all font-sans font-bold"
                    required
                  />
                </div>

                {/* PoB */}
                <div>
                  <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5">Tempat Lahir</label>
                  <input
                    type="text"
                    name="placeOfBirth"
                    value={formData.placeOfBirth}
                    onChange={handleChange}
                    placeholder="Contoh: JAKARTA"
                    className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all font-semibold"
                  />
                </div>

                {/* DoB */}
                <div>
                  <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5">Tanggal Lahir</label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all font-mono cursor-pointer"
                  />
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5">Jenis Kelamin</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-505 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-slate-200 outline-none transition-all cursor-pointer"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>

                {/* Religion */}
                <div>
                  <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5">Agama</label>
                  <input
                    type="text"
                    name="religion"
                    value={formData.religion}
                    onChange={handleChange}
                    placeholder="Contoh: ISLAM"
                    className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Address Street */}
              <div>
                <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5">Alamat Jalan</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Contoh: JL. KEMANG RAYA NO. 12"
                  className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-6 gap-3">
                {/* RT */}
                <div className="col-span-1">
                  <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5">RT</label>
                  <input
                    type="text"
                    name="rt"
                    value={formData.rt}
                    onChange={handleChange}
                    placeholder="001"
                    className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all font-mono text-center"
                  />
                </div>
                {/* RW */}
                <div className="col-span-1">
                  <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5">RW</label>
                  <input
                    type="text"
                    name="rw"
                    value={formData.rw}
                    onChange={handleChange}
                    placeholder="010"
                    className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all font-mono text-center"
                  />
                </div>
                {/* Village */}
                <div className="col-span-2">
                  <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5">Kelurahan/Desa</label>
                  <input
                    type="text"
                    name="village"
                    value={formData.village}
                    onChange={handleChange}
                    placeholder="Contoh: KEMANG"
                    className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all"
                  />
                </div>
                {/* District */}
                <div className="col-span-2">
                  <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5">Kecamatan</label>
                  <input
                    type="text"
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    placeholder="Contoh: MAMPANG PRAPATAN"
                    className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* City */}
                <div>
                  <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5">Kabupaten/Kota</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Contoh: JAKARTA SELATAN"
                    className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all"
                  />
                </div>

                {/* Province */}
                <div>
                  <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5">Provinsi</label>
                  <input
                    type="text"
                    name="province"
                    value={formData.province}
                    onChange={handleChange}
                    placeholder="Contoh: DKI JAKARTA"
                    className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Marital */}
                <div>
                  <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5">Status Perkawinan</label>
                  <input
                    type="text"
                    name="maritalStatus"
                    value={formData.maritalStatus}
                    onChange={handleChange}
                    placeholder="Contoh: BELUM KAWIN"
                    className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all"
                  />
                </div>

                {/* Job */}
                <div>
                  <label className="block text-[11px] font-mono font-bold tracking-wide text-slate-400 uppercase mb-1.5">Pekerjaan</label>
                  <input
                    type="text"
                    name="occupation"
                    value={formData.occupation}
                    onChange={handleChange}
                    placeholder="Contoh: KARYAWAN SWASTA"
                    className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Submit triggers */}
              <div className="flex items-center justify-end gap-3 mt-4 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                  disabled={saving}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-555 hover:bg-indigo-505 hover:bg-indigo-500 disabled:bg-indigo-950/20 disabled:text-slate-500 text-white font-semibold text-xs py-2.5 px-6 rounded-xl flex items-center gap-2 transition-all shadow-md cursor-pointer shadow-[0_0_15px_rgba(37,150,190,0.25)] font-sans"
                  disabled={saving || (!!duplicateEmployee && !employeeToEdit)}
                  id="btn_submit_employee"
                >
                  {saving ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      {employeeToEdit ? "Simpan Perubahan" : "Simpan Karyawan"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
