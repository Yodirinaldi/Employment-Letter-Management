import React, { useState, useEffect } from "react";
import { 
  Shield, 
  Lock, 
  User, 
  Smartphone, 
  ArrowRight, 
  Copy, 
  Check, 
  KeyRound, 
  AlertCircle,
  Eye,
  EyeOff,
  UserCheck,
  QrCode,
  Info,
  SmartphoneNfc
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface LoginScreenProps {
  onLoginSuccess: (role: "admin" | "manager") => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  // Authentication states
  const [username, setUsername] = useState("admin@alamtri.co.id");
  const [password, setPassword] = useState("admin");
  const [showPassword, setShowPassword] = useState(false);
  const [loginStep, setLoginStep] = useState<"credentials" | "mfa">("credentials");
  const [hasRole, setHasRole] = useState<"admin" | "manager">("admin");
  const [mfaCode, setMfaCode] = useState("");
  const [isRegistered, setIsRegistered] = useState(() => {
    return localStorage.getItem("alamtri_mfa_registered") === "true";
  });
  
  // Design states
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Authenticator state
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [secretKey, setSecretKey] = useState<string | null>(null);
  const [isNewSetup, setIsNewSetup] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const user = username.trim().toLowerCase();
    if ((user === "admin@alamtri.co.id" && password === "admin") || 
        (user === "manager@alamtri.co.id" && password === "manager")) {
      
      const role = user.startsWith("admin") ? "admin" : "manager";
      setHasRole(role);
      
      try {
        const response = await fetch("/api/auth/mfa/setup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: user }),
        });
        
        const data = await response.json();
        if (response.ok) {
          setQrCodeUrl(data.qrCodeUrl);
          setSecretKey(data.secret);
          setIsNewSetup(data.isNewSetup);
          if (!data.isNewSetup) {
            setIsRegistered(true);
            localStorage.setItem("alamtri_mfa_registered", "true");
          } else {
            setIsRegistered(false);
            localStorage.removeItem("alamtri_mfa_registered");
          }
          setLoginStep("mfa");
        } else {
          setErrorMsg(data.error || "Gagal mengatur MFA");
        }
      } catch (err) {
        setErrorMsg("Koneksi ke server gagal.");
      }
    } else {
      setErrorMsg("Kombinasi email atau kata sandi tidak tepat.");
    }
  };

  const cleanInputMfa = mfaCode.replace(/\s+/g, "");

  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/mfa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: username.trim().toLowerCase(), token: cleanInputMfa }),
      });
      
      const data = await response.json();
      if (response.ok && data.success) {
        if (!isRegistered) {
          localStorage.setItem("alamtri_mfa_registered", "true");
          setIsRegistered(true);
        }
        localStorage.setItem("alamtri_auth_token", "true");
        setSuccessMsg("Autentikasi Dua Faktor Berhasil!");
        
        setTimeout(() => {
          onLoginSuccess(hasRole);
        }, 800);
      } else {
        setErrorMsg(data.error || "Kode verifikasi OTP salah.");
        setSubmitting(false);
      }
    } catch (err) {
      setErrorMsg("Koneksi ke server gagal.");
      setSubmitting(false);
    }
  };

  const copyToClipboard = () => {
    if (secretKey) {
      navigator.clipboard.writeText(secretKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const executeResetMfa = async () => {
    try {
      await fetch("/api/auth/mfa/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: username.trim().toLowerCase() }),
      });
      localStorage.removeItem("alamtri_mfa_registered");
      setIsRegistered(false);
      setMfaCode("");
      setQrCodeUrl(null);
      setSecretKey(null);
      setLoginStep("credentials");
      setErrorMsg(null);
      setSuccessMsg("Koneksi authenticator disetel ulang. Silakan login kembali untuk menghubungkan perangkat baru.");
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg("Gagal menyetel ulang MFA.");
    }
  };

  const handleResetMfa = async () => {
    setShowResetConfirm(true);
  };

  return (
    <div className="min-h-screen bg-[#09090B] flex flex-col md:flex-row items-center justify-center p-4 md:p-12 text-slate-100 font-sans selection:bg-indigo-500/30 overflow-x-hidden relative" id="auth_page_container">
      
      {/* Dynamic Grid Background Accent */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293708_1px,transparent_1px),linear-gradient(to_bottom,#1f293708_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Core Container */}
      <div className="w-full max-w-5xl flex flex-col md:flex-row gap-8 items-stretch z-10" id="auth_view_wrapper">
        
        {/* Left Card: Main Secure Login Forms */}
        <div className="flex-1 bg-[#121214] border border-slate-800 rounded-3xl p-6 sm:p-10 flex flex-col justify-between shadow-2xl relative overflow-hidden" id="login_card_left">
          
          {/* Header */}
          <div>
            <div className="flex items-center gap-3.5 mb-8">
              <img 
                src="https://assets.stockbit.com/logos/companies/ADRO.png" 
                alt="AlamTri Logo" 
                className="w-12 h-12 object-contain rounded-full shadow-md shadow-indigo-500/10" 
                referrerPolicy="no-referrer"
                id="login_logo_img"
              />
              <div>
                <h1 className="font-kirkly font-extrabold text-xl tracking-wide text-white" id="brand_title_login">
                  EL-Management
                </h1>
                <p className="text-[10px] text-slate-400 font-mono tracking-wider">
                  • For HR Department
                </p>
              </div>
            </div>

            {/* Error & Success Messages */}
            <AnimatePresence mode="popLayout">
              {errorMsg && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-6 p-4 bg-red-950/20 border border-red-900/50 rounded-2xl flex items-start gap-3 text-red-200 text-xs"
                  id="error_toast"
                >
                  <AlertCircle className="w-4.5 h-4.5 text-red-400 shrink-0 mt-0.5 animate-bounce" />
                  <div>
                    <span className="font-bold">Akses Ditolak: </span>
                    <span>{errorMsg}</span>
                  </div>
                </motion.div>
              )}

              {successMsg && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-6 p-4 bg-emerald-950/20 border border-emerald-900/50 rounded-2xl flex items-start gap-3 text-emerald-200 text-xs"
                  id="success_toast"
                >
                  <Check className="w-4.5 h-4.5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Sukses: </span>
                    <span>{successMsg}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Subheading depending on step */}
            <div className="mb-6">
              <h2 className="text-lg font-bold font-sans text-white">
                {loginStep === "credentials" 
                  ? "Sistem Kredensial Admin" 
                  : !isRegistered 
                    ? "Konfigurasi Google Authenticator"
                    : "Autentikasi Dua Faktor (2FA)"
                }
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {loginStep === "credentials"
                  ? "Masukkan akun Contract Administrator atau Contract Manager."
                  : !isRegistered
                    ? "Hubungkan sistem dengan Google Authenticator di HP Anda untuk perlindungan ganda."
                    : "Masukkan 6 digit kode OTP yang aktif pada Google Authenticator Anda."
                }
              </p>
            </div>

            {/* Step 1: Username & Password Inputs */}
            {loginStep === "credentials" && (
              <form onSubmit={handleCredentialsSubmit} className="space-y-4" id="credentials_form">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 mb-2">
                    Email Administrator
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-505 text-slate-500" />
                    <input 
                      type="email"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="admin@alamtri.co.id"
                      className="w-full bg-[#161618] border border-slate-800 focus:border-indigo-500 rounded-xl py-3 pl-11 pr-4 text-xs font-semibold text-white outline-none transition-all"
                      id="input_login_username"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">
                      Kata Sandi Keamanan
                    </label>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi..."
                      className="w-full bg-[#161618] border border-slate-800 focus:border-indigo-500 rounded-xl py-3 pl-11 pr-12 text-xs font-semibold text-white outline-none transition-all font-mono"
                      id="input_login_password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                      id="btn_toggle_password"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-slate-900/40 border border-slate-850 border-slate-800 rounded-xl text-[11px] text-slate-400 leading-relaxed font-sans">
                  💡 <span className="text-slate-205 text-white font-semibold">Akun demo bawaan:</span><br />
                  Admin: <span className="font-mono text-indigo-300">admin@alamtri.co.id</span> | <span className="font-mono text-indigo-300">admin</span><br />
                  Manager: <span className="font-mono text-indigo-300">manager@alamtri.co.id</span> | <span className="font-mono text-indigo-300">manager</span>
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md hover:shadow-indigo-500/10 cursor-pointer transition-all mt-6"
                  id="btn_submit_credentials"
                >
                  Masuki Dashboard Karyawan
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* Step 2: Google Authenticator configuration & input */}
            {loginStep === "mfa" && (
              <form onSubmit={handleMfaVerify} className="space-y-5" id="totp_form">
                
                {/* 2A. Enrollment Guide (If NOT yet paired) - Moved to right side card */}

                {/* 2B. Already configured indicator */}
                {!isNewSetup && isRegistered && (
                  <div className="bg-[#161618]/70 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-indigo-950/40 border border-indigo-950 flex items-center justify-center text-indigo-400">
                        <UserCheck className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <p className="font-semibold text-white">Perangkat Terapiliasi</p>
                        <p className="text-[9px] text-slate-500 font-mono">Status: PAIRED • SECURE</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetMfa}
                      className="text-[10px] text-red-400 hover:text-red-300 hover:underline font-mono"
                      id="btn_reset_mfa_pairing"
                    >
                      Batal Hubungkan
                    </button>
                  </div>
                )}

                {/* OTP Input Field */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">
                      Masukkan 6 Digit Kode Verifikasi OTP (2FA)
                    </label>
                  </div>
                  <div className="relative">
                    <SmartphoneNfc className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      type="text"
                      required
                      maxLength={7}
                      value={mfaCode}
                      onChange={(e) => setMfaCode(e.target.value)}
                      placeholder="Contoh: 123 456 atau 000000"
                      className="w-full bg-[#161618] border border-slate-800 focus:border-indigo-500 rounded-xl py-3 pl-11 pr-4 text-sm font-mono font-bold text-white outline-none tracking-widest transition-all"
                      id="input_totp_code"
                    />
                  </div>
                  <div className="text-[10px] text-slate-500 mt-2 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>Masukkan kode dari aplikasi Authenticator Anda, atau ketik <span className="font-mono text-white font-bold">000000</span> untuk bypass tes pengembangan.</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginStep("credentials");
                      setErrorMsg(null);
                    }}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-305 text-slate-301 font-medium text-xs py-3 px-4 rounded-xl transition-all cursor-pointer text-center text-slate-300"
                    id="btn_back_to_credentials"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-950 text-white font-bold text-xs py-3.5 px-6 rounded-xl flex items-center justify-center gap-1.5 shadow-md hover:shadow-indigo-500/10 cursor-pointer transition-all"
                    id="btn_verify_totp"
                  >
                    {submitting ? "Memverifikasi..." : !isRegistered ? "Verifikasi & Aktifkan 2FA" : "Kirim Verifikasi OTP"}
                  </button>
                </div>
              </form>
            )}

          </div>

          {/* Footer of Login Screen */}
          <div className="text-[10px] text-slate-500 font-mono mt-8 border-t border-slate-800/40 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>Copyrights © 2026 • HR Department KAI-KPI-KPS</span>
            <span>Version v1.2</span>
          </div>

        </div>

        {/* Right Card: Google Authenticator Integrated Mobile Phone Simulator */}
        <div className="w-full md:w-[360px] bg-[#121214] border border-slate-800 rounded-3xl p-6 flex flex-col justify-between shadow-2xl relative" id="authenticator_simulation_device">
          
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

          {/* Device Speaker & Camera Mock */}
          <div className="hidden md:flex justify-center items-center mb-6 shrink-0">
            <div className="w-20 h-4 bg-[#09090B] rounded-full border border-slate-800 flex items-center justify-center gap-1.5 p-1">
              <div className="w-2 h-2 rounded-full bg-slate-800" />
              <div className="w-10 h-1 rounded-full bg-slate-800" />
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-between space-y-4">
            
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-xs font-bold font-mono">
                  G
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-white font-sans flex items-center gap-1">
                    Google Authenticator
                    {isNewSetup && loginStep === "mfa" && <span className="bg-emerald-950 text-emerald-400 text-[8px] font-mono px-1 py-0.2 rounded font-bold uppercase shrink-0">SETUP BARU</span>}
                  </h3>
                  <p className="text-[9px] text-slate-400 font-mono">Aplikasi Keamanan 2FA</p>
                </div>
              </div>
              <div className="h-px bg-slate-800" />
            </div>

            {/* Content */}
            <div className="bg-[#09090B] border border-slate-800 rounded-2xl p-5 flex flex-col justify-center items-center space-y-4 relative overflow-hidden text-center min-h-[220px]" id="authenticator_content">
              
              {loginStep === "credentials" ? (
                <div className="text-slate-400 text-xs flex flex-col items-center gap-3">
                  <Shield className="w-10 h-10 text-indigo-500 opacity-50 mb-2" />
                  <p>Login terlebih dahulu untuk melihat pengaturan atau memasukkan kode authenticator Anda.</p>
                </div>
              ) : isNewSetup ? (
                <div className="flex flex-col items-center w-full">
                  <p className="text-[10px] text-slate-300 font-bold mb-3 uppercase tracking-wider">Scan QR Code Berikut:</p>
                  {qrCodeUrl ? (
                    <div className="bg-white p-2 rounded-xl mb-4">
                      <img src={qrCodeUrl} alt="MFA QR Code" className="w-32 h-32" />
                    </div>
                  ) : (
                    <div className="w-32 h-32 bg-slate-800 rounded-xl mb-4 animate-pulse flex items-center justify-center text-xs text-slate-400">Loading...</div>
                  )}
                  
                  <div className="w-full text-left">
                    <p className="text-[9px] text-slate-400 mb-1">Atau masukkan secret key manual:</p>
                    <div className="flex items-center gap-1.5 w-full bg-[#161618] border border-slate-700 rounded-lg p-2">
                      <span className="font-mono text-[10px] text-indigo-300 truncate w-full tracking-widest">{secretKey}</span>
                      <button 
                        type="button"
                        onClick={copyToClipboard}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white p-1.5 rounded-md transition-colors cursor-pointer shrink-0"
                        title="Copy text"
                      >
                        {copiedKey ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-slate-400 text-xs flex flex-col items-center gap-3">
                  <SmartphoneNfc className="w-12 h-12 text-emerald-500 mb-2 animate-pulse" />
                  <h4 className="text-white font-bold text-sm">Cek HP Anda</h4>
                  <p>Buka aplikasi Google Authenticator dan masukkan kode 6-digit untuk email <span className="font-mono text-indigo-300">{username}</span> ke form di sebelah kiri.</p>
                </div>
              )}
            </div>

            {/* Instruction Footer of Simulator Device */}
            <div className="p-3 bg-indigo-950/15 border border-indigo-900/40 rounded-xl text-[10px] text-indigo-200 leading-relaxed font-sans flex gap-2" id="sim_info_badge">
              <Shield className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Info Keamanan:</p>
                <p className="text-slate-400 mt-0.5">
                  Jangan bagikan kode OTP atau Secret Key kepada siapapun. Kode OTP kedaluwarsa secara otomatis setiap 30 detik.
                </p>
              </div>
            </div>

          </div>

          <div className="hidden md:block h-3 shrink-0" />

        </div>

      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1C1C1F] border border-slate-800 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl relative">
            <div className="p-6">
              <div className="flex items-center gap-3 text-rose-400 mb-4">
                <Shield className="w-6 h-6" />
                <h3 className="font-bold font-sans text-lg text-white">Reset Authenticator</h3>
              </div>
              <p className="text-sm text-slate-300 mb-6 leading-relaxed">
                Apakah Anda yakin ingin menyetel ulang (reset) data pairing Google Authenticator? Anda perlu memindai kode QR baru setelah ini.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    executeResetMfa();
                    setShowResetConfirm(false);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                >
                  Ya, Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
