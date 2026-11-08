import React from 'react';
import { X, Trash2, Calendar, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
  onExploreCatalog: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  onProceedToCheckout,
  onExploreCatalog,
}) => {
  const { items, removeItem, updateQuantity, clearCart, subtotal, isCartOpen, setIsCartOpen } =
    useCart();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#14171D] border-l border-[#23272F] text-white flex flex-col shadow-2xl">
          {/* Header */}
          <div className="px-6 py-5 border-b border-[#23272F] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-[#E85D04]" />
              <h2 className="text-lg font-bold text-white">Keranjang Sewa</h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#22262E] text-[#9CA3AF]">
                {items.length} item
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-white hover:bg-[#22262E] transition-colors"
              aria-label="Tutup keranjang"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#1C2027] border border-[#2A2F3A] flex items-center justify-center text-[#6B7280]">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Keranjang Anda Kosong</h3>
                  <p className="text-xs text-[#9CA3AF] mt-1 max-w-[240px]">
                    Belum ada kamera atau lensa yang dipilih untuk disewa.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    onExploreCatalog();
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#E85D04] hover:bg-[#D9531E] text-white text-xs font-bold transition-colors"
                >
                  Pilih Gear Sekarang
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#181B20] border border-[#2A2F3A] rounded-xl p-3.5 space-y-3"
                >
                  <div className="flex gap-3">
                    <img
                      src={
                        item.camera.primary_image?.image_url ||
                        'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=150&q=80'
                      }
                      alt={item.camera.name}
                      className="w-16 h-16 rounded-lg object-cover bg-[#0F1115] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-white truncate">
                        {item.camera.name}
                      </div>
                      <div className="text-xs font-mono-tabular text-[#E85D04] font-semibold mt-0.5">
                        Rp {item.camera.daily_price.toLocaleString('id-ID')}{' '}
                        <span className="text-[10px] text-[#9CA3AF]">/hari</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#9CA3AF] mt-1">
                        <Calendar className="w-3 h-3 text-[#E85D04]" />
                        <span>
                          {item.startDate} s/d {item.endDate} ({item.totalDays} hari)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#23272F] flex items-center justify-between">
                    {/* Quantity controls */}
                    <div className="flex items-center gap-2 bg-[#121418] border border-[#2A2F3A] rounded-lg p-1">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-6 h-6 rounded flex items-center justify-center text-sm font-bold text-[#9CA3AF] hover:text-white hover:bg-[#23272F]"
                        aria-label="Kurangi kuantitas"
                      >
                        -
                      </button>
                      <span className="w-6 text-center text-xs font-bold font-mono-tabular">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-6 h-6 rounded flex items-center justify-center text-sm font-bold text-[#9CA3AF] hover:text-white hover:bg-[#23272F]"
                        aria-label="Tambah kuantitas"
                      >
                        +
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-[10px] text-[#9CA3AF]">Subtotal</div>
                        <div className="text-sm font-extrabold text-white font-mono-tabular">
                          Rp {item.subtotal.toLocaleString('id-ID')}
                        </div>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-1.5 text-[#EF4444] hover:bg-[#EF4444]/10 rounded-lg transition-colors"
                        title="Hapus dari keranjang"
                        aria-label="Hapus item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Checkout */}
          {items.length > 0 && (
            <div className="p-6 border-t border-[#23272F] bg-[#101216] space-y-4">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[#9CA3AF]">
                  <span>Subtotal Sewa ({items.length} item)</span>
                  <span className="font-mono-tabular font-bold text-white">
                    Rp {subtotal.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between text-[#9CA3AF]">
                  <span>Jaminan Sensor Bersih</span>
                  <span className="text-[#10B981] font-semibold">Gratis</span>
                </div>
                <div className="pt-2 border-t border-[#23272F] flex justify-between text-sm font-extrabold text-white">
                  <span>Total Estimasi</span>
                  <span className="font-mono-tabular text-base text-[#E85D04]">
                    Rp {subtotal.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    onProceedToCheckout();
                  }}
                  className="w-full py-3.5 rounded-xl bg-[#E85D04] hover:bg-[#D9531E] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#E85D04]/20 transition-all focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Lanjut ke Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={clearCart}
                  className="w-full py-2 text-xs text-[#9CA3AF] hover:text-[#EF4444] transition-colors"
                >
                  Kosongkan Keranjang
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
