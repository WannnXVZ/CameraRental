import React, { useState } from 'react';
import { Camera, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';

export const AdminLoginPage: React.FC = () => {
  const { login } = useAdminAuth();
  const [email, setEmail] = useState('admin.senayan@camerarental.id');
  const [password, setPassword] = useState('Password123#');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!email || !password) {
        throw new Error('Email staf dan kata sandi wajib diisi.');
      }
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Gagal masuk.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#061D33] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#093552] rounded-2xl border border-[#68899C]/40 p-8 space-y-6 shadow-2xl">
        {/* Brand */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#061D33] border border-[#68899C]/40 flex items-center justify-center text-[#F6F5EE] mx-auto">
            <Camera className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold text-[#F6F5EE] tracking-tight">CAMERA RENTAL OPS</h1>
          <p className="text-xs text-[#CED9D8]">
            Portal Operasional Staff & Teknisi Counter
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-[#DC2626]/10 border border-[#DC2626]/30 text-xs text-[#EF4444] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
              Email Staf Operasional
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-[#68899C]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs sm:text-sm focus:border-[#D90B1A] focus:outline-none"
                placeholder="nama.staf@camerarental.id"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">Kata Sandi</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-[#68899C]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#061D33] border border-[#68899C]/40 text-[#F6F5EE] text-xs sm:text-sm focus:border-[#D90B1A] focus:outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] disabled:bg-[#68899C]/40 text-[#F6F5EE] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors shadow-lg shadow-[#D90B1A]/20"
          >
            {loading ? (
              <span>Memproses...</span>
            ) : (
              <>
                <span>Masuk ke Dashboard Ops</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-[#68899C]/30 text-center">
          <button
            type="button"
            onClick={() => {
              setEmail('admin.senayan@camerarental.id');
              setPassword('Password123#');
            }}
            className="text-[11px] text-[#CED9D8] hover:text-[#F6F5EE] transition-colors"
          >
            Gunakan Akun Demo Staf Senayan &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};
