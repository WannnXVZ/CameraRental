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
    <header className="sticky top-0 z-40 bg-[#061D33]/95 backdrop-blur-md border-b border-[#68899C]/35">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2">
        {/* Brand Logo */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 sm:gap-3 text-left group focus-visible:ring-2 focus-visible:ring-[#D90B1A] rounded-lg p-1 shrink-0"
          aria-label="Kembali ke Beranda"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-[#093552] border border-[#68899C]/40 flex items-center justify-center text-[#F6F5EE] group-hover:border-[#68899C] transition-colors shrink-0">
            <CameraIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <div className="font-extrabold text-[13px] sm:text-base tracking-tight text-[#F6F5EE] flex items-center gap-1.5 whitespace-nowrap">
              <span>CAMERA RENTAL</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#D90B1A] shrink-0" />
            </div>
            <div className="text-[10px] sm:text-[11px] font-medium text-[#CED9D8] tracking-wider uppercase">
              Indonesia
            </div>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          <button
            onClick={() => onNavigate('catalog')}
            className={`text-sm font-semibold transition-colors ${
              currentPage === 'catalog'
                ? 'text-[#F6F5EE] underline decoration-[#D90B1A] decoration-2 underline-offset-8'
                : 'text-[#CED9D8] hover:text-[#F6F5EE]'
            }`}
          >
            Katalog Gear
          </button>
          <button
            onClick={() => onNavigate('how-it-works')}
            className={`text-sm font-semibold transition-colors ${
              currentPage === 'how-it-works'
                ? 'text-[#F6F5EE] underline decoration-[#D90B1A] decoration-2 underline-offset-8'
                : 'text-[#CED9D8] hover:text-[#F6F5EE]'
            }`}
          >
            Cara Sewa
          </button>
          <button
            onClick={() => onNavigate('terms')}
            className={`text-sm font-semibold transition-colors ${
              currentPage === 'terms'
                ? 'text-[#F6F5EE] underline decoration-[#D90B1A] decoration-2 underline-offset-8'
                : 'text-[#CED9D8] hover:text-[#F6F5EE]'
            }`}
          >
            Syarat & Ketentuan
          </button>
        </nav>

        {/* Actions Right Side */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Cart Trigger Button */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-lg bg-[#093552] border border-[#68899C]/40 flex items-center justify-center text-[#F6F5EE] hover:border-[#68899C] transition-colors focus-visible:ring-2 focus-visible:ring-[#D90B1A]"
            aria-label={`Keranjang belanja (${itemCount} item)`}
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#D90B1A] text-[#F6F5EE] text-[11px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>

          {/* User Account / Auth */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#093552] border border-[#68899C]/40 hover:border-[#68899C] text-sm font-medium text-[#F6F5EE] transition-colors"
                aria-expanded={userDropdownOpen}
              >
                <div className="w-7 h-7 rounded-full bg-[#061D33] border border-[#68899C]/40 flex items-center justify-center text-[#CED9D8]">
                  <UserIcon className="w-4 h-4" />
                </div>
                <span className="hidden sm:inline max-w-[120px] truncate">{user.name}</span>
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#093552] border border-[#68899C]/40 shadow-xl py-2 z-50 text-sm">
                  <div className="px-4 py-2 border-b border-[#68899C]/25">
                    <div className="font-semibold text-[#F6F5EE]">{user.name}</div>
                    <div className="text-xs text-[#CED9D8] truncate">{user.email}</div>
                  </div>
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onNavigate('orders');
                    }}
                    className="w-full text-left px-4 py-2.5 hover:bg-[#061D33] text-[#CED9D8] hover:text-[#F6F5EE] transition-colors"
                  >
                    Pesanan Saya
                  </button>
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onNavigate('profile');
                    }}
                    className="w-full text-left px-4 py-2.5 hover:bg-[#061D33] text-[#CED9D8] hover:text-[#F6F5EE] transition-colors"
                  >
                    Profil & Alamat
                  </button>
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-4 py-2.5 hover:bg-[#061D33] text-[#EF4444] transition-colors border-t border-[#68899C]/25"
                  >
                    Keluar Akun
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-lg bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#F6F5EE]"
            >
              Masuk / Daftar
            </button>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-9 h-9 rounded-lg bg-[#093552] border border-[#68899C]/40 flex items-center justify-center text-[#F6F5EE]"
            aria-label="Buka menu navigasi"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#68899C]/30 bg-[#093552] px-4 py-6 space-y-4">
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('catalog');
            }}
            className="block w-full text-left py-2 text-base font-medium text-[#F6F5EE] hover:text-[#CED9D8]"
          >
            Katalog Gear
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('how-it-works');
            }}
            className="block w-full text-left py-2 text-base font-medium text-[#F6F5EE] hover:text-[#CED9D8]"
          >
            Cara Sewa
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('terms');
            }}
            className="block w-full text-left py-2 text-base font-medium text-[#F6F5EE] hover:text-[#CED9D8]"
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
                className="block w-full text-left py-2 text-base font-medium text-[#CED9D8] hover:text-[#F6F5EE]"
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
