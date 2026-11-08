import React, { useState } from 'react';
import { Camera as CameraIcon, ShoppingBag, User as UserIcon, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

interface NavbarProps {
  onNavigate: (page: string, param?: string) => void;
  currentPage: string;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentPage, onOpenAuth }) => {
  const { user, logout } = useAuth();
  const { itemCount, setIsCartOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0F1115]/95 backdrop-blur-md border-b border-[#23272F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 text-left group focus-visible:ring-2 focus-visible:ring-[#E85D04] rounded-lg p-1"
          aria-label="Kembali ke Beranda"
        >
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#1E232B] to-[#14171C] border border-[#2D333F] flex items-center justify-center text-[#E85D04] group-hover:border-[#E85D04] transition-colors">
            <CameraIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
              <span>CAMERA RENTAL</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#E85D04]" />
            </div>
            <div className="text-[11px] font-medium text-[#9CA3AF] tracking-wider uppercase">
              Indonesia
            </div>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          <button
            onClick={() => onNavigate('catalog')}
            className={`text-sm font-semibold transition-colors ${
              currentPage === 'catalog' ? 'text-[#E85D04]' : 'text-[#D1D5DB] hover:text-white'
            }`}
          >
            Katalog Gear
          </button>
          <button
            onClick={() => onNavigate('how-it-works')}
            className={`text-sm font-semibold transition-colors ${
              currentPage === 'how-it-works' ? 'text-[#E85D04]' : 'text-[#D1D5DB] hover:text-white'
            }`}
          >
            Cara Sewa
          </button>
          <button
            onClick={() => onNavigate('terms')}
            className={`text-sm font-semibold transition-colors ${
              currentPage === 'terms' ? 'text-[#E85D04]' : 'text-[#D1D5DB] hover:text-white'
            }`}
          >
            Syarat & Ketentuan
          </button>
        </nav>

        {/* Actions Right Side */}
        <div className="flex items-center gap-3">
          {/* Cart Trigger Button */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative w-11 h-11 rounded-lg bg-[#181B20] border border-[#2A2F3A] flex items-center justify-center text-white hover:border-[#E85D04] transition-colors focus-visible:ring-2 focus-visible:ring-[#E85D04]"
            aria-label={`Keranjang belanja (${itemCount} item)`}
          >
            <ShoppingBag className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#E85D04] text-white text-[11px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>

          {/* User Account / Auth */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#181B20] border border-[#2A2F3A] hover:border-[#E85D04] text-sm font-medium text-white transition-colors"
                aria-expanded={userDropdownOpen}
              >
                <div className="w-7 h-7 rounded-full bg-[#2A2F3A] flex items-center justify-center text-[#E85D04]">
                  <UserIcon className="w-4 h-4" />
                </div>
                <span className="hidden sm:inline max-w-[120px] truncate">{user.name}</span>
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#181B20] border border-[#2A2F3A] shadow-xl py-2 z-50 text-sm">
                  <div className="px-4 py-2 border-b border-[#23272F]">
                    <div className="font-semibold text-white">{user.name}</div>
                    <div className="text-xs text-[#9CA3AF] truncate">{user.email}</div>
                  </div>
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onNavigate('orders');
                    }}
                    className="w-full text-left px-4 py-2.5 hover:bg-[#22262E] text-[#D1D5DB] hover:text-white transition-colors"
                  >
                    Pesanan Saya
                  </button>
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onNavigate('profile');
                    }}
                    className="w-full text-left px-4 py-2.5 hover:bg-[#22262E] text-[#D1D5DB] hover:text-white transition-colors"
                  >
                    Profil & Alamat
                  </button>
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-4 py-2.5 hover:bg-[#22262E] text-[#EF4444] transition-colors border-t border-[#23272F]"
                  >
                    Keluar Akun
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-2.5 rounded-lg bg-[#E85D04] hover:bg-[#D9531E] text-white text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-white"
            >
              Masuk / Daftar
            </button>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-11 h-11 rounded-lg bg-[#181B20] border border-[#2A2F3A] flex items-center justify-center text-white"
            aria-label="Buka menu navigasi"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#23272F] bg-[#14171D] px-4 py-6 space-y-4">
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('catalog');
            }}
            className="block w-full text-left py-2 text-base font-medium text-white hover:text-[#E85D04]"
          >
            Katalog Gear
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('how-it-works');
            }}
            className="block w-full text-left py-2 text-base font-medium text-white hover:text-[#E85D04]"
          >
            Cara Sewa
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('terms');
            }}
            className="block w-full text-left py-2 text-base font-medium text-white hover:text-[#E85D04]"
          >
            Syarat & Ketentuan
          </button>
          {user && (
            <>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('orders');
                }}
                className="block w-full text-left py-2 text-base font-medium text-[#E85D04]"
              >
                Pesanan Saya
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="block w-full text-left py-2 text-base font-medium text-[#EF4444]"
              >
                Keluar Akun
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
};
