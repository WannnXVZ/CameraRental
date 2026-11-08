import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Booking } from '../types';

interface OrdersScreenProps {
  bookings: Booking[];
  onSelectBooking: (booking: Booking) => void;
  onPayBooking: (booking: Booking) => void;
  onExploreCatalog: () => void;
}

export const OrdersScreen: React.FC<OrdersScreenProps> = ({
  bookings,
  onSelectBooking,
  onPayBooking,
  onExploreCatalog,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'ongoing' | 'completed'>(
    'all'
  );

  const formatRupiah = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  const getStatusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'pending_payment':
        return (
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: 'rgba(232, 93, 4, 0.1)', borderColor: 'rgba(232, 93, 4, 0.3)' },
            ]}
          >
            <Text style={[styles.statusText, { color: '#E85D04' }]}>Menunggu Bayar</Text>
          </View>
        );
      case 'pending_verification':
        return (
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderColor: 'rgba(59, 130, 246, 0.3)',
              },
            ]}
          >
            <Text style={[styles.statusText, { color: '#60A5FA' }]}>Verifikasi Bukti</Text>
          </View>
        );
      case 'confirmed':
        return (
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderColor: 'rgba(16, 185, 129, 0.3)',
              },
            ]}
          >
            <Text style={[styles.statusText, { color: '#10B981' }]}>Dikonfirmasi</Text>
          </View>
        );
      case 'ongoing':
        return (
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderColor: 'rgba(16, 185, 129, 0.3)',
              },
            ]}
          >
            <Text style={[styles.statusText, { color: '#10B981' }]}>Sedang Disewa</Text>
          </View>
        );
      case 'completed':
        return (
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: 'rgba(107, 114, 128, 0.1)',
                borderColor: 'rgba(107, 114, 128, 0.3)',
              },
            ]}
          >
            <Text style={[styles.statusText, { color: '#9CA3AF' }]}>Selesai</Text>
          </View>
        );
      default:
        return null;
    }
  };

  const filtered = bookings.filter((b) => {
    if (activeFilter === 'pending')
      return b.status === 'pending_payment' || b.status === 'pending_verification';
    if (activeFilter === 'ongoing') return b.status === 'confirmed' || b.status === 'ongoing';
    if (activeFilter === 'completed') return b.status === 'completed';
    return true;
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pesanan Saya</Text>
        <Text style={styles.headerSubtitle}>Riwayat rental & status unit fisik</Text>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {[
          { id: 'all', label: 'Semua' },
          { id: 'pending', label: 'Menunggu Bayar' },
          { id: 'ongoing', label: 'Aktif / Berjalan' },
          { id: 'completed', label: 'Selesai' },
        ].map((tab) => {
          const isSel = activeFilter === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveFilter(tab.id as any)}
              style={[styles.filterChip, isSel && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, isSel && styles.filterChipTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="calendar-outline" size={32} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>Tidak Ada Pesanan</Text>
            <Text style={styles.emptyDesc}>
              Belum ada riwayat booking pada filter yang dipilih.
            </Text>
            <TouchableOpacity onPress={onExploreCatalog} style={styles.emptyBtn}>
              <Text style={styles.emptyBtnText}>Buka Katalog Gear</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filtered.map((b) => (
            <View key={b.id} style={styles.orderCard}>
              <View style={styles.orderCardHeader}>
                <View>
                  <Text style={styles.bookingCode}>{b.booking_code}</Text>
                  <Text style={styles.orderDate}>
                    Dibuat {b.created_at.slice(0, 10)} &bull;{' '}
                    {b.fulfillment_method === 'pickup' ? 'Ambil di Toko' : 'Kurir Antar'}
                  </Text>
                </View>
                {getStatusBadge(b.status)}
              </View>

              {/* Items summary */}
              <View style={styles.itemsBox}>
                {b.items.map((it) => (
                  <View key={it.id} style={styles.itemRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName} numberOfLines={1}>
                        {it.camera_name_snapshot}
                      </Text>
                      <Text style={styles.itemDates}>
                        {it.start_date} s/d {it.end_date} ({it.total_days} hari)
                      </Text>
                      {it.item_units?.[0] && (
                        <Text style={styles.unitCodeText}>
                          Unit Fisik: {it.item_units[0].unit_code_snapshot}
                        </Text>
                      )}
                    </View>
                    <Text style={styles.itemSubtotal}>{formatRupiah(it.subtotal)}</Text>
                  </View>
                ))}
              </View>

              {/* Card Footer */}
              <View style={styles.orderCardFooter}>
                <View>
                  <Text style={styles.totalLabel}>Total Tagihan</Text>
                  <Text style={styles.totalAmount}>{formatRupiah(b.total_amount)}</Text>
                </View>

                <View style={styles.actionBtnRow}>
                  {b.status === 'pending_payment' && (
                    <TouchableOpacity onPress={() => onPayBooking(b)} style={styles.payBtn}>
                      <Text style={styles.payBtnText}>Bayar Sekarang</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity onPress={() => onSelectBooking(b)} style={styles.detailBtn}>
                    <Text style={styles.detailBtnText}>Lacak & Detail</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1115',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#23272F',
    backgroundColor: '#14171D',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: '#14171D',
    borderBottomWidth: 1,
    borderBottomColor: '#23272F',
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2A2F3A',
  },
  filterChipActive: {
    backgroundColor: '#E85D04',
    borderColor: '#E85D04',
  },
  filterChipText: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  orderCard: {
    backgroundColor: '#14171D',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#23272F',
    padding: 14,
    marginBottom: 14,
    gap: 12,
  },
  orderCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#23272F',
  },
  bookingCode: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  orderDate: {
    color: '#9CA3AF',
    fontSize: 10,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  itemsBox: {
    gap: 8,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  itemDates: {
    color: '#9CA3AF',
    fontSize: 10,
    marginTop: 1,
  },
  unitCodeText: {
    color: '#10B981',
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '700',
    marginTop: 2,
  },
  itemSubtotal: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  orderCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#23272F',
  },
  totalLabel: {
    color: '#9CA3AF',
    fontSize: 9,
    textTransform: 'uppercase',
  },
  totalAmount: {
    color: '#E85D04',
    fontSize: 14,
    fontWeight: '800',
  },
  actionBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  payBtn: {
    backgroundColor: '#E85D04',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  payBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  detailBtn: {
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2A2F3A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  detailBtnText: {
    color: '#D1D5DB',
    fontSize: 11,
    fontWeight: '600',
  },
  emptyCard: {
    padding: 32,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  emptyDesc: {
    color: '#9CA3AF',
    fontSize: 11,
    textAlign: 'center',
  },
  emptyBtn: {
    backgroundColor: '#E85D04',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 8,
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
