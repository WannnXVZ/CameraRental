import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

interface ProfileScreenProps {
  onOpenAuth: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ onOpenAuth }) => {
  const { user, logout } = useAuth();

  const handleOpenWhatsApp = () => {
    Linking.openURL(
      'https://wa.me/6281289123456?text=Halo%20Admin%20CameraRental,%20saya%20butuh%20bantuan'
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Akun Pelanggan</Text>
        <Text style={styles.headerSubtitle}>Profil & status verifikasi identitas</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      >
        {/* User Card */}
        {user ? (
          <View style={styles.profileCard}>
            <View style={styles.avatarCircle}>
              <Ionicons name="person" size={24} color="#E85D04" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
              <Text style={styles.userPhone}>{user.phone}</Text>

              <View style={styles.verifiedBadge}>
                <Ionicons name="shield-checkmark" size={14} color="#10B981" />
                <Text style={styles.verifiedText}>KTP Terverifikasi (Verified Customer)</Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.loginCard}>
            <Text style={styles.loginTitle}>Masuk ke Akun Anda</Text>
            <Text style={styles.loginDesc}>
              Masuk untuk melihat riwayat sewa dan mengunggah dokumen KTP.
            </Text>
            <TouchableOpacity onPress={onOpenAuth} style={styles.loginBtn}>
              <Text style={styles.loginBtnText}>Masuk / Daftar Akun</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Counter Info */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Lokasi Counter Toko Pusat</Text>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={18} color="#E85D04" style={{ marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.infoTitle}>Jl. Senayan Raya No. 45, Kebayoran Baru</Text>
              <Text style={styles.infoDesc}>Jakarta Selatan 12180 (Seberang Senayan City)</Text>
              <Text style={styles.infoHours}>Buka Setiap Hari: 08:00 - 21:00 WIB</Text>
            </View>
          </View>

          <TouchableOpacity onPress={handleOpenWhatsApp} style={styles.contactBtn}>
            <Ionicons name="logo-whatsapp" size={16} color="#10B981" />
            <Text style={styles.contactBtnText}>Konsultasi Lensa & Gear via WhatsApp</Text>
          </TouchableOpacity>
        </View>

        {/* Rental Policies */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Ketentuan Sewa Gear</Text>
          <View style={styles.policyRow}>
            <Ionicons name="checkmark-circle-outline" size={16} color="#10B981" />
            <Text style={styles.policyText}>
              KTP fisik asli wajib dititipkan saat serah terima unit.
            </Text>
          </View>
          <View style={styles.policyRow}>
            <Ionicons name="checkmark-circle-outline" size={16} color="#10B981" />
            <Text style={styles.policyText}>
              Toleransi keterlambatan 60 menit sebelum denda per jam dikenakan.
            </Text>
          </View>
          <View style={styles.policyRow}>
            <Ionicons name="checkmark-circle-outline" size={16} color="#10B981" />
            <Text style={styles.policyText}>Sensor steril diuji bersama sebelum serah terima.</Text>
          </View>
        </View>

        {/* Logout */}
        {user && (
          <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={18} color="#EF4444" />
            <Text style={styles.logoutBtnText}>Keluar Akun</Text>
          </TouchableOpacity>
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
  profileCard: {
    backgroundColor: '#14171D',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#23272F',
    padding: 16,
    flexDirection: 'row',
    gap: 14,
    marginBottom: 14,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2D333F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  userEmail: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 2,
  },
  userPhone: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 1,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 8,
  },
  verifiedText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '700',
  },
  loginCard: {
    backgroundColor: '#14171D',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#23272F',
    padding: 18,
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  loginTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  loginDesc: {
    color: '#9CA3AF',
    fontSize: 11,
    textAlign: 'center',
  },
  loginBtn: {
    backgroundColor: '#E85D04',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 6,
  },
  loginBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#14171D',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#23272F',
    padding: 14,
    marginBottom: 14,
    gap: 10,
  },
  cardHeading: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    gap: 10,
  },
  infoTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  infoDesc: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 2,
  },
  infoHours: {
    color: '#E85D04',
    fontSize: 10,
    marginTop: 2,
  },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2A2F3A',
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 4,
  },
  contactBtnText: {
    color: '#D1D5DB',
    fontSize: 11,
    fontWeight: '600',
  },
  policyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  policyText: {
    color: '#9CA3AF',
    fontSize: 11,
    lineHeight: 16,
    flex: 1,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 6,
  },
  logoutBtnText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '700',
  },
});
