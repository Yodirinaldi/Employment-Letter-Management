import React, { useState, useEffect } from "react";
import { X, FileText, Briefcase, Calendar, Calculator, Check, AlertTriangle } from "lucide-react";
import { Employee, Contract } from "../types";

interface EditContractModalProps {
  isOpen: boolean;
  contract: Contract | null; // Selected contract
  onClose: () => void;
  onSave: (id: string, contractData: Omit<Contract, "id" | "employeeName" | "endDate" | "status" | "createdAt">) => Promise<boolean>;
}

export default function EditContractModal({
  isOpen,
  contract,
  onClose,
  onSave
}: EditContractModalProps) {
  const [formData, setFormData] = useState({
    position: "",
    department: "",
    startDate: "",
    durationMonths: "12",
    customDuration: "",
    salary: "",
    notes: ""
  });

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && contract) {
      const parts = contract.startDate.split("-");
      let fmtDate = contract.startDate;
      if (parts.length === 3 && parts[0].length !== 4) {
        // Just in case it's DD-MM-YYYY, make it YYYY-MM-DD
        const [d, m, y] = parts;
        fmtDate = `${y}-${m}-${d}`;
      }

      setFormData({
        position: contract.position,
        department: contract.department,
        startDate: fmtDate,
        durationMonths: String(contract.durationMonths),
        customDuration: "",
        salary: String(contract.salary),
        notes: contract.notes || ""
      });
      setErrorMessage(null);
    }
  }, [isOpen, contract]);

  if (!isOpen || !contract) return null;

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
        employeeNik: contract.employeeNik,
        position: formData.position.trim(),
        department: formData.department.trim(),
        startDate: sDate,
        durationMonths: finalMonths,
        salary: parseFloat(formData.salary) || 0,
        notes: formData.notes.trim()
      };
      
      const success = await onSave(contract.id, payload);
      if (success) {
        onClose();
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Gagal menyimpan perubahan kontrak.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#0F0F11] w-full max-w-xl rounded-3xl shadow-2xl border border-slate-800 flex flex-col overflow-hidden" id="edit_contract_modal">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 bg-[#161618] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-400" />
            <h2 className="font-sans font-bold text-white text-base">
              Edit Keterangan Kontrak / Mutasi
            </h2>
          </div>
          <button 
            onClick={onClose} 
            className="w-8 h-8 rounded-full hover:bg-slate-850 hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
            id="btn_close_edit_contract_modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 flex flex-col gap-4 bg-[#0F0F11]">
          
          <div className="bg-[#161618] border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase">Karyawan</span>
              <h3 className="text-sm font-extrabold text-white font-sans mt-0.5">{contract.employeeName}</h3>
              <p className="text-xs text-slate-400 font-mono">NIK: {contract.employeeNik}</p>
            </div>
          </div>

          {errorMessage && (
            <div className="bg-red-950/20 text-red-200 border border-red-900/40 p-3.5 rounded-xl text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4.5 h-4.5 text-red-400 shrink-0 mt-0.5" />
              <p>{errorMessage}</p>
            </div>
          )}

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
              <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase mb-1.5">Tanggal Mulai *</label>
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
              <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase mb-1.5">Durasi (Bulan) *</label>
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
                <option value="-1">Permanen (PKWTT)</option>
                <option value="custom">Durasi Kustom</option>
              </select>
            </div>
          </div>

          {formData.durationMonths === "custom" && (
            <div className="animate-fade-in-down">
              <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase mb-1.5">Isi Durasi (Bulan) *</label>
              <input
                type="number"
                name="customDuration"
                value={formData.customDuration}
                onChange={handleChange}
                placeholder="Jumlah bulan"
                min="1"
                className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-505 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all font-mono"
                required
              />
            </div>
          )}

          {formData.durationMonths !== "-1" && (
            <div className="bg-indigo-950/20 border border-indigo-900/40 rounded-2xl p-4 flex gap-3 text-xs text-indigo-200">
              <Calculator className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold font-sans">Kalkulasi Tanggal Berakhir Otomatis:</p>
                <p className="font-mono text-xs mt-1 text-indigo-300">
                  Kontrak selesai pada: <span className="underline font-bold text-white">{getCalculatedEndDateText()}</span>
                </p>
              </div>
            </div>
          )}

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
              placeholder="Histori mutasi posisi, adendum, atau jabatan..."
              rows={3}
              className="w-full bg-[#0F0F11] border border-slate-700 focus:border-indigo-505 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-white placeholder-slate-600 outline-none transition-all font-sans"
            />
          </div>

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
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900/40 disabled:text-slate-500 text-white font-semibold text-xs py-2.5 px-6 rounded-xl flex items-center gap-1.5 transition-all shadow-md cursor-pointer font-sans"
              disabled={saving}
            >
              <Check className="w-4 h-4" />
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
