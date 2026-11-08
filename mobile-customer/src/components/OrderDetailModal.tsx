import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Booking } from '../types';

interface OrderDetailModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
  onPayNow: (booking: Booking) => void;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  booking,
  isOpen,
  onClose,
  onPayNow,
}) => {
  if (!isOpen || !booking) return null;

  const formatRupiah = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  const steps = [
    { label: 'Booking Dibuat', done: true },
    {
      label: 'Verifikasi Pembayaran',
      done: booking.status !== 'pending_payment',
      current: booking.status === 'pending_verification',
    },
    {
      label: 'Siap Serah Terima',
      done:
        booking.status === 'confirmed' ||
        booking.status === 'ongoing' ||
        booking.status === 'completed',
      current: booking.status === 'confirmed',
    },
    {
      label: 'Sewa Berjalan',
      done: booking.status === 'ongoing' || booking.status === 'completed',
      current: booking.status === 'ongoing',
    },
    {
      label: 'Selesai & Diperiksa',
      done: booking.status === 'completed',
      current: booking.status === 'completed',
    },
  ];

  const handleOpenWhatsApp = () => {
    Linking.openURL(
      `https://wa.me/6281289123456?text=Halo%20Admin%20CameraRental,%20saya%20ingin%20tanya%20booking%20${booking.booking_code}`
    );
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
          <Text style={styles.headerTitle}>Detail Booking {booking.booking_code}</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Timeline Stepper */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>Progres Status Rental</Text>
            <View style={styles.stepperContainer}>
              {steps.map((st, i) => (
                <View key={i} style={styles.stepItem}>
                  <View
                    style={[
                      styles.stepCircle,
                      st.done && styles.stepCircleDone,
                      st.current && styles.stepCircleCurrent,
                    ]}
                  >
                    <Ionicons
                      name={st.done ? 'checkmark' : 'ellipse'}
                      size={12}
                      color={st.done || st.current ? '#FFFFFF' : '#6B7280'}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.stepLabel,
                        (st.done || st.current) && { color: '#FFFFFF', fontWeight: '700' },
                      ]}
                    >
                      {st.label}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Allocated Physical Unit Box */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>Gear & Unit Fisik Dialokasikan</Text>
            {booking.items.map((it) => (
              <View key={it.id} style={styles.unitBox}>
                <Text style={styles.cameraName}>{it.camera_name_snapshot}</Text>
                <Text style={styles.rentalDates}>
                  {it.start_date} s/d {it.end_date} ({it.total_days} hari) &bull; {it.quantity} unit
                </Text>

                {it.item_units?.[0] ? (
                  <View style={styles.serialBox}>
                    <Text style={styles.serialLabel}>Nomor Serial Fisik:</Text>
                    <Text style={styles.serialValue}>{it.item_units[0].unit_code_snapshot}</Text>
                    {it.item_units[0].handover_condition_notes && (
                      <Text style={styles.serialNotes}>
                        {it.item_units[0].handover_condition_notes}
                      </Text>
                    )}
                  </View>
                ) : (
                  <View style={styles.unassignedBox}>
                    <Ionicons name="time-outline" size={14} color="#E85D04" />
                    <Text style={styles.unassignedText}>
                      Nomor serial fisik akan ditetapkan oleh teknisi toko sebelum serah terima.
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* Fulfillment Details */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>Lokasi & Metode Serah Terima</Text>
            {booking.fulfillment_method === 'pickup' ? (
              <View style={styles.storeBox}>
                <Ionicons name="storefront" size={18} color="#E85D04" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.storeName}>Counter Senayan Raya No. 45</Text>
                  <Text style={styles.storeAddress}>Kebayoran Baru, Jakarta Selatan 12180</Text>
                  <Text style={styles.storeHours}>Buka Setiap Hari: 08:00 - 21:00 WIB</Text>
                </View>
              </View>
            ) : (
              <View style={styles.storeBox}>
                <Ionicons name="bicycle" size={18} color="#E85D04" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.storeName}>Pengantaran Kurir Rental</Text>
                  <Text style={styles.storeAddress}>
                    {booking.delivery_address || 'Area Jabodetabek'}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Rincian Pembayaran */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>Rincian Pembayaran</Text>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Subtotal Rental:</Text>
              <Text style={styles.priceVal}>{formatRupiah(booking.rental_subtotal)}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Biaya Pengiriman:</Text>
              <Text style={styles.priceVal}>
                {booking.delivery_fee > 0 ? formatRupiah(booking.delivery_fee) : 'Gratis'}
              </Text>
            </View>
            <View style={[styles.priceRow, styles.priceTotalRow]}>
              <Text style={styles.priceTotalLabel}>Total:</Text>
              <Text style={styles.priceTotalVal}>{formatRupiah(booking.total_amount)}</Text>
            </View>
          </View>

          {/* CS WhatsApp button */}
          <TouchableOpacity onPress={handleOpenWhatsApp} style={styles.waBtn}>
            <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" />
            <Text style={styles.waBtnText}>Hubungi Customer Service WhatsApp</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Bottom Pay bar if pending */}
        {booking.status === 'pending_payment' && (
          <View style={styles.bottomBar}>
            <TouchableOpacity onPress={() => onPayNow(booking)} style={styles.payNowBtn}>
              <Text style={styles.payNowBtnText}>Bayar & Unggah Bukti Sekarang</Text>
            </TouchableOpacity>
          </View>
        )}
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
  stepperContainer: {
    gap: 10,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2A2F3A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleDone: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  stepCircleCurrent: {
    backgroundColor: '#E85D04',
    borderColor: '#E85D04',
  },
  stepLabel: {
    color: '#9CA3AF',
    fontSize: 11,
  },
  unitBox: {
    gap: 4,
  },
  cameraName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  rentalDates: {
    color: '#9CA3AF',
    fontSize: 11,
  },
  serialBox: {
    backgroundColor: '#181B20',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#282D37',
    padding: 10,
    marginTop: 6,
    gap: 2,
  },
  serialLabel: {
    color: '#9CA3AF',
    fontSize: 10,
  },
  serialValue: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  serialNotes: {
    color: '#D1D5DB',
    fontSize: 10,
    marginTop: 2,
  },
  unassignedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#181B20',
    borderRadius: 8,
    padding: 10,
    marginTop: 6,
  },
  unassignedText: {
    color: '#9CA3AF',
    fontSize: 10,
    flex: 1,
  },
  storeBox: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  storeName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  storeAddress: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 2,
  },
  storeHours: {
    color: '#E85D04',
    fontSize: 10,
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  priceLabel: {
    color: '#9CA3AF',
    fontSize: 11,
  },
  priceVal: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  priceTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#23272F',
    paddingTop: 8,
    marginTop: 4,
  },
  priceTotalLabel: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  priceTotalVal: {
    color: '#E85D04',
    fontSize: 15,
    fontWeight: '800',
  },
  waBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 12,
  },
  waBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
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
  },
  payNowBtn: {
    backgroundColor: '#E85D04',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  payNowBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
