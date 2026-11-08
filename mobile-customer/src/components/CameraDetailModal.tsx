import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Camera } from '../types';
import { useCart } from '../context/CartContext';

interface CameraDetailModalProps {
  camera: Camera | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenCart: () => void;
}

export const CameraDetailModal: React.FC<CameraDetailModalProps> = ({
  camera,
  isOpen,
  onClose,
  onOpenCart,
}) => {
  const { addItem } = useCart();

  // Dates state (default: tomorrow to day after tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(tomorrow);
  dayAfter.setDate(dayAfter.getDate() + 1);

  const [startDateStr, setStartDateStr] = useState(tomorrow.toISOString().slice(0, 10));
  const [endDateStr, setEndDateStr] = useState(dayAfter.toISOString().slice(0, 10));
  const [selectedDurationDays, setSelectedDurationDays] = useState(2);
  const [addedSuccess, setAddedSuccess] = useState(false);

  if (!isOpen || !camera) return null;

  const handleSelectPresetDuration = (days: number) => {
    setSelectedDurationDays(days);
    const end = new Date(startDateStr);
    end.setDate(end.getDate() + (days - 1));
    setEndDateStr(end.toISOString().slice(0, 10));
  };

  const formatRupiah = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  const calculatedSubtotal = camera.daily_price * selectedDurationDays;

  const handleAddToCart = () => {
    addItem(camera, startDateStr, endDateStr, 1);
    setAddedSuccess(true);
    setTimeout(() => {
      setAddedSuccess(false);
      onClose();
      onOpenCart();
    }, 900);
  };

  return (
    <Modal
      visible={isOpen}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalContainer}>
        {/* Header Bar */}
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.modalHeaderTitle} numberOfLines={1}>
            {camera.name}
          </Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          {/* Main Photo */}
          <Image source={{ uri: camera.image_url }} style={styles.heroImage} />

          <View style={styles.bodyContent}>
            {/* Title & Brand */}
            <View style={styles.titleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.brandTitle}>{camera.brand.toUpperCase()}</Text>
                <Text style={styles.cameraTitle}>{camera.name}</Text>
              </View>
              <View style={styles.priceContainer}>
                <Text style={styles.priceLabel}>Tarif Harian</Text>
                <Text style={styles.priceMain}>{formatRupiah(camera.daily_price)}</Text>
              </View>
            </View>

            {/* Description */}
            <Text style={styles.descriptionText}>{camera.description}</Text>

            {/* Quality Guarantee Box */}
            <View style={styles.guaranteeBox}>
              <Ionicons name="shield-checkmark" size={18} color="#10B981" />
              <Text style={styles.guaranteeText}>
                Unit telah dites QC: Sensor steril, mount presisi, dan shutter count rendah.
              </Text>
            </View>

            {/* Kit Contents */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionHeading}>Kelengkapan Bodi & Aksesoris</Text>
              <Text style={styles.kitText}>{camera.kit_contents}</Text>
            </View>

            {/* Specifications */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionHeading}>Spesifikasi Teknis</Text>
              {camera.specifications.map((spec, i) => (
                <View key={i} style={styles.specRow}>
                  <Text style={styles.specLabel}>{spec.spec_name}</Text>
                  <Text style={styles.specValue}>{spec.spec_value}</Text>
                </View>
              ))}
            </View>

            {/* Rental Duration Calculator */}
            <View style={styles.calcCard}>
              <Text style={styles.sectionHeading}>Pilih Durasi Sewa</Text>
              <Text style={styles.calcSub}>
                Periode: {startDateStr} s/d {endDateStr}
              </Text>

              {/* Preset Days Chips */}
              <View style={styles.presetRow}>
                {[1, 2, 3, 5, 7].map((days) => {
                  const isSel = selectedDurationDays === days;
                  return (
                    <TouchableOpacity
                      key={days}
                      onPress={() => handleSelectPresetDuration(days)}
                      style={[styles.presetChip, isSel && styles.presetChipActive]}
                    >
                      <Text style={[styles.presetText, isSel && styles.presetTextActive]}>
                        {days} Hari
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Live Subtotal */}
              <View style={styles.subtotalRow}>
                <Text style={styles.subtotalLabel}>
                  Subtotal Estimasi ({selectedDurationDays} hari):
                </Text>
                <Text style={styles.subtotalAmount}>{formatRupiah(calculatedSubtotal)}</Text>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Bottom CTA Bar */}
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomSubtotalLabel}>Total Sewa</Text>
            <Text style={styles.bottomSubtotal}>{formatRupiah(calculatedSubtotal)}</Text>
          </View>

          <TouchableOpacity
            onPress={handleAddToCart}
            disabled={addedSuccess}
            style={[styles.addCartBtn, addedSuccess && { backgroundColor: '#10B981' }]}
          >
            <Ionicons
              name={addedSuccess ? 'checkmark-circle' : 'cart'}
              size={18}
              color="#FFFFFF"
              style={{ marginRight: 6 }}
            />
            <Text style={styles.addCartBtnText}>
              {addedSuccess ? 'Berhasil Ditambahkan!' : 'Sewa Sekarang'}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#0F1115',
  },
  modalHeader: {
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
  modalHeaderTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 12,
  },
  heroImage: {
    width: '100%',
    height: 240,
    backgroundColor: '#000000',
  },
  bodyContent: {
    padding: 16,
    gap: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  brandTitle: {
    color: '#E85D04',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cameraTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  priceLabel: {
    color: '#9CA3AF',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  priceMain: {
    color: '#E85D04',
    fontSize: 16,
    fontWeight: '800',
  },
  descriptionText: {
    color: '#D1D5DB',
    fontSize: 12,
    lineHeight: 18,
  },
  guaranteeBox: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  guaranteeText: {
    color: '#10B981',
    fontSize: 11,
    lineHeight: 16,
    flex: 1,
    fontWeight: '500',
  },
  sectionCard: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#14171D',
    borderWidth: 1,
    borderColor: '#23272F',
    gap: 8,
  },
  sectionHeading: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  kitText: {
    color: '#9CA3AF',
    fontSize: 12,
    lineHeight: 18,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#1E232B',
  },
  specLabel: {
    color: '#9CA3AF',
    fontSize: 11,
  },
  specValue: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  calcCard: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#14171D',
    borderWidth: 1,
    borderColor: '#23272F',
    gap: 10,
  },
  calcSub: {
    color: '#9CA3AF',
    fontSize: 11,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2A2F3A',
    alignItems: 'center',
  },
  presetChipActive: {
    backgroundColor: '#E85D04',
    borderColor: '#E85D04',
  },
  presetText: {
    color: '#D1D5DB',
    fontSize: 11,
    fontWeight: '600',
  },
  presetTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#23272F',
  },
  subtotalLabel: {
    color: '#9CA3AF',
    fontSize: 11,
  },
  subtotalAmount: {
    color: '#FFFFFF',
    fontSize: 14,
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
  bottomSubtotalLabel: {
    color: '#9CA3AF',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  bottomSubtotal: {
    color: '#E85D04',
    fontSize: 16,
    fontWeight: '800',
  },
  addCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E85D04',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  addCartBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
