import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { mobileApi } from '../lib/api';
import type { Booking } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookingSuccess: (booking: Booking) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onBookingSuccess,
}) => {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();

  const [customerName, setCustomerName] = useState(user?.name || 'Budi Pratama');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '081289123456');
  const [customerNik, setCustomerNik] = useState('3174052309920003');

  const [fulfillmentMethod, setFulfillmentMethod] = useState<'pickup' | 'delivery'>('pickup');
  const [deliveryAddress, setDeliveryAddress] = useState(
    'Jl. Senayan Raya No. 10, Jakarta Selatan'
  );

  const [paymentMethod, setPaymentMethod] = useState<'bca' | 'mandiri' | 'qris'>('bca');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const deliveryFee = fulfillmentMethod === 'delivery' ? 50000 : 0;
  const grandTotal = subtotal + deliveryFee;

  const formatRupiah = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  const handleCheckout = async () => {
    if (!customerName || !customerPhone || !customerNik) {
      Alert.alert('Data Belum Lengkap', 'Mohon lengkapi seluruh data identitas penyewa.');
      return;
    }

    if (customerNik.trim().length < 16) {
      Alert.alert('NIK KTP Tidak Valid', 'NIK KTP harus terdiri dari 16 digit angka.');
      return;
    }

    if (fulfillmentMethod === 'delivery' && !deliveryAddress.trim()) {
      Alert.alert('Alamat Kurir Wajib', 'Mohon masukkan alamat lengkap pengantaran.');
      return;
    }

    setIsSubmitting(true);

    try {
      const newBooking = await mobileApi.createBooking({
        fulfillment_method: fulfillmentMethod,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: user?.email || 'budi.pratama@example.com',
        delivery_address: fulfillmentMethod === 'delivery' ? deliveryAddress : undefined,
        rental_subtotal: subtotal,
        delivery_fee: deliveryFee,
        start_date: items[0]?.startDate,
        end_date: items[0]?.endDate,
        items: items.map((i) => ({
          id: 'it-' + Math.random().toString(36).substring(2, 6),
          camera_id: i.camera.id,
          camera_name_snapshot: i.camera.name,
          daily_price_snapshot: i.camera.daily_price,
          quantity: i.quantity,
          start_date: i.startDate,
          end_date: i.endDate,
          total_days: i.totalDays,
          subtotal: i.subtotal,
        })),
      });

      clearCart();
      onClose();
      onBookingSuccess(newBooking);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={isOpen}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Checkout Booking Gear</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Step 1: Identitas */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>1. Identitas Lengkap Penyewa</Text>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Nama Sesuai KTP *</Text>
              <TextInput
                value={customerName}
                onChangeText={setCustomerName}
                style={styles.input}
                placeholder="Nama lengkap"
                placeholderTextColor="#6B7280"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Nomor WhatsApp *</Text>
              <TextInput
                value={customerPhone}
                onChangeText={setCustomerPhone}
                keyboardType="phone-pad"
                style={styles.input}
                placeholder="0812xxxxxxx"
                placeholderTextColor="#6B7280"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>NIK KTP (16 Digit) *</Text>
              <TextInput
                value={customerNik}
                onChangeText={setCustomerNik}
                keyboardType="numeric"
                maxLength={16}
                style={[styles.input, { fontFamily: 'monospace' }]}
                placeholder="3174xxxxxxxxxxxx"
                placeholderTextColor="#6B7280"
              />
            </View>
          </View>

          {/* Step 2: Serah Terima */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>2. Metode Serah Terima</Text>
            <View style={styles.optionRow}>
              <TouchableOpacity
                onPress={() => setFulfillmentMethod('pickup')}
                style={[
                  styles.optionCard,
                  fulfillmentMethod === 'pickup' && styles.optionCardActive,
                ]}
              >
                <View style={styles.optionTop}>
                  <Ionicons name="storefront-outline" size={18} color="#E85D04" />
                  <Text style={styles.optionFree}>Gratis</Text>
                </View>
                <Text style={styles.optionTitle}>Ambil di Toko Senayan</Text>
                <Text style={styles.optionDesc}>
                  Counter Jl. Senayan Raya No. 45, 08:00 - 21:00 WIB
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setFulfillmentMethod('delivery')}
                style={[
                  styles.optionCard,
                  fulfillmentMethod === 'delivery' && styles.optionCardActive,
                ]}
              >
                <View style={styles.optionTop}>
                  <Ionicons name="bicycle-outline" size={18} color="#E85D04" />
                  <Text style={styles.optionFee}>Rp 50rb</Text>
                </View>
                <Text style={styles.optionTitle}>Kurir Internal Rental</Text>
                <Text style={styles.optionDesc}>
                  Diantar ber-SOP khusus gear ke lokasi Jabodetabek
                </Text>
              </TouchableOpacity>
            </View>

            {fulfillmentMethod === 'delivery' && (
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Alamat Pengiriman Lengkap *</Text>
                <TextInput
                  value={deliveryAddress}
                  onChangeText={setDeliveryAddress}
                  multiline
                  numberOfLines={2}
                  style={[styles.input, { height: 60, textAlignVertical: 'top' }]}
                  placeholder="Nama jalan, nomor, patokan"
                  placeholderTextColor="#6B7280"
                />
              </View>
            )}
          </View>

          {/* Step 3: Pembayaran */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>3. Pilih Metode Pembayaran</Text>
            <View style={{ gap: 8 }}>
              {[
                { id: 'bca', name: 'BCA Virtual Account / Transfer', desc: 'Verifikasi instan' },
                { id: 'mandiri', name: 'Mandiri Virtual Account', desc: 'Verifikasi otomatis' },
                { id: 'qris', name: 'QRIS Instant Payment', desc: 'Scan via GoPay, BCA, OVO' },
              ].map((p) => {
                const isSel = paymentMethod === p.id;
                return (
                  <TouchableOpacity
                    key={p.id}
                    onPress={() => setPaymentMethod(p.id as any)}
                    style={[styles.payOption, isSel && styles.payOptionActive]}
                  >
                    <Ionicons
                      name={isSel ? 'radio-button-on' : 'radio-button-off'}
                      size={18}
                      color={isSel ? '#E85D04' : '#6B7280'}
                      style={{ marginRight: 8 }}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.payOptionName}>{p.name}</Text>
                      <Text style={styles.payOptionDesc}>{p.desc}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Summary Breakdown */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>Ringkasan Biaya</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal Sewa ({items.length} item):</Text>
              <Text style={styles.summaryVal}>{formatRupiah(subtotal)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Ongkos Kirim Kurir:</Text>
              <Text style={styles.summaryVal}>
                {deliveryFee > 0 ? formatRupiah(deliveryFee) : 'Gratis'}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Jaminan Fisik:</Text>
              <Text style={[styles.summaryVal, { color: '#10B981' }]}>KTP Asli Dititipkan</Text>
            </View>
            <View style={[styles.summaryRow, styles.summaryTotalRow]}>
              <Text style={styles.summaryTotalLabel}>Total Tagihan:</Text>
              <Text style={styles.summaryTotalVal}>{formatRupiah(grandTotal)}</Text>
            </View>
          </View>
        </ScrollView>

        {/* Submit Bar */}
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomLabel}>Total Tagihan</Text>
            <Text style={styles.bottomAmount}>{formatRupiah(grandTotal)}</Text>
          </View>

          <TouchableOpacity
            onPress={handleCheckout}
            disabled={isSubmitting}
            style={styles.submitBtn}
          >
            <Text style={styles.submitBtnText}>
              {isSubmitting ? 'Memproses...' : 'Buat Booking Sekarang'}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1115',
  },
  header: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#23272F',
    backgroundColor: '#14171D',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#181B20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#14171D',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#23272F',
    padding: 14,
    marginBottom: 14,
    gap: 12,
  },
  cardHeading: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    color: '#D1D5DB',
    fontSize: 11,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2A2F3A',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#FFFFFF',
    fontSize: 12,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  optionCard: {
    flex: 1,
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2A2F3A',
    borderRadius: 12,
    padding: 12,
  },
  optionCardActive: {
    borderColor: '#E85D04',
    backgroundColor: '#1C1F26',
  },
  optionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  optionFree: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '700',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  optionFee: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    backgroundColor: '#2A2F3A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  optionTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 2,
  },
  optionDesc: {
    color: '#9CA3AF',
    fontSize: 10,
    lineHeight: 14,
  },
  payOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2A2F3A',
    borderRadius: 10,
    padding: 12,
  },
  payOptionActive: {
    borderColor: '#E85D04',
  },
  payOptionName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  payOptionDesc: {
    color: '#9CA3AF',
    fontSize: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  summaryLabel: {
    color: '#9CA3AF',
    fontSize: 11,
  },
  summaryVal: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  summaryTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#23272F',
    paddingTop: 8,
    marginTop: 4,
  },
  summaryTotalLabel: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  summaryTotalVal: {
    color: '#E85D04',
    fontSize: 15,
    fontWeight: '800',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#14171D',
    borderTopWidth: 1,
    borderTopColor: '#23272F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomLabel: {
    color: '#9CA3AF',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  bottomAmount: {
    color: '#E85D04',
    fontSize: 16,
    fontWeight: '800',
  },
  submitBtn: {
    backgroundColor: '#E85D04',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
