import React, { useState, useMemo } from 'react';
import { Search, Filter, X, SlidersHorizontal } from 'lucide-react';
import type { Camera, Category } from '../types';
import { CameraCard } from '../components/CameraCard';

interface CatalogPageProps {
  cameras: Camera[];
  categories: Category[];
  selectedCategorySlug: string;
  onSelectCategory: (slug: string) => void;
  onSelectCamera: (camera: Camera) => void;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({
  cameras,
  categories,
  selectedCategorySlug,
  onSelectCategory,
  onSelectCamera,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const brands = useMemo(() => {
    const set = new Set(cameras.map((c) => c.brand).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [cameras]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.slug === selectedCategorySlug),
    [categories, selectedCategorySlug]
  );

  const filteredCameras = useMemo(() => {
    return cameras
      .filter((camera) => {
        // Category filter
        if (selectedCategorySlug && selectedCategorySlug !== 'all') {
          const matchSlug =
            camera.category?.slug === selectedCategorySlug ||
            (selectedCategory
              ? camera.category_id === selectedCategory.id
              : camera.category_id === `cat-${selectedCategorySlug}`);
          if (!matchSlug) return false;
        }

        // Brand filter
        if (selectedBrand !== 'all' && camera.brand !== selectedBrand) {
          return false;
        }

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = camera.name.toLowerCase().includes(q);
          const matchBrand = camera.brand.toLowerCase().includes(q);
          const matchDesc = camera.description?.toLowerCase().includes(q) ?? false;
          if (!matchName && !matchBrand && !matchDesc) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.daily_price - b.daily_price;
        if (sortBy === 'price-desc') return b.daily_price - a.daily_price;
        return 0;
      });
  }, [cameras, selectedCategorySlug, selectedCategory, selectedBrand, searchQuery, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="border-b border-[#68899C]/30 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#F6F5EE] tracking-tight">
            Katalog Kamera & Lensa
          </h1>
          <p className="text-xs text-[#CED9D8] mt-1">
            Koleksi bodi kamera mirrorless, lensa g-master/L-series, dan gear sinema terawat siap
            produksi
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#68899C]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kamera, lensa, brand..."
            className="w-full pl-10 pr-9 py-2.5 bg-[#093552] border border-[#68899C]/40 rounded-xl text-xs text-[#F6F5EE] placeholder-[#CED9D8]/70 focus:border-[#D90B1A] transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-3 text-[#CED9D8] hover:text-[#F6F5EE]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-4">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => {
            const isSelected = (selectedCategorySlug || 'all') === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.slug)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-[#D90B1A] text-[#F6F5EE] shadow-md shadow-[#D90B1A]/20'
                    : 'bg-[#093552] text-[#CED9D8] border border-[#68899C]/35 hover:border-[#CED9D8]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Secondary Filter: Brand & Sort */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          {/* Brand Tags */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#CED9D8] flex items-center gap-1 font-semibold">
              <Filter className="w-3.5 h-3.5" />
              <span>Brand:</span>
            </span>
            {brands.map((brand) => (
              <button
                key={brand}
                onClick={() => setSelectedBrand(brand)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  selectedBrand === brand
                    ? 'bg-[#F6F5EE] text-[#061D33] font-bold'
                    : 'bg-[#093552] text-[#CED9D8] hover:text-[#F6F5EE] border border-[#68899C]/35'
                }`}
              >
                {brand === 'all' ? 'Semua Brand' : brand}
              </button>
            ))}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#CED9D8]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#093552] border border-[#68899C]/40 text-[#F6F5EE] text-xs rounded-lg px-3 py-1.5 focus:border-[#D90B1A]"
            >
              <option value="featured">Paling Populer</option>
              <option value="price-asc">Harga: Terendah ke Tertinggi</option>
              <option value="price-desc">Harga: Tertinggi ke Terendah</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Header Count */}
      <div className="text-xs text-[#CED9D8]">
        Menampilkan{' '}
        <strong className="text-[#F6F5EE] font-mono-tabular">{filteredCameras.length}</strong> gear
        kamera tersedia
      </div>

      {/* Camera Grid / Empty State (Antislop R-27) */}
      {filteredCameras.length === 0 ? (
        <div className="p-16 rounded-2xl bg-[#093552] border border-[#68899C]/35 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#061D33] border border-[#68899C]/40 flex items-center justify-center text-[#68899C] mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#F6F5EE]">Tidak Ada Gear yang Cocok</h3>
            <p className="text-xs text-[#CED9D8] mt-1 max-w-sm mx-auto">
              Kamera atau lensa dengan kata kunci "{searchQuery}" tidak ditemukan pada filter aktif.
            </p>
          </div>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedBrand('all');
              onSelectCategory('all');
            }}
            className="px-4 py-2 rounded-lg bg-[#D90B1A] hover:bg-[#8F101B] text-[#F6F5EE] text-xs font-bold transition-colors"
          >
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCameras.map((camera) => (
            <CameraCard key={camera.id} camera={camera} onSelect={onSelectCamera} />
          ))}
        </div>
      )}
    </div>
  );
};
