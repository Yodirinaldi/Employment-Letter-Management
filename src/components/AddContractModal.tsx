/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { X, FileText, Briefcase, Calendar, Calculator, Check, AlertTriangle } from "lucide-react";
import { Employee, Contract } from "../types";

interface AddContractModalProps {
  isOpen: boolean;
  employee: Employee | null; // Selected employee
  renewContractData: Contract | null; // If renewing an existing contract
  onClose: () => void;
  onSave: (contractData: Omit<Contract, "id" | "employeeName" | "endDate" | "status" | "createdAt">) => Promise<boolean>;
}

export default function AddContractModal({
  isOpen,
  employee,
  renewContractData,
  onClose,
  onSave
}: AddContractModalProps) {
  const [formData, setFormData] = useState({
    position: "",
    department: "",
    startDate: "",
    durationMonths: "12", // Default 1 year
    customDuration: "",
    salary: "",
    notes: ""
  });

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Set default form values on open/change
  useEffect(() => {
    if (isOpen && employee) {
      if (renewContractData) {
        // Pre-fill from previous contract if renewing
        setFormData({
          position: renewContractData.position,
          department: renewContractData.department,
          startDate: new Date().toISOString().split("T")[0], // Start today or day after? Today is best base
          durationMonths: String(renewContractData.durationMonths),
          customDuration: "",
          salary: String(renewContractData.salary),
          notes: `Perpanjangan dari kontrak lama ID ${renewContractData.id}`
        });
      } else {
        // Prefill empty structure
        setFormData({
          position: "",
          department: "",
          startDate: new Date().toISOString().split("T")[0],
          durationMonths: "12",
          customDuration: "",
          salary: "4500000", // Default Indonesian standard minimum wage default
          notes: ""
        });
      }
      setErrorMessage(null);
    }
  }, [isOpen, employee, renewContractData]);

  if (!isOpen || !employee) return null;

  // Compute calculated end date
  const getCalculatedEndDateText = () => {
    const sDate = formData.startDate;
    const months = formData.durationMonths === "custom" 
      ? parseInt(formData.customDuration) 
      : parseInt(formData.durationMonths);
    
    if (!sDate || isNaN(months) || months <= 0) return "Tentukan Tanggal Mulai dan Durasi Kerja";
    
    const startObj = new Date(sDate);
    const endObj = new Date(startObj);
    endObj.setMonth(startObj.getMonth() + months);
    
    return endObj.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    
    const sDate = formData.startDate;
    const finalMonths = formData.durationMonths === "custom" 
      ? parseInt(formData.customDuration) 
      : parseInt(formData.durationMonths);
    
    if (!sDate) {
      setErrorMessage("Tanggal mulai kontrak kerja wajib diisi.");
      return;
    }
    
    if (isNaN(finalMonths) || finalMonths <= 0) {
      setErrorMessage("Durasi kontrak kerja (bulan) murni harus bernilai positif.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        employeeNik: employee.nik,
        position: formData.position.trim() || "Staff",
        department: formData.department.trim() || "Umum",
        startDate: sDate,
        durationMonths: finalMonths,
        salary: parseFloat(formData.salary) || 0,
        notes: formData.notes.trim()
      };
      
      const success = await onSave(payload);
      if (success) {
        onClose();
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Gagal menyimpan kontrak kerja.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#0F0F11] w-full max-w-xl rounded-3xl shadow-2xl border border-slate-800 flex flex-col overflow-hidden" id="add_contract_modal">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 bg-[#161618] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-400 animate-pulse" />
            <h2 className="font-sans font-bold text-white text-base">
              {renewContractData ? "Perbarui / Perpanjang PKWT" : "Buat Kontrak PKWT Pendatang"}
            </h2>
          </div>
          <button 
            onClick={onClose} 
            className="w-8 h-8 rounded-full hover:bg-slate-850 hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
            id="btn_close_contract_modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 flex flex-col gap-4 bg-[#0F0F11]">
          
          {/* Employee target summary */}
          <div className="bg-[#161618] border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase">Karyawan Penerima</span>
              <h3 className="text-sm font-extrabold text-white font-sans mt-0.5">{employee.name}</h3>
              <p className="text-xs text-slate-400 font-mono">NIK: {employee.nik}</p>
            </div>
            <div className="bg-indigo-950/30 border border-indigo-900/50 rounded-xl px-2.5 py-1.5 text-indigo-300 flex items-center gap-1">
              <span className="text-[10px] uppercase font-mono font-bold">PKWT</span>
            </div>
          </div>

          {errorMessage && (
            <div className="bg-red-950/20 text-red-200 border border-red-900/40 p-3.5 rounded-xl text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4.5 h-4.5 text-red-400 shrink-0 mt-0.5" />
              <p>{errorMessage}</p>
            </div>
          )}

          {/* Form fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase mb-1.5">Jabatan / Peran *</label>
              <input
                type="text"
                name="position"
                value={formData.position}
                onChange={handleChange}
                placeholder="Contoh: Staff IT, Operator, Security"
                className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-505 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all font-semibold"
                required
              />
            </div>
            
            <div>
              <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase mb-1.5">Divisi / Departemen *</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="Contoh: IT, HRD, Produksi"
                className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-505 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all font-semibold"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase mb-1.5">Tanggal Mulai Kontrak *</label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-505 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all font-mono cursor-pointer"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase mb-1.5">Durasi Kerja PKWT *</label>
              <select
                name="durationMonths"
                value={formData.durationMonths}
                onChange={handleChange}
                className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-505 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white outline-none transition-all cursor-pointer"
                required
              >
                <option value="6">6 Bulan (Setengah Tahun)</option>
                <option value="12">12 Bulan (1 Tahun)</option>
                <option value="24">24 Bulan (2 Tahun)</option>
                <option value="custom">Durasi Kustom (Bulan)</option>
              </select>
            </div>
          </div>

          {/* Conditional Custom Duration Month Field */}
          {formData.durationMonths === "custom" && (
            <div className="animate-fade-in-down">
              <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase mb-1.5">Isi Durasi (Bulan) *</label>
              <input
                type="number"
                name="customDuration"
                value={formData.customDuration}
                onChange={handleChange}
                placeholder="Jumlah bulan, misal: 3, 18, 36"
                min="1"
                className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-505 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all font-mono"
                required
              />
            </div>
          )}

          {/* Auto Date Calculator Preview */}
          <div className="bg-indigo-950/20 border border-indigo-900/40 rounded-2xl p-4 flex gap-3 text-xs text-indigo-200">
            <Calculator className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5 animate-pulse" />
            <div>
              <p className="font-bold font-sans">Kalkulasi Tanggal Berakhir Otomatis:</p>
              <p className="font-mono text-xs mt-1 text-indigo-300">
                Kontrak selesai pada: <span className="underline font-bold text-white">{getCalculatedEndDateText()}</span>
              </p>
              <p className="text-[10px] text-indigo-400/80 mt-1 leading-relaxed">
                * Pengingat visual (warning alert) di monitor akan otomatis diaktifkan oleh sistem tepat <span className="font-semibold text-white">45 hari</span> menjelang tanggal di atas.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase mb-1.5">Besaran Gaji Pokok (Rupiah/Bulan)</label>
            <input
              type="number"
              name="salary"
              value={formData.salary}
              onChange={handleChange}
              placeholder="Contoh: 5000000"
              className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-505 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all font-mono font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase mb-1.5">Catatan Khusus Kontrak</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Tulis pasal, adendum, atau kesepakatan spesifik..."
              rows={3}
              className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-505 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all font-sans"
            />
          </div>

          {/* Footer controls */}
          <div className="flex items-center justify-end gap-3 mt-4">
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
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900/40 disabled:text-slate-500 text-white font-semibold text-xs py-2.5 px-6 rounded-xl flex items-center gap-1.5 transition-all shadow-md cursor-pointer shadow-[0_0_15px_rgba(37,150,190,0.25)] font-sans"
              disabled={saving}
              id="btn_submit_contract"
            >
              {saving ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Menyimpan...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  {renewContractData ? "Perpanjang PKWT" : "Tautkan Kontrak Baru"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
