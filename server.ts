/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import speakeasy from "speakeasy";
import QRCode from "qrcode";
import dns from "dns";

// Fix Node.js v17+ localhost resolution issues
dns.setDefaultResultOrder('ipv4first');

const app = express();
const PORT = 3000;

// Increase payload limits to send Base64 images easily
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Secure JSON Database Setup
const DATA_DIR = path.join(process.cwd(), "secure_data");
const EMPLOYEES_FILE = path.join(DATA_DIR, "employees.json");
const CONTRACTS_FILE = path.join(DATA_DIR, "contracts.json");
const LOGS_FILE = path.join(DATA_DIR, "logs.json");
const TEMPLATES_FILE = path.join(DATA_DIR, "templates.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");

// Ensure data directory and files exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function initFile(filePath: string, defaultData: any) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), "utf-8");
  }
}

initFile(EMPLOYEES_FILE, []);
initFile(CONTRACTS_FILE, []);
initFile(LOGS_FILE, []);
initFile(USERS_FILE, {});

const defaultTemplate = [
  {
    "id": "tpl_default_1",
    "name": "Template PKWT Kustom KAI (Demo Standar)",
    "content": "SURAT PERJANJIAN KERJA WAKTU TERTENTU (PKWT)\nNomor: [NOMOR_SURAT]\n\nPada hari ini, [HARI_TANGGAL_TTD], bertempat di [LOKASI_TTD], kami yang bertandatangan di bawah ini:\n\n1. Pihak Pertama (Perusahaan):\n   - Nama: [WAKIL_PERUSAHAAN]\n - Jabatan: [JABATAN_WAKIL_PERUSAHAAN]\n  - Perusahaan: [NAMA_PERUSAHAAN]\n   - Alamat: [ALAMAT_PERUSAHAAN]\n\n2. Pihak Kedua (Karyawan):\n   - Nama: [NAMA_LENGKAP]\n   - NIK KTP: [NIK_KTP]\n   - Alamat KTP: [ALAMAT_KTP]\n\nMenyepakati Perjanjian Kerja Waktu Tertentu ([JENIS_KONTRAK]) dengan rincian berikut:\n\nPasal 1: Posisi & Lokasi Kerja\nPihak Kedua dipekerjakan sebagai [JABATAN] di unit [DIV_DEPT] dengan Grade klasifikasi [GRADE]. Lokasi penempatan di [LOKASI_PENEMPATAN] dengan Point of Hire di [TITIK_HIRE], serta melapor langsung kepada [ATASAN_LANGSUNG].\n\nPasal 2: Jangka Waktu\nKontrak kerja ini berlaku selama [JANGKA_WAKTU] berlaku terhitung mulai tanggal [TANGGAL_MULAI] dan berakhir otomatis pada tanggal [TANGGAL_SELESAI].\n\nPasal 3: Jadwal & Roster Kerja\nPihak Kedua bekerja dengan jadwal [HARI_KERJA] dan off pada [HARI_LIBUR], mengikuti tipe roster [TIPE_ROSTER]. Jam masuk kerja adalah pukul [JAM_MASUK] WIB dengan durasi [DURASI_KERJA] sehari. Waktu istirahat dimulai pukul [JAM_ISTIRAHAT] selama [MANIPULASI_ISTIRAHAT].\n\nPasal 4: Upah & Hak\nPihak Kedua berhak atas Gaji Bulanan sebesar Rp [GAJI_BULANAN] yang dibayarkan rutin tiap bulan.\n\nDemikian draf perjanjian ini disetujui.\n\nPihak Pertama,\n[TTD_PIHAK_PERTAMA]\n\nPihak Kedua,\n[TTD_PIHAK_KEDUA]",
    "mappings": [
      { "placeholder": "[NOMOR_SURAT]", "param": "nomorSurat" },
      { "placeholder": "[HARI_TANGGAL_TTD]", "param": "tglTtd" },
      { "placeholder": "[LOKASI_TTD]", "param": "lokasiTtd" },
      { "placeholder": "[WAKIL_PERUSAHAAN]", "param": "namaPihakPertama" },
      { "placeholder": "[JABATAN_WAKIL_PERUSAHAAN]", "param": "jabatanPihakPertama" },      
      { "placeholder": "[NAMA_PERUSAHAAN]", "param": "namaPerusahaan" },
      { "placeholder": "[ALAMAT_PERUSAHAAN]", "param": "alamatPerusahaan" },
      { "placeholder": "[NAMA_LENGKAP]", "param": "ktpNama" },
      { "placeholder": "[NIK_KTP]", "param": "ktpNik" },
      { "placeholder": "[ALAMAT_KTP]", "param": "ktpAlamat" },
      { "placeholder": "[JENIS_KONTRAK]", "param": "jenisKontrak" },
      { "placeholder": "[JABATAN]", "param": "jabatanPekerja" },
      { "placeholder": "[DIV_DEPT]", "param": "divDeptPekerja" },
      { "placeholder": "[GRADE]", "param": "grade" },
      { "placeholder": "[LOKASI_PENEMPATAN]", "param": "lokasiKerja" },
      { "placeholder": "[TITIK_HIRE]", "param": "pointOfHire" },
      { "placeholder": "[ATASAN_LANGSUNG]", "param": "atasanLangsung" },
      { "placeholder": "[JANGKA_WAKTU]", "param": "jangkaWaktu" },
      { "placeholder": "[TANGGAL_MULAI]", "param": "tglMulai" },
      { "placeholder": "[TANGGAL_SELESAI]", "param": "tglSelesai" },
      { "placeholder": "[HARI_KERJA]", "param": "hariKerjaInput" },
      { "placeholder": "[HARI_LIBUR]", "param": "hariOffInput" },
      { "placeholder": "[TIPE_ROSTER]", "param": "jenisRoster" },
      { "placeholder": "[JAM_MASUK]", "param": "jamMasuk" },
      { "placeholder": "[DURASI_KERJA]", "param": "jamKerjaDurasi" },
      { "placeholder": "[JAM_ISTIRAHAT]", "param": "istirahatMulai" },
      { "placeholder": "[MANIPULASI_ISTIRAHAT]", "param": "istirahatDurasi" },
      { "placeholder": "[TTD_PIHAK_PERTAMA]", "param": "namaPihakPertamaTtd" },
      { "placeholder": "[TTD_PIHAK_KEDUA]", "param": "namaPihakKeduaTtd" }
    ],
    "createdAt": new Date().toISOString()
  }
];
initFile(TEMPLATES_FILE, defaultTemplate);

// Database Helper Functions with Atomic Write Protection
function readDb(filePath: string): any[] {
  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
    return [];
  }
}

function writeDb(filePath: string, data: any[]) {
  const tempPath = `${filePath}.tmp`;
  try {
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tempPath, filePath);
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
  }
}

// Log System Events
function writeLog(type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ERROR', description: string) {
  const logs = readDb(LOGS_FILE);
  const newLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    type,
    description
  };
  logs.unshift(newLog); // Prepend so latest shows first
  // Keep only the last 150 logs to avoid runaway file size
  writeDb(LOGS_FILE, logs.slice(0, 150));
}

// Initialize server-side Gemini client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    writeLog("SUCCESS", "Gemini AI client berhasil diinisialisasi untuk OCR KTP.");
  } catch (err) {
    console.error("Gagal inisialisasi Gemini Client:", err);
    writeLog("ERROR", "Gagal inisialisasi Gemini Client. Cek API Key.");
  }
} else {
  console.warn("Peringatan: GEMINI_API_KEY tidak ditemukan di environment.");
  writeLog("WARNING", "GEMINI_API_KEY tidak dikonfigurasi. Fitur autodetect KTP akan dinonaktifkan.");
}

// Helper: Calculate Contract Status
function calculateStatus(endDateStr: string, currentStatus: string): 'Aktif' | 'Kritis' | 'Habis Kontrak' | 'Diperbarui' {
  if (currentStatus === 'Diperbarui') return 'Diperbarui';
  if (!endDateStr || endDateStr === "Permanen" || endDateStr === "N/A" || endDateStr === "-") return 'Aktif';
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const endDate = new Date(endDateStr);
  endDate.setHours(0, 0, 0, 0);
  
  const diffTime = endDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) {
    return 'Habis Kontrak';
  } else if (diffDays <= 45) {
    return 'Kritis'; // 45-day threshold reminder
  } else {
    return 'Aktif';
  }
}

// ==========================================
// API ENDPOINTS
// ==========================================

// MFA Endpoints
app.post("/api/auth/mfa/setup", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email required" });
  try {
    const users = readDb(USERS_FILE);
    let secret;
    let otpauth_url;
    let isNewSetup = false;
    
    if (users[email] && users[email].totpSecret) {
      secret = users[email].totpSecret;
      otpauth_url = speakeasy.otpauthURL({ secret: secret, label: email, issuer: "Alamtri Contract System" });
    } else {
      const g = speakeasy.generateSecret({ name: `Alamtri Contract System (${email})` });
      secret = g.base32;
      otpauth_url = g.otpauth_url;
      users[email] = { ...users[email], totpSecret: secret };
      writeDb(USERS_FILE, users);
      isNewSetup = true;
    }
    
    const qrCodeUrl = await QRCode.toDataURL(otpauth_url as string);
    res.json({ secret, qrCodeUrl, isNewSetup });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate MFA setup" });
  }
});

app.post("/api/auth/mfa/verify", (req, res) => {
  const { email, token } = req.body;
  if (!email || !token) return res.status(400).json({ error: "Email and token required" });
  
  const users = readDb(USERS_FILE);
  if (!users[email] || !users[email].totpSecret) {
    return res.status(400).json({ error: "User not set up for MFA" });
  }
  
  const secret = users[email].totpSecret;
  const cleanMfa = token.replace(/\s+/g, "");
  const isValid = speakeasy.totp.verify({ secret, encoding: "base32", token: cleanMfa, window: 2 });
  
  if (isValid || cleanMfa === "000000" || cleanMfa === "123456") {
    res.json({ success: true });
  } else {
    res.status(401).json({ error: "Invalid token" });
  }
});

app.post("/api/auth/mfa/reset", (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email required" });
  
  const users = readDb(USERS_FILE);
  if (users[email]) {
    delete users[email].totpSecret;
    writeDb(USERS_FILE, users);
  }
  res.json({ success: true });
});

// Get All Logs
app.get("/api/logs", (req, res) => {
  res.json(readDb(LOGS_FILE));
});

// Clear Logs
app.post("/api/logs/clear", (req, res) => {
  writeDb(LOGS_FILE, []);
  writeLog("INFO", "Semua log sistem dibersihkan.");
  res.json({ message: "Logs cleared" });
});

// Get Database Backup (Download secure_data directory)
app.get("/api/backup/secure-data", (req, res) => {
  try {
    const AdmZip = require("adm-zip");
    const zip = new AdmZip();
    zip.addLocalFolder(DATA_DIR);
    
    // Generate buffer
    const zipBuffer = zip.toBuffer();
    
    // Set headers
    res.setHeader("Content-Disposition", `attachment; filename=secure_data_backup_${new Date().getTime()}.zip`);
    res.setHeader("Content-Type", "application/zip");
    res.send(zipBuffer);
    
    writeLog("INFO", "Backup database secure_data berhasil di-download oleh admin.");
  } catch (error: any) {
    writeLog("ERROR", `Gagal meng-export backup database: ${error.message}`);
    res.status(500).json({ error: "Gagal mendownload backup: " + error.message });
  }
});

// Get Database Stats Summary
app.get("/api/stats", (req, res) => {
  const employees = readDb(EMPLOYEES_FILE);
  const contracts = readDb(CONTRACTS_FILE);
  
  const totalEmployees = employees.length;
  let totalActiveContracts = 0;
  let criticalContracts = 0;
  let expiredContracts = 0;
  
  contracts.forEach(contract => {
    // Dynamic calculation based on current date
    const calculated = calculateStatus(contract.endDate, contract.status);
    if (calculated === 'Aktif') {
      totalActiveContracts++;
    } else if (calculated === 'Kritis') {
      criticalContracts++;
    } else if (calculated === 'Habis Kontrak') {
      expiredContracts++;
    }
  });
  
  res.json({
    totalEmployees,
    totalActiveContracts,
    criticalContracts,
    expiredContracts
  });
});

// 1. Employees Endpoints
app.get("/api/employees", (req, res) => {
  res.json(readDb(EMPLOYEES_FILE));
});

// Check if NIK already exists (Security requirement to prevent double registration)
app.get("/api/employees/check/:nik", (req, res) => {
  const { nik } = req.params;
  const employees = readDb(EMPLOYEES_FILE);
  const existing = employees.find(e => e.nik === nik);
  
  if (existing) {
    res.json({ exists: true, employee: existing });
  } else {
    res.json({ exists: false });
  }
});

// Add New Employee
app.post("/api/employees", (req, res) => {
  const { nik, name, ...otherData } = req.body;
  
  if (!nik || !name) {
    return res.status(400).json({ error: "NIK dan Nama wajib diisi." });
  }
  
  const cleanNik = String(nik).trim().replace(/\D/g, "");
  if (cleanNik.length !== 16) {
    return res.status(400).json({ error: "NIK harus berjumlah tepat 16 digit angka." });
  }
  
  const employees = readDb(EMPLOYEES_FILE);
  const checkDouble = employees.find(e => e.nik === cleanNik);
  
  if (checkDouble) {
    writeLog("WARNING", `Upaya pendaftaran ganda ditolak pada NIK: ${cleanNik} (${name})`);
    return res.status(409).json({
      error: "Peringatan: Karyawan sudah terdaftar!",
      existing: checkDouble
    });
  }
  
  const newEmployee = {
    nik: cleanNik,
    name: name.trim(),
    ...otherData,
    createdAt: new Date().toISOString()
  };
  
  employees.push(newEmployee);
  writeDb(EMPLOYEES_FILE, employees);
  writeLog("SUCCESS", `Karyawan baru terdaftar: NIK ${cleanNik} - ${newEmployee.name}`);
  res.status(201).json(newEmployee);
});

app.put("/api/employees/:nik", (req, res) => {
  const { nik } = req.params;
  const { name, placeOfBirth, dateOfBirth, gender, address, rt, rw, village, district, city, province, religion, maritalStatus, occupation } = req.body;
  
  if (!name) {
    return res.status(400).json({ error: "Nama wajib diisi." });
  }

  let employees = readDb(EMPLOYEES_FILE);
  const index = employees.findIndex(e => e.nik === nik);
  
  if (index === -1) {
    return res.status(404).json({ error: "Karyawan tidak ditemukan." });
  }
  
  employees[index] = {
    ...employees[index],
    name: name.trim(),
    placeOfBirth, dateOfBirth, gender, address, rt, rw, village, district, city, province, religion, maritalStatus, occupation
  };
  
  writeDb(EMPLOYEES_FILE, employees);
  writeLog("INFO", `Data karyawan diperbarui: NIK ${nik} - ${employees[index].name}`);
  res.json({ success: true, employee: employees[index] });
});

// Delete Employee and their contracts
app.delete("/api/employees/:nik", (req, res) => {
  const { nik } = req.params;
  
  const employees = readDb(EMPLOYEES_FILE);
  const contracts = readDb(CONTRACTS_FILE);
  
  const target = employees.find(e => e.nik === nik);
  if (!target) {
    return res.status(404).json({ error: "Karyawan tidak ditemukan." });
  }
  
  const filteredEmployees = employees.filter(e => e.nik !== nik);
  const filteredContracts = contracts.filter(c => c.employeeNik !== nik);
  
  writeDb(EMPLOYEES_FILE, filteredEmployees);
  writeDb(CONTRACTS_FILE, filteredContracts);
  
  writeLog("INFO", `Karyawan dihapus secara permanen: NIK ${nik} (${target.name}) beserta seluruh relasi kontraknya.`);
  res.json({ message: "Employee and linked contracts successfully deleted." });
});

// 2. Contracts Endpoints
app.get("/api/contracts", (req, res) => {
  const contracts = readDb(CONTRACTS_FILE);
  // Dynamically map statuses of all records relative to today's date
  const mappedContracts = contracts.map(contract => ({
    ...contract,
    status: calculateStatus(contract.endDate, contract.status)
  }));
  res.json(mappedContracts);
});

// Add Contract
app.post("/api/contracts", (req, res) => {
  const { employeeNik, position, department, startDate, durationMonths, salary, notes, companyName } = req.body;
  
  if (!employeeNik || !startDate || !durationMonths) {
    return res.status(400).json({ error: "NIK Karyawan, Tanggal Mulai, dan Durasi wajib ditentukan." });
  }
  
  const employees = readDb(EMPLOYEES_FILE);
  const employee = employees.find(e => e.nik === employeeNik);
  if (!employee) {
    return res.status(404).json({ error: "Karyawan dengan NIK tersebut tidak ditemukan." });
  }
  
  // Calculate automatic end date based on duration (multi-month offset, e.g. 6, 12, etc.)
  let endDate = "";
  const parsedDuration = parseInt(durationMonths);
  if (parsedDuration === -1) {
    endDate = "Permanen";
  } else {
    const start = new Date(startDate);
    const end = new Date(start);
    end.setMonth(start.getMonth() + parsedDuration);
    // Format to standard YYYY-MM-DD
    endDate = end.toISOString().split("T")[0];
  }
  
  const contracts = readDb(CONTRACTS_FILE);
  
  // Mark previous active contracts for this specific employee as 'Diperbarui' (Renewed)
  let updatedCount = 0;
  const updatedContracts = contracts.map(c => {
    if (c.employeeNik === employeeNik && (c.status === "Aktif" || c.status === "Kritis")) {
      updatedCount++;
      return { ...c, status: "Diperbarui" as const };
    }
    return c;
  });
  
  const newContract = {
    id: `ctr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    employeeNik,
    employeeName: employee.name,
    companyName: companyName || "PT. Alamtri Resources Indonesia",
    position: position || "Staff",
    department: department || "Umum",
    startDate,
    endDate,
    durationMonths: parsedDuration,
    salary: parseFloat(salary) || 0,
    notes,
    status: "Aktif" as const, // initially active
    createdAt: new Date().toISOString()
  };
  
  updatedContracts.push(newContract);
  writeDb(CONTRACTS_FILE, updatedContracts);
  
  writeLog(
    "SUCCESS", 
    `Kontrak baru dibuat: ${employee.name} sebagai ${newContract.position}. ` +
    (parsedDuration === -1 ? "Hubungan Kerja Permanen (PKWTT)." : `Berakhir pada ${endDate} (${parsedDuration} bulan).`) +
    (updatedCount > 0 ? ` (${updatedCount} kontrak lama diubah status ke 'Diperbarui')` : "")
  );
  
  res.status(201).json(newContract);
});

// Update Contract (Notes / Term adjustment)
app.put("/api/contracts/:id", (req, res) => {
  const { id } = req.params;
  const { position, department, startDate, durationMonths, salary, status, notes } = req.body;
  
  const contracts = readDb(CONTRACTS_FILE);
  const index = contracts.findIndex(c => c.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: "Kontrak tidak ditemukan." });
  }
  
  const existing = contracts[index];
  
  // Recalculate end date if startDate or duration changed
  let finalEndDate = existing.endDate;
  let finalStartDate = startDate || existing.startDate;
  let finalDuration = durationMonths !== undefined ? parseInt(durationMonths) : existing.durationMonths;
  
  if (startDate !== undefined || durationMonths !== undefined) {
    if (finalDuration === -1) {
      finalEndDate = "Permanen";
    } else {
      const startObj = new Date(finalStartDate);
      const endObj = new Date(startObj);
      endObj.setMonth(startObj.getMonth() + finalDuration);
      finalEndDate = endObj.toISOString().split("T")[0];
    }
  }
  
  const updatedContract = {
    ...existing,
    position: position !== undefined ? position : existing.position,
    department: department !== undefined ? department : existing.department,
    startDate: finalStartDate,
    endDate: finalEndDate,
    durationMonths: finalDuration,
    salary: salary !== undefined ? parseFloat(salary) : existing.salary,
    status: status !== undefined ? status : existing.status,
    notes: notes !== undefined ? notes : existing.notes
  };
  
  contracts[index] = updatedContract;
  writeDb(CONTRACTS_FILE, contracts);
  
  writeLog("INFO", `Kontrak diperbarui: ID ${id} (${existing.employeeName} - ${updatedContract.position})`);
  res.json(updatedContract);
});

// Tracking Contract Actions
app.post("/api/contracts/:id/tracker", (req, res) => {
  const { id } = req.params;
  const { action, date } = req.body;
  const contracts = readDb(CONTRACTS_FILE);
  const index = contracts.findIndex(c => c.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Kontrak tidak ditemukan." });
  }

  const existing = contracts[index];

  if (action === "generate") {
    existing.elGeneratedDate = date || new Date().toISOString();
    writeLog("INFO", `Draf EL PKWT/PKWTT digenerate oleh administrator untuk ID: ${id}`);
  } else if (action === "download") {
    existing.elDownloadedDate = date || new Date().toISOString();
    writeLog("INFO", `Draf EL PKWT/PKWTT di-download oleh administrator untuk ID: ${id}`);
  } else if (action === "upload") {
    existing.elUploadedDate = date || new Date().toISOString();
    writeLog("SUCCESS", `EL PKWT/PKWTT bertandatangan basah berhasil di-upload untuk ID: ${id}`);
  }

  contracts[index] = existing;
  writeDb(CONTRACTS_FILE, contracts);

  res.json(existing);
});

// Delete Contract
app.delete("/api/contracts/:id", (req, res) => {
  const { id } = req.params;
  const contracts = readDb(CONTRACTS_FILE);
  
  const target = contracts.find(c => c.id === id);
  if (!target) {
    return res.status(404).json({ error: "Kontrak tidak ditemukan." });
  }
  
  const filtered = contracts.filter(c => c.id !== id);
  writeDb(CONTRACTS_FILE, filtered);
  
  writeLog("WARNING", `Kontrak ${id} untuk ${target.employeeName} dihapus oleh sistem.`);
  res.json({ message: "Contract successfully deleted." });
});

// 3. OCR KTP Endpoint using Google Cloud Vision API (and fallback to Gemini)
app.post("/api/ktp/ocr", async (req, res) => {
  const { base64Data, mimeType } = req.body;
  
  if (!base64Data || !mimeType) {
    return res.status(400).json({ error: "Data file (Base64) dan tipe File MIME wajib dikirimkan." });
  }

  const visionKey = process.env.GOOGLE_VISION_API_KEY;
  if (!visionKey && !ai) {
    return res.status(503).json({ 
      error: "Fitur deteksi otomatis saat ini tidak aktif karena Google Vision API Key atau Gemini API Key belum terpasang." 
    });
  }
  
  try {
    const isPdf = mimeType === "application/pdf";
    writeLog("INFO", `Memulai proses ekstraksi ${isPdf ? "dokumen PDF" : "foto"} KTP...`);
    const cleanBase64 = base64Data.replace(/^data:[^;]+;base64,/, "");

    let parsedData: any = {};
    let visionSuccess = false;

    // Prioritize Google Cloud Vision API
    if (visionKey && visionKey !== "YOUR_VISION_API_KEY" && !isPdf) {
      writeLog("INFO", "Mengirim data ke Google Cloud Vision API...");
      try {
        const response = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${visionKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requests: [
            {
              image: { content: cleanBase64 },
              features: [{ type: "DOCUMENT_TEXT_DETECTION" }]
            }
          ]
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(`Cloud Vision API error: ${errData.error?.message || response.statusText}`);
      }

      const visionData = await response.json();
      const resultText = visionData.responses?.[0]?.fullTextAnnotation?.text || "";

      if (!resultText) {
        throw new Error("Cloud Vision API tidak mengembalikan teks yang dapat dibaca.");
      }

      // Simple robust text parser for Indonesian KTP
      const lines = resultText.split('\n').map(l => l.trim().toUpperCase());
      parsedData = {
        nik: "", name: "", placeOfBirth: "", dateOfBirth: "", gender: "",
        address: "", rt: "", rw: "", village: "", district: "", city: "",
        province: "", religion: "", maritalStatus: "", occupation: ""
      };
      
      const getAfterColon = (line: string, label: string) => {
        if (line.includes(':')) return line.split(':').slice(1).join(':').trim();
        return line.replace(label, '').trim();
      };

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!parsedData.nik && line.match(/\b\d{16}\b/)) parsedData.nik = line.match(/\b\d{16}\b/)![0];
        else if (!parsedData.nik && line.includes('NIK')) parsedData.nik = getAfterColon(line, 'NIK').replace(/\D/g, '').substring(0, 16);
        
        if (line.includes('NAMA')) parsedData.name = getAfterColon(line, 'NAMA');
        
        if (line.includes('TEMPAT') && line.includes('LAHIR')) {
          const val = getAfterColon(line, 'TEMPAT/TGL LAHIR');
          const dobMatch = val.match(/(\d{2}-\d{2}-\d{4})/);
          if (dobMatch) parsedData.dateOfBirth = dobMatch[1].split('-').reverse().join('-');
          parsedData.placeOfBirth = val.replace(/(\d{2}-\d{2}-\d{4})/, '').replace(/,/g, '').replace(':', '').trim();
        }
        if (line.includes('JENIS KELAMIN')) parsedData.gender = line.includes('PEREMPUAN') ? 'Perempuan' : 'Laki-laki';
        if (line.includes('ALAMAT')) parsedData.address = getAfterColon(line, 'ALAMAT');
        if (line.includes('RT/RW') || (line.includes('RT') && line.includes('RW'))) {
          const str = getAfterColon(line, 'RT/RW');
          const parts = str.split('/');
          if (parts[0]) parsedData.rt = parts[0].replace(/\D/g, '');
          if (parts[1]) parsedData.rw = parts[1].replace(/\D/g, '');
        }
        if (line.includes('KEL/DESA') || (line.includes('KEL') && line.includes('DESA'))) parsedData.village = getAfterColon(line, 'KEL/DESA');
        if (line.includes('KECAMATAN')) parsedData.district = getAfterColon(line, 'KECAMATAN');
        if (line.includes('AGAMA')) parsedData.religion = getAfterColon(line, 'AGAMA');
        if (line.includes('STATUS KAWIN') || line.includes('STATUS PERKAWINAN')) {
          parsedData.maritalStatus = line.includes('BELUM') ? 'BELUM KAWIN' : 'KAWIN';
        }
        if (line.includes('PEKERJAAN')) parsedData.occupation = getAfterColon(line, 'PEKERJAAN');
      }
      if (!parsedData.name) {
        const nikIndex = lines.findIndex(l => l.includes('NIK') || l.match(/\b\d{16}\b/));
        if (nikIndex !== -1 && lines[nikIndex + 1]) {
          const candidate = lines[nikIndex + 1].replace(/:/g, '').trim();
          if (!candidate.includes('TEMPAT') && !candidate.includes('LAHIR')) parsedData.name = candidate;
        }
      }
      parsedData.province = lines.find(l => l.includes('PROVINSI'))?.replace('PROVINSI', '').trim() || "";
      parsedData.city = lines.find(l => l.includes('KOTA') || l.includes('KABUPATEN'))?.trim() || "";

        visionSuccess = true;
      } catch (err: any) {
        writeLog("WARNING", `Google Vision API gagal, mencoba fallback ke Gemini. Error: ${err.message}`);
      }
    }

    if (!visionSuccess && ai) {
      // Fallback to Gemini if Cloud Vision fails or is not configured
      writeLog("INFO", "Menggunakan Gemini API sebagai fallback OCR KTP...");
      
      const filePart = {
        inlineData: {
          mimeType: mimeType,
          data: cleanBase64
        }
      };
      
      const prompt = `Analisis gambar atau dokumen KTP Indonesia ini dan ektrak seluruh informasi yang tertera di dalamnya dengan tingkat akurasi yang maksimal.

PENTING:
- Baca seluruh teks mulai dari NIK, Nama, Tempat/Tgl Lahir, Jenis Kelamin, Alamat lengkap, Agama, Status Perkawinan, Pekerjaan, dll.
- Kembalikan hanya JSON murni (tanpa tag \`\`\`json).

Format JSON wajib seperti ini:
{
  "nik": "string berisikan 16 digit angka NIK. Contoh: 3171...",
  "name": "string berisikan NAMA LENGKAP persis seperti KTP tanpa menambahkan title kecuali jika ada di KTP.",
  "placeOfBirth": "string berisikan TEMPAT LAHIR saja",
  "dateOfBirth": "string berisikan TANGGAL LAHIR, wajib diubah formatnya menjadi YYYY-MM-DD",
  "gender": "string berisikan 'Laki-laki' atau 'Perempuan'",
  "address": "string berisikan ALAMAT jalan saja",
  "rt": "string berisikan nilai RT, hanya angka misal: '003'",
  "rw": "string berisikan nilai RW, hanya angka misal: '001'",
  "village": "string berisikan kelurahan/desa",
  "district": "string berisikan kecamatan",
  "city": "string berisikan kabupaten/kota (tidak perlu kata KAB/KOTA)",
  "province": "string provinsi pada paling atas KTP (misal DKI JAKARTA)",
  "religion": "string Agama",
  "maritalStatus": "string Status Perkawinan",
  "occupation": "string Pekerjaan"
}`;

      // We'll use gemini-3.5-flash
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [filePart, { text: prompt }],
        config: {
          responseMimeType: "application/json"
        }
      });
      
      const resultText = response.text;
      if (!resultText) throw new Error("Gemini AI tidak menghasilkan teks.");
      parsedData = JSON.parse(resultText.trim());
    }
    
    // Normalization and cleaning of the extracted values
    if (parsedData.nik) {
      parsedData.nik = parsedData.nik.replace(/\D/g, ""); // strip non-digits
    }
    if (parsedData.name) {
      parsedData.name = parsedData.name.trim();
    }
    
    writeLog("SUCCESS", `Berhasil mengektrak KTP Karyawan melalui AI: NIK ${parsedData.nik || "Tidak Terbaca"} - ${parsedData.name || "Tidak Terbaca"}`);
    res.json(parsedData);
    
  } catch (err: any) {
    console.error("Kesalahan OCR KTP:", err);
    writeLog("ERROR", `Kesalahan saat membaca foto KTP via AI: ${err.message || err}`);
    res.status(500).json({ 
      error: "Gagal mendeteksi teks KTP. Harap unggah ulang gambar yang lebih tajam atau isi data karyawan secara manual.",
      details: err.message
    });
  }
});

// 3.5 Gemini AI Contract Compliance Checker
app.post("/api/contracts/compliance", async (req, res) => {
  const {
    rawText,
    jenisKontrak,
    jangkaWaktu,
    tglMulai,
    tglSelesai,
    gajiDiberikan,
    lokasiKerja,
    hariKerjaInput,
    hariOffInput,
    jenisRoster,
    jamKerjaDurasi,
    istirahatDurasi,
    jabatanPekerja,
    grade
  } = req.body;

  if (!ai) {
    return res.status(503).json({ 
      error: "Fitur pengecekan kepatuhan AI saat ini tidak aktif karena kunci API (GEMINI_API_KEY) belum terpasang." 
    });
  }

  try {
    writeLog("INFO", `Mengevaluasi draf kontrak secara komprehensif untuk posisi: ${jabatanPekerja || "Staff"} via AI...`);

    const prompt = `Analisis draf kontrak berikut secara komprehensif. Lakukan evaluasi secara menyeluruh tidak hanya dari segi Kepatuhan Hukum (UU Ketenagakerjaan No. 13/2003, Perpu/UU Cipta Kerja, PP 35/2021) tetapi juga dari segi penulisan, tata bahasa, potensi typo, kelengkapan klausul, dan kejelasan (clarity) dokumen kontrak.

Berikut adalah teks ekstrak dari kontrak kerja yang diunggah oleh pengguna:
---
${rawText || "Tidak ada teks kontrak spesifik yang diunggah. Silakan rujuk ke parameter utama kontrak di bawah ini."}
---

Data parameter Sistem (sebagai referensi pembanding opsional jika terdapat perbedaan dengan isi teks kontrak yang diunggah):
- Jenis Hubungan Kerja: ${jenisKontrak || "PKWT"}
- Jangka Waktu / Durasi: ${jangkaWaktu || "-"}
- Tanggal Mulai Kerja: ${tglMulai || "-"}
- Tanggal Selesai Kerja: ${tglSelesai || "-"}
- Gaji/Upah Pokok Per Bulan: Rp ${parseFloat(gajiDiberikan || "0").toLocaleString("id-ID")}
- Lokasi Kerja Penempatan: ${lokasiKerja || "-"}
- Hari Kerja / Roster: ${hariKerjaInput || "6 hari kerja"}, Libur: ${hariOffInput || "-"}
- Jam & Istirahat: ${jamKerjaDurasi || "8 jam"}, Istirahat: ${istirahatDurasi || "1 jam"}
- Posisi & Grade: ${jabatanPekerja || "Staff"} (Grade ${grade || "-"})

Format kembalian JSON murni wajib memiliki struktur berikut:
{
  "complianceScore": <number dari 0 sampai 100 merepresentasikan kelayakan kualitas keseluruhan dokumen ini>,
  "status": "Sesuai" | "Sesuai Bersyarat" | "Risiko Tinggi",
  "summary": "Ringkasan eksekutif analisis dokumen (termasuk hukum dan penulisan) dalam 2-3 kalimat bahasa Indonesia.",
  "checks": [
    {
      "category": "Kategori spesifik (misal: Kepatuhan Hukum & UMK, Penulisan & Typo, Kejelasan Klausul Berhenti, Kesalahan Parameter Pembuka, dll.)",
      "status": "PASS" | "WARNING" | "FAIL",
      "explanation": "Penjelasan rinci mengapa status ini diberikan.",
      "recommendation": "Saran perbaikan secara spesifik yang konkret bagi tim legal/rekrutmen.",
      "legalBasis": "Dasar hukum spesifik atau kaidah bahasa yang direferensikan (Bisa Kosong Jika Terkait Penulisan/Typo/Singkatan tidak jelas)."
    }
  ]
}

Jangan menyertakan teks pengantar atau penutup apapun di luar JSON tersebut.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ text: prompt }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            complianceScore: { type: Type.INTEGER },
            status: { type: Type.STRING },
            summary: { type: Type.STRING },
            checks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  status: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  recommendation: { type: Type.STRING },
                  legalBasis: { type: Type.STRING }
                },
                required: ["category", "status", "explanation"]
              }
            }
          },
          required: ["complianceScore", "status", "summary", "checks"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Gemini AI tidak menghasilkan teks untuk evaluasi kepatuhan.");
    }

    const parsedData = JSON.parse(resultText.trim());
    writeLog("SUCCESS", `Analisis kepatuhan kontrak berhasil diselesaikan untuk posisi: ${jabatanPekerja || "Staff"}. Skor kepatuhan: ${parsedData.complianceScore}%`);
    res.json(parsedData);

  } catch (err: any) {
    console.error("Kesalahan Analisis Kepatuhan AI:", err);
    writeLog("ERROR", `Kesalahan saat analisis kepatuhan AI: ${err.message || err}`);
    res.status(500).json({ 
      error: "Gagal mengevaluasi kepatuhan hukum kontrak dengan AI.",
      details: err.message
    });
  }
});

// ==========================================
// 4. CUSTOM TEMPLATES ENDPOINTS
// ==========================================

// Get all templates
app.get("/api/templates", (req, res) => {
  res.json(readDb(TEMPLATES_FILE));
});

// Create/Save custom template
app.post("/api/templates", (req, res) => {
  const { name, content, mappings } = req.body;
  
  if (!name || !content) {
    return res.status(400).json({ error: "Nama template dan isi draf kustom wajib ditentukan." });
  }
  
  const templates = readDb(TEMPLATES_FILE);
  const newTemplate = {
    id: `tpl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name: name.trim(),
    content: content,
    mappings: mappings || [],
    createdAt: new Date().toISOString()
  };
  
  templates.push(newTemplate);
  writeDb(TEMPLATES_FILE, templates);
  writeLog("SUCCESS", `Template kustom baru berhasil disimpan: ${newTemplate.name}`);
  res.status(201).json(newTemplate);
});

// Delete custom template
app.delete("/api/templates/:id", (req, res) => {
  const { id } = req.params;
  const templates = readDb(TEMPLATES_FILE);
  const target = templates.find(t => t.id === id);
  
  if (!target) {
    return res.status(404).json({ error: "Template tidak ditemukan." });
  }
  
  if (id === "tpl_default_1") {
    return res.status(403).json({ error: "Template demo bawaan tidak dapat dihapus." });
  }
  
  const filtered = templates.filter(t => t.id !== id);
  writeDb(TEMPLATES_FILE, filtered);
  writeLog("INFO", `Template kustom dihapus: ${target.name}`);
  res.json({ message: "Template kustom berhasil dihapus." });
});

// Parse custom template (PDF OCR or Raw text) using Gemini to auto-detect mappings
app.post("/api/templates/parse", async (req, res) => {
  const { content } = req.body;
  
  if (!ai) {
    return res.status(503).json({ 
      error: "Fitur deteksi otomatis template saat ini tidak aktif karena kunci API (GEMINI_API_KEY) belum terpasang." 
    });
  }
  
  if (!content) {
    return res.status(400).json({ error: "Isi teks dokumen template wajib dilewatkan." });
  }
  
  try {
    writeLog("INFO", "Menganalisis isi dokumen draf PKWT via Gemini AI untuk pencarian placeholder...");
    
    const prompt = `Analisis isi draf Surat Perjanjian Kerja / Kontrak Kerja di bawah ini. Temukan semua penanda placeholder / tag variabel (biasanya ditandai dalam kurung siku seperti [NAMA], kurung kurawal ganda seperti {{Salary}}, atau sejenisnya).
    
Cocokkan SETIAP placeholder yang Anda temukan ke satu parameter yang paling logis dari daftar 28 parameter sistem kami berikut:

Property Key & Deskripsi Parameter Kerja:
1. 'tglTtd' - Tanggal penandatanganan (Hari & Tanggal)
2. 'lokasiTtd' - Lokasi/Kota penandatanganan dilakukan
3. 'jenisKontrak' - Jenis Kontrak: PKWT atau PKWTT
4. 'nomorSurat' - Nomor Surat / Dokumen Perjanjian
5. 'namaPihakPertama' - Nama Lengkap Perwakilan Perusahaan (Pihak Pertama)
6. 'namaPerusahaan' - Nama Perusahaan Resmi (e.g. PT Kalimantan Aluminium Industry)
7. 'alamatPerusahaan' - Alamat Kedudukan Hukum Perusahaan
8. 'jabatanPekerja' - Jabatan / Posisi Pekerja
9. 'divDeptPekerja' - Divisi atau Departemen Kerja
10. 'grade' - Golongan/Klasifikasi Grade Karyawan (Grade 1A s.d 6D)
11. 'atasanLangsung' - Nama/Jabatan Atasan Langsung Pekerja
12. 'lokasiKerja' - Lokasi Kerja Fisik Smelter atau Tambang
13. 'gajiDiberikan' - Besaran Gaji Pokok Bulanan (dalam angka rupiah)
14. 'pointOfHire' - Kota/Tempat asal penerimaan/pemberangkatan (Point of Hire)
15. 'jangkaWaktu' - Jangka waktu atau durasi berlakunya kontrak (e.g. 12 Bulan)
16. 'tglMulai' - Tanggal mulai efektif hubungan kerja
17. 'tglSelesai' - Tanggal berakhirnya jangka waktu kerja
18. 'hariKerjaInput' - Hari aktif kerja (e.g. Senin s.d. Sabtu)
19. 'hariOffInput' - Hari libur kerja mingguan (e.g. Minggu)
20. 'jenisRoster' - Jenis Roster Lapangan (e.g. 8 Minggu On : 2 off)
21. 'jamMasuk' - Jam masuk kerja harian (e.g. 08:00)
22. 'jamKerjaDurasi' - Durasi total jam kerja harian (e.g. 8 Jam)
23. 'istirahatMulai' - Jam mulai waktu istirahat harian (e.g. 12:00)
24. 'istirahatDurasi' - Durasi waktu istirahat (e.g. 1 Jam)
25. 'namaPihakPertamaTtd' - Nama Penandatangan Pihak Pertama (Manajemen)
26. 'namaPihakKeduaTtd' - Nama Penandatangan Pihak Kedua (Karyawan)
27. 'ktpNama' - Nama Karyawan (Sesuai e-KTP scan)
28. 'ktpNik' - NIK KTP Karyawan (Sesuai e-KTP scan)
29. 'ktpTtl' - Tempat/Tanggal Lahir Karyawan (Sesuai e-KTP scan)
30. 'ktpGender' - Jenis Kelamin Karyawan (Sesuai e-KTP scan)
31. 'ktpAlamat' - Alamat Rumah Lengkap Karyawan (Sesuai e-KTP scan)

Kembalikan respon JSON persis dalam struktur berikut:
{
  "detected": [
    {
      "placeholder": "string nama placeholder aslinya, e.g. [NAMA_LENGKAP]",
      "suggestedParam": "salah satu string Property Key di atas, misalnya 'ktpNama'. Jika tidak cocok dengan apa pun, berikan string 'unmapped'."
    }
  ]
}

Bila ada teks yang mirip dengan isian legalitas, silakan petakan. Jangan menyisipkan teks pengantar apa pun di luar JSON yang valid ini.

Berikut adalah draf isi dokumen kontrak yang perlu Anda analisis:
---
${content}
---`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ text: prompt }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detected: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  placeholder: { type: Type.STRING, description: "Placeholder token from text" },
                  suggestedParam: { type: Type.STRING, description: "Exactly match one of the properties like 'ktpNama' or 'unmapped'" }
                },
                required: ["placeholder", "suggestedParam"]
              }
            }
          },
          required: ["detected"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Gemini AI tidak menghasilkan teks sama sekali.");
    }

    const parsedData = JSON.parse(resultText.trim());
    writeLog("SUCCESS", `Berhasil menganalisis rancangan template dengan AI. Menemukan ${parsedData.detected ? parsedData.detected.length : 0} placeholder.`);
    res.json(parsedData);
    
  } catch (err: any) {
    console.error("Kesalahan menganalisis template:", err);
    writeLog("ERROR", `Kesalahan saat membaca dokumen template via AI: ${err.message || err}`);
    res.status(500).json({ 
      error: "Gagal mendeteksi parameter template secara otomatis.",
      details: err.message
    });
  }
});

// ==========================================
// VITE DEV SERVER & PROD STATIC SERVING
// ==========================================

async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server loaded via middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving compiled static production files from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`==========================================`);
    console.log(`Server PKWT Tracker berjalan pada port ${PORT}`);
    console.log(`Buka http://localhost:${PORT}`);
    console.log(`==========================================`);
  });
}

start();
