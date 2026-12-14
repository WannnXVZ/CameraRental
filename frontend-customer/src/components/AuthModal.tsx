import React, { useState } from 'react';
import { X, Lock, Mail, User, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  notice?: string | null;
  onAuthSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  notice,
  onAuthSuccess,
}) => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!email.trim() || !password) {
        throw new Error('Email dan kata sandi wajib diisi.');
      }
      if (password.length < 8) {
        throw new Error('Kata sandi minimal 8 karakter.');
      }
      if (mode === 'register') {
        if (!name.trim() || !phone.trim()) {
          throw new Error('Nama lengkap dan nomor WhatsApp wajib diisi.');
        }
        await register({ name, email, phone, password });
      } else {
        await login(email, password);
      }
      onClose();
      onAuthSuccess?.();
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat masuk.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoUser = () => {
    setMode('login');
    setError(null);
    setEmail('budi.pratama@example.com');
    setPassword('Password123#');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div onClick={onClose} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-md bg-[#093552] border border-[#68899C]/40 rounded-2xl p-6 sm:p-8 shadow-2xl text-[#F6F5EE] z-10">
        <div className="flex items-center justify-between pb-4 border-b border-[#68899C]/30">
          <h2 className="text-xl font-bold text-[#F6F5EE]">
            {mode === 'login' ? 'Masuk ke Akun Anda' : 'Buat Akun Pelanggan'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#CED9D8] hover:text-[#F6F5EE] transition-colors"
            aria-label="Tutup dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex bg-[#061D33] p-1 rounded-xl border border-[#68899C]/35 my-5">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              mode === 'login'
                ? 'bg-[#D90B1A] text-[#F6F5EE] shadow'
                : 'text-[#CED9D8] hover:text-[#F6F5EE]'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              mode === 'register'
                ? 'bg-[#D90B1A] text-[#F6F5EE] shadow'
                : 'text-[#CED9D8] hover:text-[#F6F5EE]'
            }`}
          >
            Daftar Baru
          </button>
        </div>

        {notice && (
          <div className="p-3 mb-4 rounded-lg bg-[#061D33] border border-[#68899C]/50 text-[#CED9D8] text-xs">
            {notice}
          </div>
        )}

        {error && (
          <div className="p-3 mb-4 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444] text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-[#68899C]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama Lengkap Anda"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#061D33] border border-[#68899C]/40 rounded-xl text-sm text-[#F6F5EE] placeholder-[#68899C] focus:border-[#D90B1A] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">
                  No. WhatsApp / HP
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3 w-4 h-4 text-[#68899C]" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#061D33] border border-[#68899C]/40 rounded-xl text-sm text-[#F6F5EE] placeholder-[#68899C] focus:border-[#D90B1A] transition-colors"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#CED9D8] mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-[#68899C]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full pl-10 pr-4 py-2.5 bg-[#061D33] border border-[#68899C]/40 rounded-xl text-sm text-[#F6F5EE] placeholder-[#68899C] focus:border-[#D90B1A] transition-colors"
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
                placeholder="Minimal 8 karakter"
                className="w-full pl-10 pr-4 py-2.5 bg-[#061D33] border border-[#68899C]/40 rounded-xl text-sm text-[#F6F5EE] placeholder-[#68899C] focus:border-[#D90B1A] transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] font-bold text-sm transition-colors mt-2"
          >
            {loading ? 'Memproses...' : mode === 'login' ? 'Masuk Sekarang' : 'Daftar Akun'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="mt-4 pt-3 border-t border-[#68899C]/30 flex flex-col items-center gap-1.5 text-center">
            <div className="text-[11px] text-[#CED9D8]">
              Akun Demo User:{' '}
              <span className="font-mono-tabular text-[#F6F5EE]">budi.pratama@example.com</span> /{' '}
              <span className="font-mono-tabular text-[#F6F5EE]">Password123#</span>
            </div>
            <button
              type="button"
              onClick={fillDemoUser}
              className="text-xs font-semibold text-[#F6F5EE] hover:underline"
            >
              Isi Otomatis Akun Demo Pelanggan &rarr;
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
