import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';

import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { CameraDetailPage } from './pages/CameraDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { PaymentInstructionPage } from './pages/PaymentInstructionPage';
import { OrdersPage } from './pages/OrdersPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { HowItWorksPage, TermsPage } from './pages/StaticPages';

import type { Camera, Category, Booking, InAppNotification } from './types';
import { api, mockCameras, mockCategories } from './lib/api';
import { X } from 'lucide-react';

export const MainApp: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('all');
  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(mockCameras[0]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);

  const [cameras, setCameras] = useState<Camera[]>(mockCameras);
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [showNotificationBanner, setShowNotificationBanner] = useState(true);

  const { setIsCartOpen } = useCart();

  // Load initial data
  useEffect(() => {
    const initData = async () => {
      try {
        const [cats, cams, notifs] = await Promise.all([
          api.getCategories(),
          api.getCameras(),
          api.getNotifications(),
        ]);
        if (cats.length) setCategories(cats);
        if (cams.length) setCameras(cams);
        if (notifs.length) setNotifications(notifs);
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };
    initData();
  }, []);

  // Listen to hash changes for browser history back/forward
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (['home', 'catalog', 'how-it-works', 'terms', 'orders', 'profile'].includes(hash)) {
        setCurrentPage(hash);
      }
    };

    if (window.location.hash) {
      handleHashChange();
    }

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (page: string, param?: string) => {
    setCurrentPage(page);
    window.location.hash = page;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (page === 'catalog' && param) {
      setSelectedCategorySlug(param);
    }
  };

  const handleSelectCamera = (camera: Camera) => {
    setSelectedCamera(camera);
    setCurrentPage('camera-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setCurrentPage('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookingSuccess = (booking: Booking) => {
    setSelectedBooking(booking);
    setCurrentPage('payment-instruction');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewOrderDetail = (bookingId: string) => {
    setSelectedBookingId(bookingId);
    setCurrentPage('order-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePayBooking = (booking: Booking) => {
    setSelectedBooking(booking);
    setCurrentPage('payment-instruction');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0F1115] text-[#F3F4F6] flex flex-col font-sans selection:bg-[#E85D04]/30 selection:text-white">
      {/* Top Global Notification Alert Banner (if unread notifications exist) */}
      {showNotificationBanner && notifications.length > 0 && notifications[0] && (
        <div className="bg-[#181B20] border-b border-[#2A2F3A] px-4 py-2 text-xs flex items-center justify-between gap-3 text-[#D1D5DB]">
          <div className="max-w-7xl mx-auto flex items-center gap-2.5 truncate">
            <span className="w-2 h-2 rounded-full bg-[#E85D04] shrink-0 animate-pulse" />
            <span className="font-semibold text-white">{notifications[0].data.title}:</span>
            <span className="truncate text-[#9CA3AF]">{notifications[0].data.message}</span>
          </div>
          <button
            onClick={() => setShowNotificationBanner(false)}
            className="text-[#9CA3AF] hover:text-white p-1 rounded transition-colors"
            aria-label="Tutup notifikasi"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Sticky Main Navigation */}
      <Navbar
        onNavigate={navigateTo}
        currentPage={currentPage}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      {/* Main Dynamic View Content */}
      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            cameras={cameras}
            categories={categories}
            onSelectCamera={handleSelectCamera}
            onExploreCatalog={(catSlug) => navigateTo('catalog', catSlug)}
          />
        )}

        {currentPage === 'catalog' && (
          <CatalogPage
            cameras={cameras}
            categories={categories}
            selectedCategorySlug={selectedCategorySlug}
            onSelectCategory={(slug) => setSelectedCategorySlug(slug)}
            onSelectCamera={handleSelectCamera}
          />
        )}

        {currentPage === 'camera-detail' && selectedCamera && (
          <CameraDetailPage
            camera={selectedCamera}
            onBack={() => navigateTo('catalog')}
            onProceedToCheckout={handleProceedToCheckout}
          />
        )}

        {currentPage === 'checkout' && (
          <CheckoutPage
            onBackToCart={() => setIsCartOpen(true)}
            onBookingSuccess={handleBookingSuccess}
            onExploreCatalog={() => navigateTo('catalog')}
          />
        )}

        {currentPage === 'payment-instruction' && selectedBooking && (
          <PaymentInstructionPage
            booking={selectedBooking}
            onViewOrderDetail={handleViewOrderDetail}
            onBackToOrders={() => navigateTo('orders')}
          />
        )}

        {currentPage === 'orders' && (
          <OrdersPage
            onSelectBooking={handleViewOrderDetail}
            onPayBooking={handlePayBooking}
            onExploreCatalog={() => navigateTo('catalog')}
          />
        )}

        {currentPage === 'order-detail' && (
          <OrderDetailPage
            booking={
              (selectedBookingId && selectedBookingId === selectedBooking?.id
                ? selectedBooking
                : null) ||
              selectedBooking || {
                id: selectedBookingId || 'bk-demo-ongoing-01',
                booking_code: 'BK-202611-7892',
                status: 'ongoing',
                fulfillment_method: 'pickup',
                customer_name: 'Budi Pratama',
                customer_email: 'budi.pratama@example.com',
                customer_phone: '081289123456',
                rental_subtotal: 700000,
                delivery_fee: 0,
                total_amount: 700000,
                start_date: new Date().toISOString().slice(0, 10),
                end_date: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
                expires_at: new Date(Date.now() + 86400000 * 2).toISOString(),
                created_at: new Date().toISOString(),
                items: [
                  {
                    id: 'it-demo-1',
                    camera_id: 'cam-sony-a7iv',
                    camera_name_snapshot: 'Sony Alpha A7 IV Body',
                    daily_price_snapshot: 350000,
                    quantity: 1,
                    start_date: new Date().toISOString().slice(0, 10),
                    end_date: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
                    total_days: 2,
                    subtotal: 700000,
                    item_units: [
                      {
                        id: 'unit-sn-1',
                        unit_code_snapshot: 'CAM-SNY-A7M4-02',
                        handover_condition_notes:
                          'Bodi bersih mulus tanpa goresan, sensor optik steril terkalibrasi, shutter count 4.210, 2 baterai original 100%.',
                      },
                    ],
                  },
                ],
              }
            }
            onBack={() => navigateTo('orders')}
            onPayNow={handlePayBooking}
          />
        )}

        {currentPage === 'profile' && (
          <ProfilePage
            onExploreCatalog={() => navigateTo('catalog')}
            onViewOrders={() => navigateTo('orders')}
          />
        )}

        {currentPage === 'how-it-works' && (
          <HowItWorksPage onExploreCatalog={() => navigateTo('catalog')} />
        )}

        {currentPage === 'terms' && <TermsPage onExploreCatalog={() => navigateTo('catalog')} />}
      </main>

      {/* Global Footer */}
      <Footer onNavigate={navigateTo} />

      {/* Global Slide-over Cart Drawer */}
      <CartDrawer
        onProceedToCheckout={handleProceedToCheckout}
        onExploreCatalog={() => {
          setIsCartOpen(false);
          navigateTo('catalog');
        }}
      />

      {/* Global Authentication Modal */}
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <MainApp />
      </CartProvider>
    </AuthProvider>
  );
}
