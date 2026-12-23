import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Filter, X, Sparkles, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useStoreData } from '../context/StoreDataContext';
import { ProductCard } from '../components/product/ProductCard';
import { QuickViewModal } from '../components/product/QuickViewModal';
import { Product } from '../types';
import { formatPKR, pluralize, slugify } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const KBEAUTY_BRANDS = [
  'COSRX',
  'Beauty of Joseon',
  'Anua',
  'LANEIGE',
  'Skin1004',
  'Round Lab',
  'Rom&nd',
  'Torriden',
  'Dr. Althea',
  'MISSHA',
  'Dear Klairs',
  "d'Alba",
];

export const CollectionPage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, brands } = useStoreData();

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const searchQuery = searchParams.get('search') || '';
  const typeParam = searchParams.get('type') || '';
  const concernParam = searchParams.get('concern') || '';
  const brandParam = searchParams.get('brand') || '';
  const sortParam = searchParams.get('sort') || 'featured';

  const [selectedBrands, setSelectedBrands] = useState<string[]>(brandParam ? [brandParam] : []);
  const [selectedConcerns, setSelectedConcerns] = useState<string[]>(
    concernParam ? [concernParam] : []
  );
  const [selectedSkinTypes, setSelectedSkinTypes] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(50000);
  const [sortBy, setSortBy] = useState<string>(sortParam);

  // Sync URL query filters whenever route or query string changes (e.g. clicking mega menu links)
  useEffect(() => {
    setSelectedBrands(brandParam ? [brandParam] : []);
    setSelectedConcerns(concernParam ? [concernParam] : []);
    setSelectedSkinTypes([]);
    setSortBy(sortParam || 'featured');
    setMaxPrice(50000);
    setInStockOnly(false);
  }, [categorySlug, concernParam, brandParam, sortParam, typeParam]);

  // Lock scroll & Escape close for mobile filter drawer
  useEffect(() => {
    if (!mobileFilterOpen) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileFilterOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileFilterOpen]);

  const categoryTitle = useMemo(() => {
    if (searchQuery) return `Search: "${searchQuery}"`;
    if (typeParam) return `${typeParam.charAt(0).toUpperCase() + typeParam.slice(1)} Collection`;
    if (!categorySlug || categorySlug === 'all') return 'All Beauty & Skincare';
    if (categorySlug === 'new-arrivals') return 'New Arrivals';
    if (categorySlug === 'bestsellers') return 'Trending Bestsellers';
    if (categorySlug === 'offers') return 'Special Offers & Savings';
    if (categorySlug === 'k-beauty') return 'K-Beauty Favourites';
    if (categorySlug === 'gift-sets') return 'Luxury Gift Sets & Bundles';
    return categorySlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }, [categorySlug, searchQuery, typeParam]);

  useDocumentTitle(categoryTitle);

  const collectionDescription = useMemo(() => {
    if (categorySlug === 'k-beauty') {
      return 'Glow-boosting Korean skincare & makeup essentials: snail mucin, soothing heartleaf, centella asiatica, and rice probiotic sun care.';
    }
    if (categorySlug === 'skincare') {
      return 'Hydrating essences, targeted active serums, barrier repair creams, soothing toners, and broad-spectrum SPF 50+ sunscreens.';
    }
    if (categorySlug === 'makeup') {
      return 'Weightless cushion compacts, glossy Korean lip tints, soft-focus eyeshadow quads, and radiant cheek blush.';
    }
    if (categorySlug === 'haircare') {
      return 'Bond-building hair oils and intensive weekly repair treatments for smoother, stronger, glossier hair.';
    }
    if (categorySlug === 'fragrance') {
      return 'Designer eau de parfums, luminous floral toilettes, and warm unisex amber signature scents.';
    }
    if (categorySlug === 'treatments') {
      return 'Concentrated active serums, ampoules, and targeted skin treatments designed to address visible concerns.';
    }
    if (categorySlug === 'gift-sets') {
      return 'Curated multi-step beauty gift boxes and routine bundles with built-in savings over individual items.';
    }
    if (categorySlug === 'offers') {
      return 'Limited-time savings and discounted beauty favourites across skincare, makeup, haircare, and fragrance.';
    }
    return 'Explore curated skincare, cosmetics, haircare, and fine fragrances with nationwide delivery across Pakistan.';
  }, [categorySlug]);

  const filteredProducts = useMemo(() => {
    const slug = (categorySlug || 'all').toLowerCase();

    return products.filter((p) => {
      // Category match (handles hyphenated slugs like 'gift-sets' -> 'Gift Sets')
      if (slug !== 'all') {
        if (slug === 'new-arrivals') {
          if (!p.isNewArrival) return false;
        } else if (slug === 'bestsellers') {
          if (!p.isBestseller) return false;
        } else if (slug === 'offers') {
          if (!p.discountPercent || p.discountPercent <= 0) return false;
        } else if (slug === 'k-beauty') {
          if (!KBEAUTY_BRANDS.includes(p.brand) && p.category !== 'K-Beauty') return false;
        } else if (slug === 'treatments') {
          const isTreatment =
            p.category === 'Treatments' ||
            /serum|ampoule|essence|treatment/i.test(p.subCategory || '');
          if (!isTreatment) return false;
        } else if (slugify(p.category) !== slug) {
          return false;
        }
      }

      // ?type= subCategory / keyword filter (used by mega menus)
      if (typeParam) {
        const t = typeParam.toLowerCase();
        const haystack = `${p.subCategory || ''} ${p.name} ${p.description}`.toLowerCase();
        if (t === 'moisturizer') {
          if (!/moisturiz|cream|lotion/.test(haystack)) return false;
        } else if (t === 'sunscreen') {
          if (!/sun|spf/.test(haystack)) return false;
        } else if (t === 'serum') {
          if (!/serum|essence|ampoule/.test(haystack)) return false;
        } else if (t === 'toner') {
          if (!/toner|mist|spray/.test(haystack)) return false;
        } else if (t === 'lip') {
          if (!/lip/.test(haystack)) return false;
        } else if (!haystack.includes(t)) {
          return false;
        }
      }

      // Search Query
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.subCategory || '').toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.ingredients || '').toLowerCase().includes(q) ||
          p.skinConcern?.some((c) => c.toLowerCase().includes(q));
        if (!matches) return false;
      }

      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;

      if (selectedConcerns.length > 0) {
        const hasConcern = p.skinConcern?.some((c) => selectedConcerns.includes(c));
        if (!hasConcern) return false;
      }

      if (selectedSkinTypes.length > 0) {
        const hasType = p.skinType?.some((t) => selectedSkinTypes.includes(t));
        if (!hasType) return false;
      }

      if (inStockOnly && !p.inStock) return false;

      if (p.price > maxPrice) return false;

      return true;
    });
  }, [
    products,
    categorySlug,
    typeParam,
    searchQuery,
    selectedBrands,
    selectedConcerns,
    selectedSkinTypes,
    inStockOnly,
    maxPrice,
  ]);

  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
    if (sortBy === 'price-asc') return list.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return list.sort((a, b) => b.price - a.price);
    if (sortBy === 'newest') return list.sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
    if (sortBy === 'bestselling') return list.sort((a, b) => b.reviewCount - a.reviewCount);
    if (sortBy === 'alpha-asc') return list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [filteredProducts, sortBy]);

  const toggleBrandFilter = (brandName: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brandName) ? prev.filter((b) => b !== brandName) : [...prev, brandName]
    );
  };

  const toggleConcernFilter = (concern: string) => {
    setSelectedConcerns((prev) =>
      prev.includes(concern) ? prev.filter((c) => c !== concern) : [...prev, concern]
    );
  };

  const toggleSkinTypeFilter = (type: string) => {
    setSelectedSkinTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleResetFilters = () => {
    setSelectedBrands([]);
    setSelectedConcerns([]);
    setSelectedSkinTypes([]);
    setInStockOnly(false);
    setMaxPrice(50000);
    setSortBy('featured');
    setSearchParams({});
  };

  const hasActiveFilters =
    selectedBrands.length > 0 ||
    selectedConcerns.length > 0 ||
    selectedSkinTypes.length > 0 ||
    inStockOnly ||
    maxPrice < 50000 ||
    Boolean(searchQuery) ||
    Boolean(typeParam);

  const filterPanelContent = (
    <div className="space-y-6 text-xs text-gray-700">
      {hasActiveFilters && (
        <div className="pb-4 border-b border-[#E8D6C9]">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold uppercase tracking-wider text-[11px] text-black">
              Active Filters
            </span>
            <button
              onClick={handleResetFilters}
              className="text-[11px] text-[#7A4E5A] hover:underline flex items-center gap-1 font-semibold"
            >
              <RotateCcw className="w-3 h-3" /> Clear All
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {selectedBrands.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => toggleBrandFilter(b)}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FAF7F5] border border-[#E8D6C9] rounded-full text-[10px] font-semibold text-black hover:border-red-400"
              >
                {b} <X className="w-3 h-3" />
              </button>
            ))}
            {selectedConcerns.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => toggleConcernFilter(c)}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FAF7F5] border border-[#E8D6C9] rounded-full text-[10px] font-semibold text-black hover:border-red-400"
              >
                {c} <X className="w-3 h-3" />
              </button>
            ))}
            {selectedSkinTypes.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => toggleSkinTypeFilter(t)}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FAF7F5] border border-[#E8D6C9] rounded-full text-[10px] font-semibold text-black hover:border-red-400"
              >
                {t} <X className="w-3 h-3" />
              </button>
            ))}
            {inStockOnly && (
              <button
                type="button"
                onClick={() => setInStockOnly(false)}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FAF7F5] border border-[#E8D6C9] rounded-full text-[10px] font-semibold text-black"
              >
                In Stock Only <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Availability */}
      <div className="pb-5 border-b border-[#E8D6C9]">
        <h4 className="font-bold text-xs uppercase tracking-wider text-black mb-3">Availability</h4>
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 accent-black"
          />
          <span className="text-xs">In Stock Items Only</span>
        </label>
      </div>

      {/* Price Range */}
      <div className="pb-5 border-b border-[#E8D6C9]">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-bold text-xs uppercase tracking-wider text-black">Price Range</h4>
          <span className="font-semibold text-black">Up to {formatPKR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min="1000"
          max="50000"
          step="500"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum price"
          className="w-full accent-black cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-gray-400 mt-1">
          <span>Rs. 1,000</span>
          <span>Rs. 50,000+</span>
        </div>
      </div>

      {/* Brand */}
      <div className="pb-5 border-b border-[#E8D6C9]">
        <h4 className="font-bold text-xs uppercase tracking-wider text-black mb-3">Brand</h4>
        <div className="space-y-2 max-h-52 overflow-y-auto pr-1 no-scrollbar">
          {brands
            .filter((b) => b.productCount > 0)
            .map((b) => (
              <label key={b.id} className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(b.name)}
                    onChange={() => toggleBrandFilter(b.name)}
                    className="w-4 h-4 rounded border-gray-300 accent-black"
                  />
                  <span className="text-xs group-hover:text-black">{b.name}</span>
                </div>
                <span className="text-[10px] text-gray-400">({b.productCount})</span>
              </label>
            ))}
        </div>
      </div>

      {/* Skin Concern */}
      <div className="pb-5 border-b border-[#E8D6C9]">
        <h4 className="font-bold text-xs uppercase tracking-wider text-black mb-3">Concern</h4>
        <div className="space-y-2">
          {[
            'Hydration',
            'Brightening',
            'Acne & Breakouts',
            'Barrier Repair',
            'Anti-Aging',
            'Sun Protection',
            'Hair Fall',
            'Sensitive Skin',
          ].map((concern) => (
            <label key={concern} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedConcerns.includes(concern)}
                onChange={() => toggleConcernFilter(concern)}
                className="w-4 h-4 rounded border-gray-300 accent-black"
              />
              <span className="text-xs group-hover:text-black">{concern}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Skin Type */}
      <div>
        <h4 className="font-bold text-xs uppercase tracking-wider text-black mb-3">Skin Type</h4>
        <div className="space-y-2">
          {['All Skin Types', 'Oily', 'Dry', 'Combination', 'Sensitive', 'Acne-Prone'].map(
            (type) => (
              <label key={type} className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={selectedSkinTypes.includes(type)}
                  onChange={() => toggleSkinTypeFilter(type)}
                  className="w-4 h-4 rounded border-gray-300 accent-black"
                />
                <span className="text-xs group-hover:text-black">{type}</span>
              </label>
            )
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full bg-[#F9F7F4] min-h-screen pb-16">
      {/* Breadcrumb */}
      <div className="border-b border-[#E8D6C9]/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 text-xs text-gray-500 flex items-center gap-2 flex-wrap">
          <Link to="/" className="hover:text-black">Home</Link>
          <span>/</span>
          <Link to="/collection/all" className="hover:text-black">Collections</Link>
          <span>/</span>
          <span className="font-semibold text-black">{categoryTitle}</span>
        </div>
      </div>

      {/* Category Banner */}
      <div className="bg-[#FAF7F5] border-b border-[#E8D6C9] py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#7A4E5A] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Curated Beauty Collection
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-black uppercase leading-tight">
              {categoryTitle}
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-sans">
              {collectionDescription}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E8D6C9] mb-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#E8D6C9] text-xs font-semibold text-black shadow-xs"
            >
              <Filter className="w-4 h-4" />
              <span>Filters{hasActiveFilters ? ' • Active' : ''}</span>
            </button>

            <span className="text-xs font-medium text-gray-500">
              Showing <strong className="text-black">{pluralize(sortedProducts.length, 'product')}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="collection-sort" className="text-xs font-medium text-gray-500 hidden sm:inline">
              Sort By:
            </label>
            <select
              id="collection-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#E8D6C9] text-xs font-semibold text-black focus:outline-none focus:ring-1 focus:ring-black cursor-pointer shadow-xs"
            >
              <option value="featured">Featured Curations</option>
              <option value="bestselling">Best Selling</option>
              <option value="newest">New Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="alpha-asc">Alphabetically: A–Z</option>
            </select>
          </div>
        </div>

        {/* Layout: Sidebar + Grid (no nested <main>) */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          <aside className="hidden lg:block bg-white p-6 rounded-2xl border border-[#E8D6C9] sticky top-32 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8D6C9] mb-4">
              <h3 className="font-serif text-lg font-bold text-black">Filter Collection</h3>
              <SlidersHorizontal className="w-4 h-4 text-[#7A4E5A]" />
            </div>
            {filterPanelContent}
          </aside>

          <div className="lg:col-span-3">
            {sortedProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 sm:p-12 text-center border border-[#E8D6C9] max-w-lg mx-auto space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#FAF7F5] mx-auto flex items-center justify-center text-[#7A4E5A]">
                  <Filter className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-black">
                  No products match your criteria
                </h3>
                <p className="text-xs text-gray-500">
                  Try clearing some filters or adjusting your price range to explore more items.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-6 py-2.5 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A] transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
                {sortedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={(p) => setQuickViewProduct(p)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs animate-fadeIn"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative w-4/5 max-w-sm bg-white h-full shadow-2xl flex flex-col z-50 animate-slideInLeft">
            <div className="p-4 border-b border-[#E8D6C9] flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-black">Filters</h3>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 rounded-full text-black hover:bg-gray-100"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 flex-1 overflow-y-auto no-scrollbar">
              {filterPanelContent}
            </div>
            <div className="p-4 border-t border-[#E8D6C9] bg-[#FAF7F5]">
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-3 rounded-xl bg-black text-white text-xs font-bold uppercase tracking-wider"
              >
                Show {pluralize(sortedProducts.length, 'Result')}
              </button>
            </div>
          </div>
        </div>
      )}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
