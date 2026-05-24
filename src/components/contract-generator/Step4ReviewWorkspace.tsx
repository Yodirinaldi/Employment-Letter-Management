import React, { useState, useEffect, useRef } from "react";
import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";
import { Sparkles, Printer, Save, FileCheck, BrainCircuit, RefreshCw, Download, Eye, X, FileText, UploadCloud, CheckCircle } from "lucide-react";
import { TemplateData } from "./Step1Template";
import { EmployeeDataOverride } from "./Step2Employee";

const formatToIndonesianDate = (dateStr: string) => {
   if (!dateStr) return "";
   const parts = dateStr.split("-");
   if (parts.length !== 3) return dateStr;
   let [year, month, day] = parts;
   if (year.length !== 4) {
      // Might be DD-MM-YYYY
      [day, month, year] = parts;
   }
   const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
   const mIndex = parseInt(month, 10) - 1;
   if (mIndex < 0 || mIndex > 11) return dateStr;
   return `${parseInt(day, 10)} ${months[mIndex]} ${year}`;
};

export default function Step4ReviewWorkspace({
  template,
  employeeData,
  parameters,
  onSaveContractToDb
}: {
  template: TemplateData | null;
  employeeData: EmployeeDataOverride | null;
  parameters: Record<string, string>;
  onSaveContractToDb: (data: any) => Promise<void>;
}) {
  const [isCheckingCompliance, setIsCheckingCompliance] = useState(false);
  const [complianceReport, setComplianceReport] = useState<any | null>(null);
  const [complianceError, setComplianceError] = useState<string | null>(null);
  
  const [isSaving, setIsSaving] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showFinalizeConfirm, setShowFinalizeConfirm] = useState(false);
  
  // Due Diligence Modal State
  const [showDueDiligenceModal, setShowDueDiligenceModal] = useState(false);
  const [uploadedPdfUrl, setUploadedPdfUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [previewHtml, setPreviewHtml] = useState("");
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Background prepare HTML for PDF conversion & due diligence reading
  useEffect(() => {
    const updatePreview = async () => {
      if (!template || !template.docxBase64) return;
      try {
        const binaryString = window.atob(template.docxBase64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        
        const zip = new PizZip(bytes.buffer);
        
        const templateData: any = { ...parameters };
        if (employeeData) {
           if (!templateData["nama"] && !templateData["nama_karyawan"]) templateData["nama_karyawan"] = employeeData.name;
           if (!templateData["nik"]) templateData["nik"] = employeeData.nik;
           if (!templateData["alamat"]) templateData["alamat"] = employeeData.address;
           if (!templateData["jenis_kelamin"]) templateData["jenis_kelamin"] = employeeData.gender;
           // Format Tanggal Lahir
           const formattedDOB = formatToIndonesianDate(employeeData.dateOfBirth);
           templateData["tanggal_lahir"] = formattedDOB;
           templateData["tgl_lahir"] = formattedDOB;
           templateData["ktpTtl"] = `${employeeData.placeOfBirth}, ${formattedDOB}`;
        }

        let generatedZip;
        try {
           const doc = new Docxtemplater(zip, {
             paragraphLoop: true,
             linebreaks: true,
             delimiters: { start: '{{', end: '}}' }
           });
           doc.render(templateData);
           generatedZip = doc.getZip();
        } catch (e) {
           Object.keys(zip.files).forEach(fileName => {
              if (fileName.endsWith(".xml") && zip.files[fileName] && !zip.files[fileName].dir) {
                 let xmlString = zip.file(fileName)?.asText() || "";
                 Object.keys(templateData).forEach(key => {
                    const val = templateData[key] || "";
                    const targetStr = "{{" + key + "}}";
                    const pattern = targetStr.split('').map((c: string) => c.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')).join('(<[^>]+>)*');
                    const regex = new RegExp(pattern, "gi");
                    xmlString = xmlString.replace(regex, val);
                 });
                 zip.file(fileName, xmlString);
              }
           });
           generatedZip = zip;
        }

        const outBuffer = generatedZip.generate({ type: "arraybuffer" });
        const mammoth = await import("mammoth");
        const result = await mammoth.convertToHtml({ arrayBuffer: outBuffer });
        setPreviewHtml(result.value || "");
      } catch(e) {
        console.error("Mammoth error", e);
      }
    };
    updatePreview();
  }, [parameters, template, employeeData]);

  // Download DOCX
  const handleDownloadDocxDocument = () => {
    if (!template || !template.isDocx) return;
    try {
      const b64 = template.docxBase64;
      const binaryString = window.atob(b64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      const zip = new PizZip(bytes.buffer);
      let doc;
      const templateData: any = { ...parameters };
      
      if (employeeData) {
         if (!templateData["nama"] && !templateData["nama_karyawan"]) templateData["nama_karyawan"] = employeeData.name;
         if (!templateData["nik"]) templateData["nik"] = employeeData.nik;
         if (!templateData["alamat"]) templateData["alamat"] = employeeData.address;
         if (!templateData["jenis_kelamin"]) templateData["jenis_kelamin"] = employeeData.gender;
         // Format Tanggal Lahir
         const formattedDOB = formatToIndonesianDate(employeeData.dateOfBirth);
         templateData["tanggal_lahir"] = formattedDOB;
         templateData["tgl_lahir"] = formattedDOB;
         templateData["ktpTtl"] = `${employeeData.placeOfBirth}, ${formattedDOB}`;
      }

      try {
        doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true, delimiters: { start: '{{', end: '}}' } });
        doc.render(templateData);
      } catch (error: any) {
        Object.keys(zip.files).forEach(fileName => {
           if (fileName.endsWith(".xml") && zip.files[fileName] && !zip.files[fileName].dir) {
              let xmlString = zip.file(fileName)?.asText() || "";
              Object.keys(templateData).forEach(key => {
                 const val = templateData[key] || "";
                 const targetStr = "{{" + key + "}}";
                 const pattern = targetStr.split('').map(c => c.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')).join('(<[^>]+>)*');
                 const regex = new RegExp(pattern, "g");
                 xmlString = xmlString.replace(regex, val);
              });
              zip.file(fileName, xmlString);
           }
        });
        
        const fallbackOut = zip.generate({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
        const url = URL.createObjectURL(fallbackOut);
        const a = document.createElement("a");
        a.href = url;
        const fallbackDocName = employeeData?.name ? `Kontrak_Kerja_${employeeData.name.replace(/\s+/g,"_")}` : "Kontrak_Kerja";
        a.download = `[Fallback]_${fallbackDocName}.docx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return;
      }
      
      const out = doc.getZip().generate({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
      const url = URL.createObjectURL(out);
      const a = document.createElement("a");
      a.href = url;
      const docName = employeeData?.name ? `Kontrak_Kerja_${employeeData.name.replace(/\s+/g,"_")}` : "Kontrak_Kerja";
      a.download = `${docName}.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
       console.error("Docx error:", error);
       alert("Gagal memproses dokumen Word.");
    }
  };

  // Download PDF Conversion
  const handleDownloadPdfDocument = () => {
    if (!previewHtml) {
        alert("Dokumen sedang dipersiapkan, silakan tunggu sebentar.");
        return;
    }
    setIsGeneratingPdf(true);
    const container = document.createElement("div");
    container.innerHTML = previewHtml;
    // apply basic styling to the parsed HTML, inject a style tag so html2pdf can read it
    const style = document.createElement("style");
    style.innerHTML = `
      body { font-family: "Times New Roman", serif; font-size: 14px; line-height: 1.5; color: black; padding: 20px 40px; text-align: justify; }
      h1, h2, h3 { text-align: center; margin-bottom: 20px; }
      p { margin-bottom: 10px; }
    `;
    container.insertBefore(style, container.firstChild);
    
    const docName = employeeData?.name ? `Kontrak_Kerja_${employeeData.name.replace(/\s+/g,"_")}` : "Kontrak_Kerja";
    const opt = {
      margin:       0.5,
      filename:     `${docName}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2 },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(container).save().then(() => {
        setIsGeneratingPdf(false);
        setShowDownloadModal(false);
    }).catch((err: any) => {
        console.error("PDF generation error", err);
        alert("Gagal menghasilkan PDF.");
        setIsGeneratingPdf(false);
    });
  };

  // File Upload for DOCX Due Diligence
  const handleDocxUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || file.name.endsWith(".docx"))) {
         const url = URL.createObjectURL(file);
         setUploadedPdfUrl(url); // We still use this state purely to track if file exists visually
         
         // Extract text for AI
         try {
             const arrayBuffer = await file.arrayBuffer();
             const mammoth = await import("mammoth");
             const result = await mammoth.extractRawText({ arrayBuffer });
             setPreviewHtml(result.value || "");
         } catch(e) {
             console.error("Mammoth extract error during upload", e);
             alert("Gagal membaca isi dokumen DOCX.");
         }
      } else if (file) {
         alert("Silakan unggah dokumen dalam format MS Word (.DOCX).");
      }
  };

  const clearUploadedPdf = () => {
      if (uploadedPdfUrl) URL.revokeObjectURL(uploadedPdfUrl);
      setUploadedPdfUrl(null);
      setComplianceReport(null);
      setComplianceError(null);
  };

  const handleAIComplianceCheck = async () => {
     if (!uploadedPdfUrl) {
         alert("Silakan unggah file PDF kontrak terlebih dahulu untuk diuji.");
         return;
     }

     setIsCheckingCompliance(true);
     setComplianceError(null);
     setComplianceReport(null);
     
     try {
        const payloadParams = Object.keys(parameters).map(k => `${k}: ${parameters[k]}`).join(", ");
            const contractRawText = previewHtml.replace(/<[^>]+>/g, ""); // Either mammoth html converted or direct raw text
            
            const response = await fetch("/api/contracts/compliance", {
               method: "POST",
               headers: { "Content-Type": "application/json" },
               body: JSON.stringify({
                  rawText: `Isi Kontrak Spesifik:\n${contractRawText.substring(0, 10000)}...\n\nParameter Input:\n${payloadParams}`,
              jenisKontrak: parameters["jenis_kontrak"] || parameters["tipe_kontrak"] || "PKWT",
              jangkaWaktu: parameters["jangka_waktu_angka"] ? `${parameters["jangka_waktu_angka"]} Bulan` : "12 Bulan",
              tglMulai: parameters["tanggal_mulai"] || parameters["start_date"] || parameters["tanggal_dimulai_kontrak"],
              tglSelesai: parameters["tanggal_selesai"] || parameters["end_date"] || parameters["tanggal_berakhir_kontrak"],
              gajiDiberikan: String(parameters["gaji"] || parameters["upah"] || "0").replace(/\D/g, ""),
              lokasiKerja: parameters["lokasi_kerja"] || parameters["penempatan"],
              hariKerjaInput: parameters["hari_kerja"] || parameters["jadwal_kerja"],
              hariOffInput: parameters["hari_off"] || parameters["hari_libur"],
              jenisRoster: parameters["tipe_roster"] || parameters["roster"],
              jamKerjaDurasi: parameters["jam_kerja"] || parameters["durasi_kerja"],
              istirahatDurasi: parameters["durasi_istirahat"] || parameters["istirahat"],
              jabatanPekerja: parameters["jabatan"] || parameters["posisi"],
              grade: parameters["grade"] || parameters["golongan"]
           })
        });

        if (!response.ok) {
           throw new Error("Gagal melakukan pengecekan kepatuhan (Pastikan API Key terkonfigurasi di server).");
        }

        const report = await response.json();
        setComplianceReport(report);
      } catch (err: any) {
        console.error(err);
        setComplianceError(err.message || "Gagal menghubungi AI Legal Assistant.");
      } finally {
        setIsCheckingCompliance(false);
      }
  };

  const executeSimpanStateFinal = async () => {
     if (!employeeData || !employeeData.nik) {
        alert("Pilih karyawan terlebih dahulu pada Langkah 2.");
        return;
     }

     setIsSaving(true);
     
     const toYMD = (indoStr: string) => {
        if (!indoStr) return "";
        const INDO_MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        const parts = indoStr.split(' ');
        if (parts.length === 3) {
           const d = parts[0].padStart(2, '0');
           const mIdx = INDO_MONTHS.findIndex(m => m.toLowerCase() === parts[1].toLowerCase());
           if (mIdx !== -1) {
              const m = (mIdx + 1).toString().padStart(2, '0');
              return `${parts[2]}-${m}-${d}`;
           }
        }
        return indoStr; // Fallback
     };
     
     const getParam = (searchTokens: string[], fallback: string = "") => {
         const foundKey = Object.keys(parameters).find(k => {
             const lower = k.toLowerCase().replace(/[^a-z0-9]/g, '');
             return searchTokens.some(token => lower.includes(token));
         });
         return foundKey ? parameters[foundKey] : fallback;
     };

     const rawStart = getParam(['tanggalmulai', 'startdate', 'tanggaldimulaikontrak', 'tanggaldimulai'], new Date().toISOString().split("T")[0]);
     const rawEnd = getParam(['tanggalselesai', 'enddate', 'tanggalberakhirkontrak', 'tanggalberakhir'], "Permanen");

     const payload = {
        employeeNik: employeeData.nik,
        employeeName: employeeData.name,
        companyName: getParam(['namaperusahaan', 'company'], "PT Perusahaan"),
        position: getParam(['jabatan', 'posisi'], "Karyawan"),
        department: getParam(['divisi', 'departemen', 'departmen'], "Umum"),
        startDate: toYMD(rawStart),
        endDate: rawEnd === "Permanen" ? "Permanen" : toYMD(rawEnd),
        durationMonths: parseInt(getParam(['jangkawaktuangka'], "12")) || 12,
        salary: parseInt(String(getParam(['gaji', 'upah'], "0")).replace(/\D/g, "")) || 0,
        notes: `Dibuat via AI Workspace. Template: ${template?.name}`
     };
     
     await onSaveContractToDb(payload);
     setIsSaving(false);
     setShowFinalizeConfirm(false);
  };

  if (!template || !employeeData) {
     return null;
  }

  return (
    <div className="bg-[#0B0D12] border border-[#1f232b] rounded-3xl p-8 relative overflow-hidden shadow-2xl">
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="text-center mb-10 relative z-10">
         <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-xs font-mono uppercase tracking-widest mb-4">
            <FileCheck className="w-4 h-4" /> Final Step
         </div>
         <h3 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-slate-400 font-sans tracking-tight">
            Contract Workspace
         </h3>
         <p className="text-sm text-slate-400 mt-3 max-w-lg mx-auto">
            Resolusi dokumen. Unduh format dokumen final Anda, unggah kembali untuk audit Due Diligence AI, dan finalisasi penguncian kontrak ke sistem.
         </p>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* 1. Unduh Dokumen */}
            <div 
               onClick={() => handleDownloadDocxDocument()}
               className="bg-[#161922] border border-[#2b303b] hover:border-indigo-500/50 hover:shadow-[0_0_30px_rgba(79,70,229,0.15)] rounded-2xl p-6 cursor-pointer group transition-all"
            >
               <div className="bg-indigo-500/10 w-14 h-14 rounded-xl flex items-center justify-center mb-5 group-hover:bg-indigo-500/20 transition-all">
                  <Download className="w-7 h-7 text-indigo-400" />
               </div>
               <h4 className="text-lg font-bold text-white mb-2 tracking-wide font-sans">1. Unduh Dokumen</h4>
               <p className="text-xs text-slate-400 leading-relaxed">
                  Konversi dan simpan salinan draf resmi perjanjian kerja yang telah terisi lengkap dalam wujud file PDF atau MS Word resmi.
               </p>
            </div>

            {/* 2. Due Diligence (AI) */}
            <div 
               onClick={() => setShowDueDiligenceModal(true)}
               className="bg-[#161922] border border-[#2b303b] hover:border-cyan-500/50 hover:shadow-[0_0_30px_rgba(6,182,212,0.15)] rounded-2xl p-6 cursor-pointer group transition-all"
            >
               <div className="bg-cyan-500/10 w-14 h-14 rounded-xl flex items-center justify-center mb-5 group-hover:bg-cyan-500/20 transition-all">
                  <BrainCircuit className="w-7 h-7 text-cyan-400" />
               </div>
               <h4 className="text-lg font-bold text-white mb-2 tracking-wide font-sans">2. Due Diligence (AI)</h4>
               <p className="text-xs text-slate-400 leading-relaxed">
                  Buka konsol uji tuntas AI. Anda perlu mengunggah ulang file PDF kontrak ke dalam sistem untuk dipindai kelemahannya.
               </p>
            </div>

            {/* 3. Finalisasi Database */}
            <button 
               onClick={() => setShowFinalizeConfirm(true)}
               disabled={isSaving}
               className="bg-[#161922] border border-[#2b303b] hover:border-emerald-500/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.15)] rounded-2xl p-6 text-left group transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
               <div className="bg-emerald-500/10 w-14 h-14 rounded-xl flex items-center justify-center mb-5 group-hover:bg-emerald-500/20 transition-all">
                  {isSaving ? <RefreshCw className="w-7 h-7 text-emerald-400 animate-spin" /> : <Save className="w-7 h-7 text-emerald-400" />}
               </div>
               <h4 className="text-lg font-bold text-white mb-2 tracking-wide font-sans">3. Finalisasi Database</h4>
               <p className="text-xs text-slate-400 leading-relaxed">
                  Amankan jejak digital dan simpan permanen ke vault sistem. Data karyawan beserta masa berlakunya akan terkunci.
               </p>
            </button>
      </div>

      {/* MODALS */}

      {/* 1. Unduh Dokumen Modal */}
      {showDownloadModal && (
         <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#161618] border border-slate-700/60 shadow-2xl rounded-2xl w-full max-w-sm flex flex-col p-8 text-center animate-in fade-in zoom-in duration-200">
               <Download className="w-12 h-12 text-indigo-400 mx-auto mb-5" />
               <h3 className="text-xl font-black text-white mb-2 font-sans tracking-tight">Eksport Draft Berjalan</h3>
               <p className="text-xs text-slate-400 mb-8 leading-relaxed">Silakan pilih format ekstensi standar dokumen yang Anda harapkan.</p>
               
               <div className="space-y-4">
                  <button 
                     onClick={handleDownloadPdfDocument}
                     disabled={isGeneratingPdf}
                     className="w-full bg-red-600/90 hover:bg-red-500 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition-colors shadow-lg shadow-red-900/40 flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                     {isGeneratingPdf ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                     Download PDF File
                  </button>
                  <button 
                     onClick={() => {
                        handleDownloadDocxDocument();
                        setShowDownloadModal(false);
                     }}
                     className="w-full bg-blue-600/90 hover:bg-blue-500 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition-colors shadow-lg shadow-blue-900/40 flex items-center justify-center gap-2"
                  >
                     <FileText className="w-4 h-4" />
                     Download MS Word (.DOCX)
                  </button>
                  <button 
                     onClick={() => setShowDownloadModal(false)}
                     className="w-full mt-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3 px-4 rounded-xl text-xs transition-colors"
                  >
                     Batal / Kembali
                  </button>
               </div>
            </div>
         </div>
      )}

      {/* 2. Due Diligence (AI) Modal */}
      {showDueDiligenceModal && (
         <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 sm:p-6">
            <div className="bg-[#0B0D12] border border-slate-800 shadow-2xl rounded-2xl w-full max-w-7xl h-[90vh] flex flex-col animate-in fade-in zoom-in duration-200 overflow-hidden">
               {/* Modal Header */}
               <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/30">
                  <div className="flex items-center gap-3">
                     <div className="bg-cyan-500/20 p-2 rounded-lg">
                        <BrainCircuit className="w-5 h-5 text-cyan-400" />
                     </div>
                     <h3 className="font-bold text-slate-200 font-sans tracking-wide">
                        AI Contract Due Diligence
                     </h3>
                  </div>
                  <button onClick={() => setShowDueDiligenceModal(false)} className="text-slate-400 hover:text-white transition-colors">
                     <X className="w-6 h-6" />
                  </button>
               </div>

               {/* Modal Body */}
               <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#0a0a0c]">
                  {/* Left Side: Upload Dropzone */}
                  <div className="w-full lg:w-[350px] border-r border-slate-800 flex flex-col overflow-hidden relative shrink-0">
                     {!uploadedPdfUrl ? (
                           <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-900/20 border-2 border-dashed border-slate-800 m-6 rounded-2xl hover:border-cyan-500/50 transition-colors">
                            <UploadCloud className="w-12 h-12 text-cyan-500/40 mb-4" />
                            <h3 className="text-base font-bold text-white mb-2 font-sans text-center">Unggah Kontrak Final (DOCX)</h3>
                            <p className="text-[10px] text-slate-400 max-w-xs text-center mb-6 leading-relaxed">
                               Pilih file MS Word yang telah digenerate pada langkah "Unduh Dokumen" sebelumnya.
                            </p>
                            <input 
                               type="file" 
                               accept="application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx"
                               className="hidden" 
                               ref={fileInputRef}
                               onChange={handleDocxUpload}
                            />
                            <button 
                               onClick={() => fileInputRef.current?.click()}
                               className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs transition-colors shadow-lg shadow-cyan-900/40"
                            >
                               Pilih File DOCX
                            </button>
                         </div>
                     ) : (
                         <div className="flex-1 flex flex-col items-center justify-center relative h-[100%] bg-[#0B0D12]">
                            <div className="absolute top-0 w-full bg-[#111827] px-4 py-2 border-b border-slate-800 flex items-center justify-between z-10 shrink-0">
                               <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest truncate">
                                   <FileText className="w-3 h-3 text-cyan-400" /> DOCX Terunggah
                               </div>
                               <button onClick={clearUploadedPdf} className="text-[10px] text-rose-400 hover:text-rose-300 underline font-mono shrink-0 ml-2">
                                   Hapus / Ganti
                               </button>
                            </div>
                            <CheckCircle className="w-16 h-16 text-cyan-500/50 mb-6" />
                            <h2 className="text-lg font-bold text-slate-200">Siap Dianalisis</h2>
                            <p className="text-xs text-slate-400 mt-2 text-center px-4">Teks telah dieksekusi. Klik 'Jalankan Due Diligence AI' di samping.</p>
                         </div>
                     )}
                  </div>

                  {/* Right Side: AI Console */}
                  <div className="flex-1 flex flex-col bg-[#0B0D12] overflow-hidden">
                     <div className="p-5 border-b border-slate-800 shrink-0 flex items-center justify-between gap-4">
                        <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
                           Audit kelengkapan pasal perjanjian, hukum ketenagakerjaan, serta typo secara otomatis menggunakan AI Legal Assistant.
                        </p>
                        <button
                           onClick={handleAIComplianceCheck}
                           disabled={isCheckingCompliance || !uploadedPdfUrl}
                           className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-3 px-6 rounded-xl text-sm transition-colors shadow-[0_0_20px_rgba(79,70,229,0.3)] flex items-center gap-2 shrink-0"
                        >
                           {isCheckingCompliance ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                           Jalankan Due Diligence AI
                        </button>
                     </div>

                     <div className="flex-1 overflow-y-auto p-5 custom-scrollbar bg-slate-900/10">
                        <h4 className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold mb-4 flex items-center gap-2">
                           <BrainCircuit className="w-3 h-3" /> AI Legal Due Diligence
                        </h4>
                        
                        {!complianceReport && !complianceError && !isCheckingCompliance && (
                           <div className="text-slate-600 flex flex-col items-center justify-center py-10 gap-3 border border-dashed border-slate-800 rounded-xl">
                              <BrainCircuit className="w-8 h-8 opacity-20" />
                              <p className="text-xs text-center px-4">Siap untuk membedah dokumen hukum.</p>
                           </div>
                        )}

                        {isCheckingCompliance && (
                           <div className="text-indigo-400 font-mono text-xs flex flex-col items-center justify-center py-10 gap-4">
                              <RefreshCw className="w-6 h-6 animate-spin" />
                              <span className="animate-pulse">Menjalankan Legal Matrix...</span>
                           </div>
                        )}

                        {complianceError && (
                           <div className="text-rose-400 bg-rose-500/10 p-4 rounded-xl border border-rose-500/20 text-xs font-mono">
                              [SYS_ERROR]: {complianceError}
                           </div>
                        )}

                        {complianceReport && !isCheckingCompliance && (
                           <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-300">
                               <div className={`p-4 rounded-xl border ${complianceReport.status === 'Sesuai' ? 'bg-emerald-900/20 border-emerald-500/30' : complianceReport.status === 'Sesuai Bersyarat' ? 'bg-amber-900/20 border-amber-500/30' : 'bg-rose-900/20 border-rose-500/30'}`}>
                                 <div className={`inline-flex px-2 py-1 rounded text-[10px] font-bold font-mono tracking-wider mb-3 ${complianceReport.status === 'Sesuai' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                                   STATUS: {complianceReport.status || 'SELESAI'} [SKOR: {complianceReport.complianceScore || 0}]
                                 </div>
                                 <p className="text-sm font-sans font-medium text-slate-200 leading-relaxed">
                                    {complianceReport.summary || "Telah diaudit."}
                                 </p>
                              </div>
                              
                              {complianceReport.checks && complianceReport.checks.length > 0 && (
                                 <div className="space-y-4">
                                    {complianceReport.checks.map((check: any, idx: number) => (
                                        <div key={idx} className="bg-[#121214] border border-slate-800 p-4 rounded-xl shadow-inner text-xs">
                                          <div className="flex items-start justify-between mb-2">
                                             <h5 className="font-bold text-slate-300">{check.category}</h5>
                                             <span className={`px-2 py-0.5 rounded font-bold uppercase text-[9px] ${check.status === 'PASS' ? 'bg-emerald-500/20 text-emerald-400' : check.status === 'WARNING' ? 'bg-amber-500/20 text-amber-400' : 'bg-rose-500/20 text-rose-400'}`}>
                                                {check.status}
                                             </span>
                                          </div>
                                          <p className="text-slate-400 leading-relaxed mb-2">{check.explanation}</p>
                                          {check.recommendation && (
                                             <p className="text-cyan-400/80 leading-relaxed border-t border-slate-800/80 pt-2"><span className="font-bold text-cyan-400">Saran: </span>{check.recommendation}</p>
                                          )}
                                        </div>
                                    ))}
                                 </div>
                              )}
                           </div>
                        )}
                     </div>
                  </div>
               </div>
            </div>
         </div>
      )}

      {/* 3. Finalisasi Database Modal */}
      {showFinalizeConfirm && (
         <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#161618] border border-slate-700/60 shadow-2xl rounded-2xl w-full max-w-md flex flex-col p-6 animate-in fade-in zoom-in duration-200">
               <div className="flex items-center gap-4 mb-5">
                  <div className="bg-emerald-500/20 p-4 rounded-full">
                     <Save className="w-8 h-8 text-emerald-400" />
                  </div>
                  <div>
                     <h3 className="text-xl font-bold text-white tracking-tight">Konfirmasi Finalisasi</h3>
                     <p className="text-[10px] uppercase font-mono text-emerald-400/80 tracking-wider">Simpan Ke Vault Perusahaan</p>
                  </div>
               </div>
               
               <p className="text-sm text-slate-400 leading-relaxed mb-8">
                  Apakah Anda yakin dokumen untuk <span className="font-bold text-slate-200 underline">{employeeData.name}</span> sudah benar? Anda tidak dapat merubah histori pembuatan kontrak ini setelah difinalisasi. Pastikan Anda telah melakukan Audit Hukum dan mengecek Pratinjau Draft secara saksama.
               </p>

               <div className="flex gap-3 justify-end mt-2">
                  <button 
                     onClick={() => setShowFinalizeConfirm(false)}
                     className="px-5 py-3 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                  >
                     Batal
                  </button>
                  <button 
                     onClick={executeSimpanStateFinal}
                     disabled={isSaving}
                     className="px-6 py-3 rounded-xl text-sm font-bold bg-emerald-600 text-white hover:bg-emerald-500 transition-colors shadow-[0_4px_20px_rgba(16,185,129,0.4)] flex items-center gap-2"
                  >
                     {isSaving && <RefreshCw className="w-4 h-4 animate-spin" />}
                     Ya, Finalisasi & Simpan
                  </button>
               </div>
            </div>
         </div>
      )}
    </div>
  );
}
