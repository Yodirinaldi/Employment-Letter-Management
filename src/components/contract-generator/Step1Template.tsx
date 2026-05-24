import React, { useState } from "react";
import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";
import { FileText, Upload, Sparkles, CheckCircle2 } from "lucide-react";

export interface TemplateData {
  name: string;
  isDocx: boolean;
  docxBase64: string;
  content: string;
  mappings: string[];
}

export default function Step1Template({ 
  onTemplateSelected 
}: { 
  onTemplateSelected: (tpl: TemplateData) => void 
}) {
  const [loading, setLoading] = useState(false);

  const handleDocxUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.docx')) {
      alert("Hanya file .docx yang didukung penuh untuk saat ini.");
      return;
    }

    setLoading(true);
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const arrayBuffer = evt.target?.result as ArrayBuffer;
        
        const base64Reader = new FileReader();
        base64Reader.onload = (bEvt) => {
           const b64Full = bEvt.target?.result as string; 
           const parts = b64Full.split(',');
           const b64 = parts[parts.length - 1];
           
           const zip = new PizZip(arrayBuffer);
           let doc;
           let text = "";
           try {
             doc = new Docxtemplater(zip, {
                paragraphLoop: true,
                linebreaks: true,
                delimiters: { start: '{{', end: '}}' }
             });
             text = doc.getFullText();
           } catch (error: any) {
             console.warn("Docxtemplater init error, falling back to raw XML parsing:", error);
             // Fallback to naive XML parsing if Docxtemplater fails due to unclosed tags
             try {
                const xml = zip.file("word/document.xml")?.asText() || "";
                text = xml.replace(/<[^>]+>/g, "");
             } catch(e) {
                console.error("Fallback parsing failed", e);
             }
           }
           
           const matches = [...text.matchAll(/\{\{([^{}]+)\}\}/g)];
           const placeholders = Array.from(new Set(matches.map(m => m[1].trim())))
             .filter(p => !p.startsWith('/') && !p.startsWith('#'));

           onTemplateSelected({
             name: file.name.replace(".docx", ""),
             isDocx: true,
             docxBase64: b64,
             content: text.substring(0, 500) + '... (Isi disembunyikan untuk format DOCX)',
             mappings: placeholders
           });
           setLoading(false);
        };
        base64Reader.readAsDataURL(file);
      } catch (err) {
        console.error(err);
        alert("Gagal membaca file .docx.");
        setLoading(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="bg-[#121214] border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
      <div className="border-b border-slate-800 pb-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-400" />
          Langkah 1: Pilih Template PKWT / PKWTT
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Unggah template dalam format MS Word (.docx) yang memiliki placeholder seperti <code>{`{{nama_karyawan}}`}</code>.
        </p>
      </div>

      <div className="pt-2">
        <label className="w-full bg-[#0F0F11] hover:bg-[#1A1A1C] border-2 border-dashed border-indigo-500/30 hover:border-indigo-500/60 rounded-2xl p-8 text-sm font-sans text-slate-300 cursor-pointer transition-all flex flex-col items-center justify-center gap-3">
          {loading ? (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-400"></div>
          ) : (
            <>
              <Upload className="w-8 h-8 text-indigo-400/80 mb-2" />
              <span className="font-semibold text-indigo-200">Klik untuk mencari file .docx (Template Perusahaan)</span>
              <span className="text-xs text-slate-500 font-mono">Format yang didukung: Microsoft Word (.docx)</span>
            </>
          )}
          <input 
            type="file" 
            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleDocxUpload}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}
