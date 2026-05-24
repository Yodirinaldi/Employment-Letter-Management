/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { Upload, Sparkles, Check, AlertTriangle, Eye, RefreshCw } from "lucide-react";
import { Employee } from "../types";

interface KTPScannerProps {
  onScanComplete: (data: Partial<Employee>) => void;
  onDuplicateFound: (employee: Employee) => void;
  onClearDuplicate: () => void;
}

export default function KTPScanner({ onScanComplete, onDuplicateFound, onClearDuplicate }: KTPScannerProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileType, setFileType] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<Partial<Employee> | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Convert File to Base64
  const processFile = (file: File) => {
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      setErrorMsg("Harap pilih file gambar (JPG, PNG, atau WEBP) atau dokumen PDF KTP.");
      return;
    }
    
    setErrorMsg(null);
    setScanResult(null);
    onClearDuplicate();
    
    setFileType(file.type);
    setFileName(file.name);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  // Trigger Gemini API OCR on Server
  const startScanning = async () => {
    if (!imagePreview) return;
    
    setIsScanning(true);
    setErrorMsg(null);
    onClearDuplicate();
    
    try {
      const response = await fetch("/api/ktp/ocr", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          base64Data: imagePreview,
          mimeType: fileType || "image/jpeg"
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Gagal memproses gambar.");
      }
      
      // Successfully scanned, now verify if NIK already exists to prevent duplication
      if (data.nik) {
        const checkRes = await fetch(`/api/employees/check/${data.nik}`);
        const checkData = await checkRes.json();
        
        if (checkData.exists) {
          onDuplicateFound(checkData.employee);
          setScanResult(null);
          setIsScanning(false);
          return;
        }
      }
      
      setScanResult(data);
      onScanComplete(data);
      
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Gagal memindai KTP. Pastikan gambar tajam dan pencahayaan terang.");
    } finally {
      setIsScanning(false);
    }
  };

  const resetScanner = () => {
    setImagePreview(null);
    setFileType("");
    setFileName("");
    setScanResult(null);
    setErrorMsg(null);
    onClearDuplicate();
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="bg-[#161618] rounded-3xl border border-slate-800 p-6 shadow-md relative overflow-hidden" id="ktp_scanner_container">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-sans font-bold tracking-tight text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
          Pindai KTP Menggunakan AI
        </h3>
        {imagePreview && (
          <button 
            onClick={resetScanner} 
            className="text-xs font-mono font-medium text-slate-400 hover:text-red-400 transition-colors flex items-center gap-1 cursor-pointer"
            id="btn_reset_scanner"
          >
            <RefreshCw className="w-3 h-3" />
            Mulai Ulang
          </button>
        )}
      </div>

      {!imagePreview ? (
        <div 
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-700 hover:border-indigo-505 hover:border-indigo-500 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all bg-[#0F0F11]/40 hover:bg-[#0F0F11]/90 group"
          id="dropzone_ktp"
        >
          <div className="w-14 h-14 bg-indigo-500/10 text-indigo-455 text-indigo-400 rounded-full flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-300">
            <Upload className="w-6 h-6" />
          </div>
          <p className="font-semibold text-sm text-slate-250">Tarik & lepas foto KTP atau PDF di sini</p>
          <p className="text-xs text-slate-500 mt-1">atau klik untuk menelusuri folder (JPG, PNG, PDF)</p>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*,application/pdf" 
            className="hidden" 
          />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Image Preview Panel */}
          <div className="relative rounded-2xl overflow-hidden bg-[#0F0F11] aspect-[1.58] w-full flex items-center justify-center border border-slate-800">
            {fileType === "application/pdf" ? (
              <div className="flex flex-col items-center justify-center p-6 text-center gap-3 w-full h-full bg-[#0F0F11]">
                <div className="w-16 h-16 bg-red-550/10 text-red-400 border border-red-500/20 rounded-2xl flex items-center justify-center shadow-lg animate-pulse">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-200 truncate max-w-[180px] px-2" title={fileName}>
                    {fileName || "Dokumen KTP.pdf"}
                  </p>
                  <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Dokumen KTP (PDF)</p>
                </div>
              </div>
            ) : (
              <img 
                src={imagePreview} 
                alt="KTP Preview" 
                className="max-h-full max-w-full object-contain"
                referrerPolicy="no-referrer"
              />
            )}
            {isScanning && (
              <div className="absolute inset-0 bg-[#0F0F11]/80 backdrop-blur-xs flex flex-col items-center justify-center">
                <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                <div className="text-white text-xs font-mono font-medium tracking-wide">AI Menganalisis KTP...</div>
              </div>
            )}
          </div>

          {/* Action or Result Panel */}
          <div className="flex flex-col justify-between">
            {!scanResult && !isScanning && !errorMsg ? (
              <div className="flex-1 flex flex-col justify-center p-4">
                <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                  Foto KTP berhasil dimuat. Klik tombol di bawah ini untuk mengizinkan sistem AI mendeteksi digit **NIK**, **Nama**, **Alamat**, dan data lainnya secara otomatis dalam hitungan detik.
                </p>
                <button
                  type="button"
                  onClick={startScanning}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(37,150,190,0.25)]"
                  id="btn_start_ocr"
                >
                  <Sparkles className="w-4 h-4" />
                  Mulai Deteksi Otomatis
                </button>
              </div>
            ) : isScanning ? (
              <div className="flex-1 flex flex-col justify-center items-center p-4">
                <p className="text-xs font-mono text-indigo-400 animate-pulse text-center leading-loose">
                  Mengekstrak NIK (National ID)...
                  <br />
                  Menyelaraskan nama lengkap...
                  <br />
                  Mengisi form registrasi...
                </p>
              </div>
            ) : errorMsg ? (
              <div className="flex-1 flex flex-col justify-center p-4">
                <div className="bg-red-950/20 text-red-200 p-4 rounded-xl border border-red-900/50 flex items-start gap-3 mb-4 animate-fade-in">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
                  <div>
                    <p className="text-xs font-bold font-sans">Gagal Memindai Foto KTP</p>
                    <p className="text-xs mt-1 leading-relaxed text-red-350 text-red-300">{errorMsg}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={startScanning}
                  className="w-full bg-[#0F0F11] border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white font-medium py-2.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                  id="btn_retry_ocr"
                >
                  Coba Pindai Ulang
                </button>
              </div>
            ) : scanResult ? (
              <div className="flex-1 flex flex-col justify-center p-4">
                <div className="bg-emerald-950/25 text-emerald-200 p-4 rounded-xl border border-emerald-900/50 flex gap-3 mb-4 animate-fade-in">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0 border border-emerald-500/20">
                    <Check className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-sans text-emerald-300">AI Pendeteksian Selesai!</h4>
                    <p className="text-xs text-emerald-400/95 mt-1 leading-relaxed">
                      NIK <strong className="text-white font-mono">{scanResult.nik || "Tidak terbaca"}</strong> dan Nama <strong className="text-white">{scanResult.name || "Tidak terbaca"}</strong> berhasil terbaca otomatis. Silakan verifikasi form di sebelah kanan.
                    </p>
                  </div>
                </div>
                <div className="border border-slate-800 rounded-xl p-3 bg-[#0F0F11]/60 flex flex-col gap-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-mono text-[10px]">NIK terdeteksi:</span>
                    <span className="font-mono font-bold text-slate-200">{scanResult.nik || "-"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-mono text-[10px]">Nama terdeteksi:</span>
                    <span className="font-bold text-slate-100 truncate max-w-[150px]">{scanResult.name || "-"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-mono text-[10px]">Tanggal Lahir:</span>
                    <span className="text-slate-200 font-mono">{scanResult.dateOfBirth || "-"}</span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
