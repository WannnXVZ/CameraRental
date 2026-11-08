import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { user, login, logout } = useAuth();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('budi@example.com');
  const [password, setPassword] = useState('password123');
  const [name, setName] = useState('Budi Pratama');
  const [phone, setPhone] = useState('081289123456');

  if (!isOpen) return null;

  const handleLogin = () => {
    if (!email || !password) {
      Alert.alert('Perhatian', 'Harap isi email dan kata sandi.');
      return;
    }
    login(email, password);
    Alert.alert('Berhasil Masuk', `Selamat datang kembali di CameraRental!`);
    onClose();
  };

  const handleRegister = () => {
    if (!name || !email || !password || !phone) {
      Alert.alert('Perhatian', 'Harap lengkapi semua kolom pendaftaran.');
      return;
    }
    login(email, password);
    Alert.alert(
      'Registrasi Berhasil',
      'Akun berhasil dibuat. Silakan lengkapi verifikasi KTP untuk mulai menyewa.'
    );
    onClose();
  };

  const handleDemoUserVerified = () => {
    login('budi@example.com', 'password');
    Alert.alert('Login Demo Aktif', 'Masuk sebagai Budi Pratama (KTP Verified).');
    onClose();
  };

  const handleDemoUserNew = () => {
    login('citra@example.com', 'password');
    Alert.alert('Login Demo Aktif', 'Masuk sebagai Pelanggan Baru (Belum Verifikasi).');
    onClose();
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
          <Text style={styles.headerTitle}>
            {user ? 'Informasi Akun' : tab === 'login' ? 'Masuk ke Akun' : 'Daftar Akun Baru'}
          </Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
          {user ? (
            <View>
              <View style={styles.loggedInCard}>
                <View style={styles.userIconCircle}>
                  <Ionicons name="person" size={28} color="#E85D04" />
                </View>
                <Text style={styles.loggedInName}>{user.name}</Text>
                <Text style={styles.loggedInEmail}>{user.email}</Text>
                <Text style={styles.loggedInPhone}>{user.phone}</Text>

                <View style={styles.verifiedRow}>
                  <Ionicons name="shield-checkmark" size={16} color="#10B981" />
                  <Text style={styles.verifiedText}>
                    {user.is_ktp_verified ? 'Identitas Terverifikasi' : 'Belum Verifikasi KTP'}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => {
                  logout();
                  Alert.alert('Berhasil Keluar', 'Anda telah keluar dari akun.');
                }}
                style={styles.logoutBtn}
              >
                <Ionicons name="log-out-outline" size={18} color="#EF4444" />
                <Text style={styles.logoutBtnText}>Keluar dari Akun</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              {/* Tab Selector */}
              <View style={styles.tabContainer}>
                <TouchableOpacity
                  onPress={() => setTab('login')}
                  style={[styles.tabButton, tab === 'login' && styles.tabButtonActive]}
                >
                  <Text
                    style={[styles.tabButtonText, tab === 'login' && styles.tabButtonTextActive]}
                  >
                    Masuk
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setTab('register')}
                  style={[styles.tabButton, tab === 'register' && styles.tabButtonActive]}
                >
                  <Text
                    style={[styles.tabButtonText, tab === 'register' && styles.tabButtonTextActive]}
                  >
                    Daftar Baru
                  </Text>
                </TouchableOpacity>
              </View>

              {tab === 'login' ? (
                <View>
                  <Text style={styles.inputLabel}>Alamat Email</Text>
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="nama@email.com"
                    placeholderTextColor="#6B7280"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.textInput}
                  />

                  <Text style={styles.inputLabel}>Kata Sandi</Text>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#6B7280"
                    secureTextEntry
                    style={styles.textInput}
                  />

                  <TouchableOpacity onPress={handleLogin} style={styles.primaryBtn}>
                    <Text style={styles.primaryBtnText}>Masuk ke Akun</Text>
                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                  </TouchableOpacity>

                  {/* Demo Account Presets */}
                  <View style={styles.demoSection}>
                    <Text style={styles.demoHeader}>Quick Fill Akun Demo:</Text>
                    <TouchableOpacity onPress={handleDemoUserVerified} style={styles.demoChip}>
                      <Ionicons name="person-circle" size={16} color="#10B981" />
                      <Text style={styles.demoChipText}>Budi Pratama (Verified KTP)</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleDemoUserNew} style={styles.demoChip}>
                      <Ionicons name="person-circle-outline" size={16} color="#9CA3AF" />
                      <Text style={styles.demoChipText}>Citra Dewi (Pelanggan Baru)</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View>
                  <Text style={styles.inputLabel}>Nama Lengkap (sesuai KTP)</Text>
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Contoh: Budi Pratama"
                    placeholderTextColor="#6B7280"
                    style={styles.textInput}
                  />

                  <Text style={styles.inputLabel}>Nomor WhatsApp Aktif</Text>
                  <TextInput
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="081289123456"
                    placeholderTextColor="#6B7280"
                    keyboardType="phone-pad"
                    style={styles.textInput}
                  />

                  <Text style={styles.inputLabel}>Alamat Email</Text>
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="nama@email.com"
                    placeholderTextColor="#6B7280"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.textInput}
                  />

                  <Text style={styles.inputLabel}>Kata Sandi</Text>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Minimal 8 karakter"
                    placeholderTextColor="#6B7280"
                    secureTextEntry
                    style={styles.textInput}
                  />

                  <TouchableOpacity onPress={handleRegister} style={styles.primaryBtn}>
                    <Text style={styles.primaryBtnText}>Buat Akun Sekarang</Text>
                    <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#23272F',
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#23272F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#181B20',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#23272F',
    padding: 3,
    marginBottom: 20,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    minHeight: 44,
  },
  tabButtonActive: {
    backgroundColor: '#E85D04',
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  tabButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: '#14171D',
    borderWidth: 1,
    borderColor: '#23272F',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 16,
    minHeight: 46,
  },
  primaryBtn: {
    backgroundColor: '#E85D04',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 8,
    gap: 8,
    minHeight: 48,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  demoSection: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#23272F',
    gap: 8,
  },
  demoHeader: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  demoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#23272F',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    minHeight: 44,
  },
  demoChipText: {
    fontSize: 13,
    color: '#E5E7EB',
  },
  loggedInCard: {
    backgroundColor: '#14171D',
    borderWidth: 1,
    borderColor: '#23272F',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  userIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(232, 93, 4, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(232, 93, 4, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  loggedInName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  loggedInEmail: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 2,
  },
  loggedInPhone: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 12,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#10B981',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    paddingVertical: 12,
    borderRadius: 8,
    minHeight: 44,
  },
  logoutBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EF4444',
  },
});
