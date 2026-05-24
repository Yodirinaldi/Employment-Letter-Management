import React, { useRef } from "react";
import { BookOpen, Upload, Download, Info, RefreshCw } from "lucide-react";
import * as XLSX from "xlsx";

const getExamplePlaceholder = (key: string) => {
  const k = key.toLowerCase();
  if (k.includes('perwakilan') || k.includes('kuasa')) return 'Sesuai Surat Kuasa';
  if (k.includes('nama_calon') || k.includes('nama karyawan') || k.includes('nama calon') || k.includes('nama_karyawan') || k.includes('pekerja')) return 'Sesuai KTP';
  if (k.includes('nama')) return 'Nama PT Sesuai NIB';
  if (k.includes('nik') || k.includes('ktp')) return '3171234567890123';
  if (k.includes('tempat_tanggal_lahir') || k.includes('ttl')) return 'Jakarta, 17 Agustus 1995';
  if (k.includes('tempat_lahir')) return 'Jakarta';
  if (k.includes('tanggal_lahir')) return '17 Agustus 1995';
  if (k.includes('kelamin') || k.includes('gender')) return 'Laki-laki';
  if (k.includes('rt') || k.includes('rw')) return '001/002';
  if (k.includes('desa') || k.includes('kelurahan')) return 'Menteng';
  if (k.includes('kecamatan')) return 'Menteng';
  if (k.includes('kota') || k.includes('kabupaten')) return 'Jakarta Pusat';
  if (k.includes('provinsi')) return 'DKI Jakarta';
  if (k.includes('alamat')) return 'Jl. Sudirman No. 123';
  if (k.includes('gaji') || k.includes('upah')) return 'Rp 10.000.000';
  if (k.includes('jabatan') || k.includes('posisi')) return 'Staff Administrasi';
  if (k.includes('tanggal') || k.includes('mulai') || k.includes('akhir')) return '01 September 2024';
  if (k.includes('email')) return 'budi.santoso@email.com';
  if (k.includes('telp') || k.includes('telepon') || k.includes('hp')) return '081234567890';
  
  // Format Label as fallback parameter name without _
  return key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

export default function Step3Parameters({
  mappings,
  parameters,
  onChangeParameter,
  onSyncEmployeeData
}: {
  mappings: string[];
  parameters: Record<string, string>;
  onChangeParameter: (key: string, value: string) => void;
  onSyncEmployeeData?: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Helper Date & Number
  const INDO_MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  const toYMD = (indoStr: string) => {
    if (!indoStr) return "";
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

  const toIndoDate = (ymdStr: string) => {
    if (!ymdStr) return "";
    const [y, m, d] = ymdStr.split('-');
    if (y && m && d) {
       return `${parseInt(d, 10)} ${INDO_MONTHS[parseInt(m, 10) - 1]} ${y}`;
    }
    return ymdStr;
  };

  const getHariFromDate = (ymdStr: string) => {
    const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const d = new Date(ymdStr);
    if (!isNaN(d.getTime())) {
       return DAYS[d.getDay()];
    }
    return "";
  };

  const angkaToText = (numStr: string) => {
    const texts = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas", "Dua Belas"];
    const n = parseInt(numStr, 10);
    if (!isNaN(n) && n >= 1 && n <= 12) return texts[n];
    return ""; 
  };

  const addMonthsIndoDate = (startDate: string, monthsStr: string) => {
    const ymd = toYMD(startDate);
    const [y, m, d] = ymd.split('-');
    if (y && m && d) {
       const months = parseInt(monthsStr, 10);
       if (!isNaN(months)) {
          let dateObj = new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10));
          dateObj.setMonth(dateObj.getMonth() + months);
          dateObj.setDate(dateObj.getDate() - 1);
          const newYmd = `${dateObj.getFullYear()}-${(dateObj.getMonth() + 1).toString().padStart(2, '0')}-${dateObj.getDate().toString().padStart(2, '0')}`;
          return toIndoDate(newYmd);
       }
    }
    return "";
  };

  // --- Auto-fill logic
  React.useEffect(() => {
    // 1. Hari Surat
    const tglSuratKey = mappings.find(m => m.toLowerCase().includes('tanggal_surat') || m.toLowerCase() === 'tanggal surat');
    const hariSuratKey = mappings.find(m => m.toLowerCase().includes('hari_surat') || m.toLowerCase() === 'hari surat');
    if (tglSuratKey && hariSuratKey) {
       const tglVal = parameters[tglSuratKey];
       if (tglVal && toYMD(tglVal)) {
          const expectedHari = getHariFromDate(toYMD(tglVal));
          if (expectedHari && parameters[hariSuratKey] !== expectedHari) {
             onChangeParameter(hariSuratKey, expectedHari);
          }
       }
    }

    // 2. Jangka Waktu Text
    const jwAngkaKey = mappings.find(m => m.toLowerCase().includes('jangka_waktu_angka') || m.toLowerCase() === 'jangka waktu angka');
    const jwTextKey = mappings.find(m => m.toLowerCase().includes('jangka_waktu_text') || m.toLowerCase() === 'jangka waktu text');
    if (jwAngkaKey && jwTextKey) {
       const wVal = parameters[jwAngkaKey];
       const expectedText = angkaToText(wVal);
       if (expectedText && parameters[jwTextKey] !== expectedText) {
          onChangeParameter(jwTextKey, expectedText);
       }
    }

    // 3. Tanggal Berakhir
    const tglMulaiKey = mappings.find(m => m.toLowerCase().includes('tanggal_dimulai_kontrak') || m.toLowerCase().includes('tanggal_mulai') || m.toLowerCase() === 'tanggal dimulai kontrak');
    const tglAkhirKey = mappings.find(m => m.toLowerCase().includes('tanggal_berakhir_kontrak') || m.toLowerCase().includes('tanggal_berakhir') || m.toLowerCase() === 'tanggal berakhir kontrak');
    if (tglMulaiKey && jwAngkaKey && tglAkhirKey) {
       const mulaiVal = parameters[tglMulaiKey];
       const wVal = parameters[jwAngkaKey];
       if (mulaiVal && wVal && !isNaN(parseInt(wVal, 10))) {
          const expectedAkhir = addMonthsIndoDate(mulaiVal, wVal);
          if (expectedAkhir && parameters[tglAkhirKey] !== expectedAkhir) {
             onChangeParameter(tglAkhirKey, expectedAkhir);
          }
       }
    }
  }, [parameters, mappings, onChangeParameter]);

  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = evt.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // We assume the first row represents headers (the placeholders).
        // The second row contains the values.
        const json = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet);
        
        if (json.length > 0) {
          const rowData = json[0]; // Take the first row of data
          
          Object.keys(rowData).forEach((key) => {
            // Find if 'key' matches any of our template mappings
            if (mappings.includes(key)) {
               onChangeParameter(key, String(rowData[key]));
            }
          });
          alert("Parameter berhasil disinkronkan dari Excel!");
        } else {
          alert("Data Excel kosong.");
        }
      } catch (err) {
        console.error(err);
        alert("Gagal membaca file Excel.");
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleDownloadTemplateExcel = () => {
    // Generate an Excel file with headers equal to the mappings
    const wb = XLSX.utils.book_new();
    
    // Create an object where keys are the mappings
    const headerRow: Record<string, string> = {};
    const sampleRow: Record<string, string> = {};
    mappings.forEach(m => {
       headerRow[m] = m;
       sampleRow[m] = `<Isi data untuk ${m}>`;
    });
    
    const ws = XLSX.utils.json_to_sheet([sampleRow], { header: mappings });
    XLSX.utils.book_append_sheet(wb, ws, "Parameter Kontrak");
    XLSX.writeFile(wb, "Template_Parameter_Kontrak.xlsx");
  };

  if (mappings.length === 0) {
    return (
      <div className="bg-[#121214] border border-slate-800 rounded-3xl p-6 shadow-xl opacity-50 flex items-center justify-center p-12">
         <p className="text-slate-500 text-sm font-mono text-center">Silakan pilih Template Dokumen terlebih dahulu pada Langkah 1.</p>
      </div>
    );
  }

  return (
    <div className="bg-[#121214] border border-slate-800 rounded-3xl p-6 space-y-6 shadow-xl">
      <div className="border-b border-slate-800 pb-4 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            Langkah 3: Ketentuan Kontrak
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Isi parameter dinamis yang dideteksi dari template (<strong>{mappings.length}</strong> ditemukan).
          </p>
        </div>
        
        <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
          {onSyncEmployeeData && (
            <button
              onClick={onSyncEmployeeData}
              className="bg-indigo-900/40 hover:bg-indigo-800/60 text-indigo-400 border border-indigo-800/50 text-[10px] px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5 font-bold uppercase tracking-wider"
              title="Tarik data KTP dari karyawan yang dipilih di Langkah 2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Selaraskan dengan KTP
            </button>
          )}
          
          <button
            onClick={handleDownloadTemplateExcel}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5 font-bold uppercase tracking-wider"
          >
            <Download className="w-3.5 h-3.5" />
            Template Excel
          </button>
          
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-emerald-900/40 hover:bg-emerald-800/60 text-emerald-400 border border-emerald-800/50 text-[10px] px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5 font-bold uppercase tracking-wider"
          >
            <Upload className="w-3.5 h-3.5" />
            Auto-Fill Excel
          </button>
          <input 
            type="file" 
            accept=".xlsx,.xls" 
            ref={fileInputRef} 
            onChange={handleExcelUpload}
            className="hidden" 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
        {mappings.map((key) => {
          const lowerKey = key.toLowerCase();
          
          let inputComponent = null;

          if (lowerKey === 'grade' || lowerKey.includes('grade')) {
            const grades: string[] = [];
            ['1','2','3','4'].forEach(g => ['A','B','C','D','E','F'].forEach(sub => grades.push(g+sub)));
            ['5','6'].forEach(g => ['A','B','C','D'].forEach(sub => grades.push(g+sub)));
            inputComponent = (
              <select
                value={parameters[key] || ""}
                onChange={(e) => onChangeParameter(key, e.target.value)}
                className="w-full bg-[#0F0F11] border border-slate-700 rounded-xl py-2 px-3 focus:border-indigo-500 outline-none text-white text-xs transition-all font-sans appearance-none"
              >
                <option value="">Pilih Grade...</option>
                {grades.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            );
          } else if (lowerKey === 'nama_perusahaan' || lowerKey.includes('nama_perusahaan')) {
            const perusahaanList = [
              "PT Kalimantan Aluminium Industry", 
              "PT Kaltara Power Indonesia", 
              "PT Kaltara Power Services", 
              "PT Kawasan Industri Hijau Indonesia", 
              "PT Kalimantan Industrial Park Indonesia"
            ];
            inputComponent = (
              <select
                value={parameters[key] || ""}
                onChange={(e) => onChangeParameter(key, e.target.value)}
                className="w-full bg-[#0F0F11] border border-slate-700 rounded-xl py-2 px-3 focus:border-indigo-500 outline-none text-white text-xs transition-all font-sans appearance-none"
              >
                <option value="">Pilih Perusahaan...</option>
                {perusahaanList.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            );
          } else if (lowerKey === 'jangka_waktu_angka' || lowerKey.includes('jangka_waktu_angka') || lowerKey.includes('jangkawaktuangka')) {
            const jws = ["1","2","3","4","5","6","7","8","9","10","11","12"];
            inputComponent = (
              <>
                <input
                  list={`list-${key}`}
                  type="text"
                  value={parameters[key] || ""}
                  onChange={(e) => onChangeParameter(key, e.target.value)}
                  className="w-full bg-[#0F0F11] border border-slate-700 rounded-xl py-2 px-3 focus:border-indigo-500 outline-none text-white text-xs transition-all font-sans"
                  placeholder="Pilih 1-12 atau ketik custom..."
                />
                <datalist id={`list-${key}`}>
                  {jws.map(j => <option key={j} value={j} />)}
                </datalist>
              </>
            );
          } else if (lowerKey.includes('tanggal') || lowerKey.includes('lahir') && lowerKey.includes('tanggal')) {
            inputComponent = (
              <input
                type="date"
                value={toYMD(parameters[key]) || ""}
                onChange={(e) => onChangeParameter(key, toIndoDate(e.target.value))}
                className="w-full bg-[#0F0F11] border border-slate-700 rounded-xl py-2 px-3 focus:border-indigo-500 outline-none text-white text-xs transition-all font-sans"
              />
            );
          } else if (lowerKey.includes('jam') || lowerKey.includes('istirahat') || lowerKey.includes('waktu_masuk')) {
            inputComponent = (
              <input
                type="time"
                value={parameters[key] || ""}
                onChange={(e) => onChangeParameter(key, e.target.value)}
                className="w-full bg-[#0F0F11] border border-slate-700 rounded-xl py-2 px-3 focus:border-indigo-500 outline-none text-white text-xs transition-all font-sans"
              />
            );
          } else if (lowerKey.includes('gaji') || lowerKey.includes('upah')) {
            inputComponent = (
              <input
                type="text"
                value={parameters[key] || ""}
                onChange={(e) => {
                  const num = e.target.value.replace(/\D/g, '');
                  const formatted = num ? `Rp. ${Number(num).toLocaleString('id-ID')}` : '';
                  onChangeParameter(key, formatted);
                }}
                className="w-full bg-[#0F0F11] border border-slate-700 rounded-xl py-2 px-3 focus:border-indigo-500 outline-none text-white text-xs transition-all font-sans"
                placeholder={getExamplePlaceholder(key)}
              />
            );
          } else {
            inputComponent = (
              <input
                type="text"
                value={parameters[key] || ""}
                onChange={(e) => onChangeParameter(key, e.target.value)}
                className="w-full bg-[#0F0F11] border border-slate-700 rounded-xl py-2 px-3 focus:border-indigo-500 outline-none text-white text-xs transition-all font-sans"
                placeholder={getExamplePlaceholder(key)}
              />
            );
          }

          return (
            <div key={key} className="space-y-1.5">
              <label className="text-[10px] text-slate-400 font-bold font-mono tracking-wide truncate w-full block capitalize">
                {key.toLowerCase() === 'kabupaten' ? 'Kabupaten/Kota' : key.replace(/_/g, ' ')}
              </label>
              {inputComponent}
            </div>
          );
        })}
      </div>
      
      <div className="bg-indigo-950/20 border border-indigo-900/30 rounded-xl p-3 flex gap-3 text-xs leading-relaxed items-start mt-4">
        <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
        <p className="text-slate-300 font-sans">
          Beberapa parameter seperti <strong className="text-indigo-300">nik</strong> atau <strong className="text-indigo-300">nama_karyawan</strong> mungkin bisa Anda selaraskan secara manual dari Langkah 2. Pastikan penamaan di template DOCX konsisten agar excel dapat berjalan lancer.
        </p>
      </div>
    </div>
  );
}
