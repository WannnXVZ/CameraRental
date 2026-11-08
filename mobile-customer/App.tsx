import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  StatusBar as RNStatusBar,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { CartProvider, useCart } from './src/context/CartContext';
import { mobileApi } from './src/lib/api';
import type { Camera, Booking } from './src/types';

import { CatalogScreen } from './src/screens/CatalogScreen';
import { CartScreen } from './src/screens/CartScreen';
import { OrdersScreen } from './src/screens/OrdersScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';

import { CameraDetailModal } from './src/components/CameraDetailModal';
import { CheckoutModal } from './src/components/CheckoutModal';
import { PaymentInstructionModal } from './src/components/PaymentInstructionModal';
import { OrderDetailModal } from './src/components/OrderDetailModal';
import { AuthModal } from './src/components/AuthModal';

type TabType = 'katalog' | 'keranjang' | 'pesanan' | 'profil';

const CustomerMobileShell: React.FC = () => {
  const { user } = useAuth();
  const { itemCount } = useCart();

  // Navigation State
  const [activeTab, setActiveTab] = useState<TabType>('katalog');

  // Domain State
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Modal State
  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [paymentBooking, setPaymentBooking] = useState<Booking | null>(null);
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Load initial data
  useEffect(() => {
    mobileApi.getCameras().then((data) => setCameras(data));
    mobileApi.getBookings().then((data) => setBookings(data));
  }, []);

  const handleBookingSuccess = (newBooking: Booking) => {
    setBookings((prev) => [newBooking, ...prev]);
    setIsCheckoutOpen(false);
    setPaymentBooking(newBooking);
  };

  const handlePayBooking = (booking: Booking) => {
    setDetailBooking(null);
    setPaymentBooking(booking);
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar style="light" />

      {/* Top Application Bar */}
      <View style={styles.topBar}>
        <View style={styles.brandContainer}>
          <View style={styles.brandBadge}>
            <View style={styles.liveIndicator} />
            <Text style={styles.brandBadgeText}>JAKARTA SELATAN • SENAYAN</Text>
          </View>
          <View style={styles.logoRow}>
            <Text style={styles.logoCamera}>CAMERA</Text>
            <Text style={styles.logoRental}>RENTAL</Text>
          </View>
        </View>

        <TouchableOpacity onPress={() => setIsAuthOpen(true)} style={styles.authQuickBtn}>
          <Ionicons
            name={user ? 'person-circle' : 'person-circle-outline'}
            size={24}
            color={user ? '#E85D04' : '#9CA3AF'}
          />
          {user && <View style={styles.userActiveDot} />}
        </TouchableOpacity>
      </View>

      {/* Tab Screen Content */}
      <View style={styles.contentContainer}>
        {activeTab === 'katalog' && (
          <CatalogScreen cameras={cameras} onSelectCamera={(camera) => setSelectedCamera(camera)} />
        )}

        {activeTab === 'keranjang' && (
          <CartScreen
            onProceedToCheckout={() => setIsCheckoutOpen(true)}
            onExploreCatalog={() => setActiveTab('katalog')}
          />
        )}

        {activeTab === 'pesanan' && (
          <OrdersScreen
            bookings={bookings}
            onSelectBooking={(b) => setDetailBooking(b)}
            onPayBooking={handlePayBooking}
            onExploreCatalog={() => setActiveTab('katalog')}
          />
        )}

        {activeTab === 'profil' && <ProfileScreen onOpenAuth={() => setIsAuthOpen(true)} />}
      </View>

      {/* Bottom Tab Bar */}
      <View style={styles.bottomTabBar}>
        {/* Katalog Tab */}
        <TouchableOpacity
          onPress={() => setActiveTab('katalog')}
          style={styles.tabItem}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'katalog' ? 'camera' : 'camera-outline'}
            size={22}
            color={activeTab === 'katalog' ? '#E85D04' : '#6B7280'}
          />
          <Text
            style={[styles.tabLabel, { color: activeTab === 'katalog' ? '#E85D04' : '#6B7280' }]}
          >
            Katalog
          </Text>
          {activeTab === 'katalog' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>

        {/* Keranjang Tab */}
        <TouchableOpacity
          onPress={() => setActiveTab('keranjang')}
          style={styles.tabItem}
          activeOpacity={0.7}
        >
          <View>
            <Ionicons
              name={activeTab === 'keranjang' ? 'cart' : 'cart-outline'}
              size={22}
              color={activeTab === 'keranjang' ? '#E85D04' : '#6B7280'}
            />
            {itemCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{itemCount}</Text>
              </View>
            )}
          </View>
          <Text
            style={[styles.tabLabel, { color: activeTab === 'keranjang' ? '#E85D04' : '#6B7280' }]}
          >
            Keranjang
          </Text>
          {activeTab === 'keranjang' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>

        {/* Pesanan Tab */}
        <TouchableOpacity
          onPress={() => setActiveTab('pesanan')}
          style={styles.tabItem}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'pesanan' ? 'receipt' : 'receipt-outline'}
            size={22}
            color={activeTab === 'pesanan' ? '#E85D04' : '#6B7280'}
          />
          <Text
            style={[styles.tabLabel, { color: activeTab === 'pesanan' ? '#E85D04' : '#6B7280' }]}
          >
            Pesanan
          </Text>
          {activeTab === 'pesanan' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>

        {/* Profil Tab */}
        <TouchableOpacity
          onPress={() => setActiveTab('profil')}
          style={styles.tabItem}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTab === 'profil' ? 'person' : 'person-outline'}
            size={22}
            color={activeTab === 'profil' ? '#E85D04' : '#6B7280'}
          />
          <Text
            style={[styles.tabLabel, { color: activeTab === 'profil' ? '#E85D04' : '#6B7280' }]}
          >
            Profil
          </Text>
          {activeTab === 'profil' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
      </View>

      {/* Global Modals */}
      <CameraDetailModal
        camera={selectedCamera}
        isOpen={selectedCamera !== null}
        onClose={() => setSelectedCamera(null)}
        onOpenCart={() => {
          setSelectedCamera(null);
          setActiveTab('keranjang');
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onBookingSuccess={handleBookingSuccess}
      />

      <PaymentInstructionModal
        booking={paymentBooking}
        isOpen={paymentBooking !== null}
        onClose={() => setPaymentBooking(null)}
        onViewOrders={() => {
          setPaymentBooking(null);
          setActiveTab('pesanan');
        }}
      />

      <OrderDetailModal
        booking={detailBooking}
        isOpen={detailBooking !== null}
        onClose={() => setDetailBooking(null)}
        onPayNow={handlePayBooking}
      />

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <CustomerMobileShell />
      </CartProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#0F1115',
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight || 0 : 0,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#0F1115',
    borderBottomWidth: 1,
    borderBottomColor: '#23272F',
  },
  brandContainer: {
    gap: 2,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  liveIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  brandBadgeText: {
    fontSize: 9,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 0.8,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoCamera: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  logoRental: {
    fontSize: 18,
    fontWeight: '900',
    color: '#E85D04',
    marginLeft: 3,
    letterSpacing: -0.5,
  },
  authQuickBtn: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#14171D',
    borderWidth: 1,
    borderColor: '#23272F',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  userActiveDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#10B981',
    borderWidth: 1,
    borderColor: '#0F1115',
  },
  contentContainer: {
    flex: 1,
    backgroundColor: '#0F1115',
  },
  bottomTabBar: {
    flexDirection: 'row',
    height: 64,
    backgroundColor: '#14171D',
    borderTopWidth: 1,
    borderTopColor: '#23272F',
    paddingBottom: Platform.OS === 'ios' ? 12 : 6,
    paddingTop: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    minHeight: 44,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  tabIndicator: {
    position: 'absolute',
    top: -6,
    width: 24,
    height: 2,
    backgroundColor: '#E85D04',
    borderRadius: 1,
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: '#E85D04',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});
