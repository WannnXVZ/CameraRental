import React from 'react';
import { StyleSheet, Text, View, ScrollView, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';

interface CartScreenProps {
  onProceedToCheckout: () => void;
  onExploreCatalog: () => void;
}

export const CartScreen: React.FC<CartScreenProps> = ({
  onProceedToCheckout,
  onExploreCatalog,
}) => {
  const { items, updateQuantity, removeItem, subtotal, itemCount } = useCart();

  const formatRupiah = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconBox}>
          <Ionicons name="cart-outline" size={36} color="#9CA3AF" />
        </View>
        <Text style={styles.emptyTitle}>Keranjang Sewa Kosong</Text>
        <Text style={styles.emptyDesc}>
          Anda belum memilih bodi kamera atau lensa untuk disewa. Silakan jelajahi katalog gear
          kami.
        </Text>
        <TouchableOpacity onPress={onExploreCatalog} style={styles.emptyBtn}>
          <Text style={styles.emptyBtnText}>Jelajahi Katalog Gear</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header bar */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Keranjang Sewa</Text>
        <Text style={styles.itemCountText}>{itemCount} unit dipilih</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {items.map((item) => (
          <View key={item.id} style={styles.cartCard}>
            <Image source={{ uri: item.camera.image_url }} style={styles.cardThumb} />

            <View style={styles.cardContent}>
              <View style={styles.cardTopRow}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {item.camera.name}
                </Text>
                <TouchableOpacity onPress={() => removeItem(item.id)} style={styles.removeBtn}>
                  <Ionicons name="trash-outline" size={16} color="#EF4444" />
                </TouchableOpacity>
              </View>

              {/* Dates & duration */}
              <View style={styles.dateRow}>
                <Ionicons name="calendar-outline" size={13} color="#E85D04" />
                <Text style={styles.dateText}>
                  {item.startDate} s/d {item.endDate} ({item.totalDays} hari)
                </Text>
              </View>

              {/* Quantity and Price */}
              <View style={styles.qtyPriceRow}>
                <View style={styles.qtyBox}>
                  <TouchableOpacity
                    onPress={() => updateQuantity(item.id, item.quantity - 1)}
                    style={styles.qtyBtn}
                  >
                    <Ionicons name="remove" size={14} color="#FFFFFF" />
                  </TouchableOpacity>
                  <Text style={styles.qtyText}>{item.quantity}</Text>
                  <TouchableOpacity
                    onPress={() => updateQuantity(item.id, item.quantity + 1)}
                    style={styles.qtyBtn}
                  >
                    <Ionicons name="add" size={14} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.itemSubtotal}>{formatRupiah(item.subtotal)}</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Checkout Bottom Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.subtotalLabel}>Total Tagihan</Text>
          <Text style={styles.subtotalAmount}>{formatRupiah(subtotal)}</Text>
        </View>

        <TouchableOpacity onPress={onProceedToCheckout} style={styles.checkoutBtn}>
          <Text style={styles.checkoutBtnText}>Lanjut Checkout</Text>
          <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  itemCountText: {
    color: '#9CA3AF',
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: '#0F1115',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyIconBox: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2D333F',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyDesc: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
    maxWidth: 280,
  },
  emptyBtn: {
    backgroundColor: '#E85D04',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  cartCard: {
    backgroundColor: '#14171D',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#23272F',
    flexDirection: 'row',
    padding: 12,
    gap: 12,
    marginBottom: 12,
  },
  cardThumb: {
    width: 76,
    height: 76,
    borderRadius: 10,
    backgroundColor: '#0A0C0E',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
    marginRight: 6,
  },
  removeBtn: {
    padding: 4,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  dateText: {
    color: '#9CA3AF',
    fontSize: 11,
  },
  qtyPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2A2F3A',
    borderRadius: 8,
  },
  qtyBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  qtyText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 8,
  },
  itemSubtotal: {
    color: '#FFFFFF',
    fontSize: 13,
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
  subtotalLabel: {
    color: '#9CA3AF',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  subtotalAmount: {
    color: '#E85D04',
    fontSize: 16,
    fontWeight: '800',
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E85D04',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
