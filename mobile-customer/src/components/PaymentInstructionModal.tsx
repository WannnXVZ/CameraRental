import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Booking } from '../types';
import { mobileApi } from '../lib/api';

interface PaymentInstructionModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
  onViewOrders: () => void;
}

export const PaymentInstructionModal: React.FC<PaymentInstructionModalProps> = ({
  booking,
  isOpen,
  onClose,
  onViewOrders,
}) => {
  const [proofUploaded, setProofUploaded] = useState(booking?.payment_proof_submitted || false);
  const [docUploaded, setDocUploaded] = useState(booking?.guarantee_doc_submitted || false);
  const [copiedAccount, setCopiedAccount] = useState(false);

  if (!isOpen || !booking) return null;

  const formatRupiah = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  const handleCopyAccount = () => {
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleUploadProof = async () => {
    await mobileApi.submitPaymentProof(booking.id);
    setProofUploaded(true);
    Alert.alert(
      'Bukti Transfer Terkirim',
      'Bukti mutasi transfer berhasil diunggah. Admin akan segera memverifikasi pesanan Anda.'
    );
  };

  const handleUploadDoc = async () => {
    await mobileApi.submitGuaranteeDoc(booking.id);
    setDocUploaded(true);
    Alert.alert(
      'KTP Berhasil Disimpan',
      'Dokumen identitas jaminan berhasil diunggah dan terenkripsi aman.'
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
          <Text style={styles.headerTitle}>Instruksi Pembayaran</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Success Badge */}
          <View style={styles.successBadgeCard}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            <View style={{ flex: 1 }}>
              <Text style={styles.successTitle}>Booking Berhasil Dibuat!</Text>
              <Text style={styles.successDesc}>
                Selesaikan pembayaran sebelum batas waktu berakhir.
              </Text>
            </View>
          </View>

          {/* Booking Code Card */}
          <View style={styles.codeCard}>
            <View>
              <Text style={styles.codeLabel}>Kode Booking</Text>
              <Text style={styles.codeValue}>{booking.booking_code}</Text>
            </View>
            <View style={styles.timerBox}>
              <Ionicons name="time-outline" size={16} color="#E85D04" />
              <Text style={styles.timerText}>02:59:00</Text>
            </View>
          </View>

          {/* Bank Transfer Box */}
          <View style={styles.bankCard}>
            <Text style={styles.bankHeading}>Rekening Tujuan Transfer (BCA)</Text>

            <View style={styles.accountBox}>
              <View>
                <Text style={styles.accountLabel}>Nomor Virtual Account</Text>
                <Text style={styles.accountNumber}>8270 1928 3341</Text>
              </View>

              <TouchableOpacity onPress={handleCopyAccount} style={styles.copyBtn}>
                <Ionicons
                  name={copiedAccount ? 'checkmark' : 'copy-outline'}
                  size={16}
                  color={copiedAccount ? '#10B981' : '#FFFFFF'}
                />
                <Text style={styles.copyBtnText}>{copiedAccount ? 'Tersalin' : 'Salin'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.holderRow}>
              <Text style={styles.holderLabel}>Atas Nama:</Text>
              <Text style={styles.holderVal}>PT CAMERA RENTAL INDONESIA</Text>
            </View>

            <View style={styles.amountBox}>
              <Text style={styles.amountLabel}>Total Pembayaran Pas:</Text>
              <Text style={styles.amountVal}>{formatRupiah(booking.total_amount)}</Text>
            </View>
          </View>

          {/* Upload Proof */}
          <View style={styles.uploadCard}>
            <View style={styles.uploadHeader}>
              <Ionicons name="cloud-upload-outline" size={18} color="#E85D04" />
              <Text style={styles.uploadTitle}>1. Unggah Bukti Struk Transfer</Text>
            </View>

            {proofUploaded ? (
              <View style={styles.uploadedBox}>
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text style={styles.uploadedText}>
                  Bukti transfer berhasil diunggah (Menunggu Verifikasi Admin)
                </Text>
              </View>
            ) : (
              <TouchableOpacity onPress={handleUploadProof} style={styles.uploadBtn}>
                <Ionicons name="image-outline" size={20} color="#E85D04" />
                <Text style={styles.uploadBtnText}>Pilih Foto Struk / Screenshot M-Banking</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Upload Guarantee Doc */}
          <View style={styles.uploadCard}>
            <View style={styles.uploadHeader}>
              <Ionicons name="id-card-outline" size={18} color="#E85D04" />
              <Text style={styles.uploadTitle}>2. Unggah Foto e-KTP Jaminan Identitas</Text>
            </View>

            {docUploaded ? (
              <View style={styles.uploadedBox}>
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text style={styles.uploadedText}>Foto KTP asli berhasil tersimpan aman</Text>
              </View>
            ) : (
              <TouchableOpacity onPress={handleUploadDoc} style={styles.uploadBtn}>
                <Ionicons name="camera-outline" size={20} color="#E85D04" />
                <Text style={styles.uploadBtnText}>Ambil Foto e-KTP Jelas</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>

        {/* Bottom Done Bar */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            onPress={() => {
              onClose();
              onViewOrders();
            }}
            style={styles.doneBtn}
          >
            <Text style={styles.doneBtnText}>Cek Status di Pesanan Saya</Text>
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
  successBadgeCard: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  successTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  successDesc: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 2,
  },
  codeCard: {
    backgroundColor: '#14171D',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#23272F',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  codeLabel: {
    color: '#9CA3AF',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  codeValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  timerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#181B20',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  timerText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  bankCard: {
    backgroundColor: '#14171D',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#23272F',
    padding: 14,
    marginBottom: 14,
    gap: 10,
  },
  bankHeading: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  accountBox: {
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2A2F3A',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  accountLabel: {
    color: '#9CA3AF',
    fontSize: 10,
  },
  accountNumber: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#2A2F3A',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  copyBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  holderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  holderLabel: {
    color: '#9CA3AF',
    fontSize: 11,
  },
  holderVal: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  amountBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#23272F',
  },
  amountLabel: {
    color: '#9CA3AF',
    fontSize: 11,
  },
  amountVal: {
    color: '#E85D04',
    fontSize: 16,
    fontWeight: '800',
  },
  uploadCard: {
    backgroundColor: '#14171D',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#23272F',
    padding: 14,
    marginBottom: 14,
    gap: 10,
  },
  uploadHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  uploadTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  uploadBtn: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#2A2F3A',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#181B20',
  },
  uploadBtnText: {
    color: '#D1D5DB',
    fontSize: 11,
    fontWeight: '600',
  },
  uploadedBox: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  uploadedText: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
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
  doneBtn: {
    backgroundColor: '#E85D04',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
