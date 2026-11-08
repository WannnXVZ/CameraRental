import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Camera, Category } from '../types';
import { mockCategories } from '../lib/api';

interface CatalogScreenProps {
  cameras: Camera[];
  onSelectCamera: (camera: Camera) => void;
}

export const CatalogScreen: React.FC<CatalogScreenProps> = ({ cameras, onSelectCamera }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const brands = ['all', 'Sony', 'Canon'];

  const filteredCameras = cameras.filter((c) => {
    if (selectedCategory !== 'all') {
      if (c.category_id !== `cat-${selectedCategory}`) return false;
    }
    if (selectedBrand !== 'all') {
      if (c.brand !== selectedBrand) return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = c.name.toLowerCase().includes(q);
      const matchBrand = c.brand.toLowerCase().includes(q);
      if (!matchName && !matchBrand) return false;
    }
    return true;
  });

  const formatRupiah = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  return (
    <View style={styles.container}>
      {/* Search Header */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#9CA3AF" style={{ marginRight: 8 }} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Cari kamera mirrorless, lensa..."
            placeholderTextColor="#6B7280"
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Banner Garansi */}
        <View style={styles.banner}>
          <View style={styles.bannerIcon}>
            <Ionicons name="shield-checkmark" size={20} color="#10B981" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitle}>Garansi 100% Sensor Bersih Steril</Text>
            <Text style={styles.bannerDesc}>
              Unit terawat, shutter count rendah, dan siap pakai untuk produksi Anda di Jakarta.
            </Text>
          </View>
        </View>

        {/* Category Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {mockCategories.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setSelectedCategory(cat.slug)}
                style={[styles.categoryPill, isSelected && styles.categoryPillActive]}
              >
                <Text
                  style={[styles.categoryPillText, isSelected && styles.categoryPillTextActive]}
                >
                  {cat.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Brand Selector */}
        <View style={styles.brandRow}>
          <Text style={styles.brandLabel}>Brand:</Text>
          {brands.map((b) => {
            const isSelected = selectedBrand === b;
            return (
              <TouchableOpacity
                key={b}
                onPress={() => setSelectedBrand(b)}
                style={[styles.brandPill, isSelected && styles.brandPillActive]}
              >
                <Text style={[styles.brandPillText, isSelected && styles.brandPillTextActive]}>
                  {b === 'all' ? 'Semua' : b}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Results Count */}
        <View style={styles.resultsHeader}>
          <Text style={styles.resultsText}>
            Menampilkan <Text style={styles.resultsTextBold}>{filteredCameras.length}</Text> gear
            kamera
          </Text>
        </View>

        {/* Camera List */}
        <View style={styles.cameraList}>
          {filteredCameras.map((camera) => (
            <TouchableOpacity
              key={camera.id}
              activeOpacity={0.85}
              onPress={() => onSelectCamera(camera)}
              style={styles.cameraCard}
            >
              <Image source={{ uri: camera.image_url }} style={styles.cameraImage} />

              <View style={styles.cameraContent}>
                <View style={styles.badgeRow}>
                  <Text style={styles.brandBadge}>{camera.brand.toUpperCase()}</Text>
                  <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={12} color="#E85D04" />
                    <Text style={styles.ratingText}>{camera.average_rating}</Text>
                  </View>
                </View>

                <Text style={styles.cameraName} numberOfLines={1}>
                  {camera.name}
                </Text>
                <Text style={styles.cameraKit} numberOfLines={2}>
                  {camera.kit_contents}
                </Text>

                <View style={styles.cardFooter}>
                  <View>
                    <Text style={styles.priceLabel}>Tarif Sewa</Text>
                    <Text style={styles.priceValue}>
                      {formatRupiah(camera.daily_price)}
                      <Text style={styles.pricePerDay}> /hari</Text>
                    </Text>
                  </View>

                  <View style={styles.detailBtn}>
                    <Text style={styles.detailBtnText}>Detail & Sewa</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1115',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#23272F',
    backgroundColor: '#14171D',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2A2F3A',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13,
  },
  banner: {
    margin: 16,
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#14171D',
    borderWidth: 1,
    borderColor: '#23272F',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bannerIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  bannerDesc: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 2,
    lineHeight: 16,
  },
  filterScroll: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2A2F3A',
  },
  categoryPillActive: {
    backgroundColor: '#E85D04',
    borderColor: '#E85D04',
  },
  categoryPillText: {
    color: '#D1D5DB',
    fontSize: 12,
    fontWeight: '600',
  },
  categoryPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
    gap: 8,
  },
  brandLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    marginRight: 4,
  },
  brandPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#181B20',
    borderWidth: 1,
    borderColor: '#2A2F3A',
  },
  brandPillActive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  brandPillText: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '600',
  },
  brandPillTextActive: {
    color: '#0F1115',
    fontWeight: '700',
  },
  resultsHeader: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  resultsText: {
    color: '#9CA3AF',
    fontSize: 12,
  },
  resultsTextBold: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  cameraList: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 16,
  },
  cameraCard: {
    backgroundColor: '#14171D',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#23272F',
    overflow: 'hidden',
  },
  cameraImage: {
    width: '100%',
    height: 180,
    backgroundColor: '#0A0C0E',
  },
  cameraContent: {
    padding: 14,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  brandBadge: {
    color: '#E85D04',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    color: '#D1D5DB',
    fontSize: 12,
    fontWeight: '600',
  },
  cameraName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  cameraKit: {
    color: '#9CA3AF',
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#23272F',
  },
  priceLabel: {
    color: '#9CA3AF',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  priceValue: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  pricePerDay: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '400',
  },
  detailBtn: {
    backgroundColor: '#E85D04',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  detailBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
