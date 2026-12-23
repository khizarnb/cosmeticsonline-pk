import React, { useState, useEffect, useRef } from 'react';
import { Search, X, ArrowRight, Sparkles, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStoreData } from '../../context/StoreDataContext';
import { Product } from '../../types';
import { formatPKR, pluralize, handleImageError } from '../../utils/format';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const POPULAR_SEARCHES = [
  'COSRX Snail Mucin',
  'Beauty of Joseon',
  'Anua Heartleaf',
  'Niacinamide',
  'Lip Mask',
  'Centella',
  'Olaplex',
  'Dior',
];

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const { products, brands } = useStoreData();
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }

    const focusTimer = setTimeout(() => inputRef.current?.focus(), 50);
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();

  const matchingProducts: Product[] = trimmed
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(trimmed) ||
            p.brand.toLowerCase().includes(trimmed) ||
            p.category.toLowerCase().includes(trimmed) ||
            p.subCategory?.toLowerCase().includes(trimmed) ||
            p.skinConcern?.some((c) => c.toLowerCase().includes(trimmed))
        )
        .slice(0, 6)
    : [];

  const matchingBrands = trimmed
    ? brands.filter((b) => b.name.toLowerCase().includes(trimmed)).slice(0, 4)
    : [];

  const handleSelectProduct = (id: string) => {
    onClose();
    navigate(`/product/${id}`);
  };

  const handleSelectBrand = (slug: string) => {
    onClose();
    navigate(`/brand/${slug}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onClose();
      navigate(`/collection/all?search=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/60 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="Search products and brands"
    >
      <div className="w-full bg-[#F9F7F4] border-b border-[#E8D6C9] shadow-2xl animate-slideDown">
        <div className="max-w-5xl mx-auto px-4 py-5 sm:py-6">
          <div className="flex items-center justify-between gap-4 mb-3">
            <span className="text-[11px] uppercase tracking-widest text-[#7A4E5A] font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Instant Beauty Search
            </span>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-black hover:bg-[#E8D6C9]/40 transition-colors"
              aria-label="Close search"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skincare, makeup, brands or skin concerns..."
              className="w-full pl-12 pr-24 py-3.5 rounded-full bg-white border border-[#E8D6C9] text-sm sm:text-base text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7A4E5A] focus:border-transparent shadow-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-14 top-1/2 -translate-y-1/2 text-[11px] font-medium text-gray-400 hover:text-black uppercase tracking-wider"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black text-white hover:bg-[#7A4E5A] transition-colors"
              aria-label="Submit search"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {!trimmed && (
            <div className="mt-5 pt-4 border-t border-[#E8D6C9]/60">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-3 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-[#7A4E5A]" /> Popular Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="px-3.5 py-1.5 rounded-full bg-white border border-[#E8D6C9] text-xs font-medium text-gray-700 hover:border-black hover:text-black hover:bg-[#F9F7F4] transition-all"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {trimmed && (
            <div className="mt-5 max-h-[60vh] overflow-y-auto pr-1 no-scrollbar">
              {matchingBrands.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2">
                    Matching Brands ({matchingBrands.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {matchingBrands.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => handleSelectBrand(b.slug)}
                        className="px-4 py-2 rounded-lg bg-white border border-[#C8A5A1] text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors"
                      >
                        {b.name}{' '}
                        <span className="opacity-65">({pluralize(b.productCount, 'item')})</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-3">
                Products {matchingProducts.length > 0 ? `(${matchingProducts.length})` : ''}
              </h4>

              {matchingProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {matchingProducts.map((product) => (
                    <button
                      type="button"
                      key={product.id}
                      onClick={() => handleSelectProduct(product.id)}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-[#E8D6C9]/80 hover:border-[#7A4E5A] hover:shadow-md cursor-pointer transition-all group text-left"
                    >
                      <div className="w-14 h-14 rounded-lg bg-[#F9F7F4] flex-shrink-0 overflow-hidden">
                        <img
                          src={product.thumbnail}
                          alt={product.name}
                          onError={handleImageError}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block">
                          {product.brand}
                        </span>
                        <span className="text-xs font-medium text-black truncate block group-hover:text-[#7A4E5A] transition-colors">
                          {product.name}
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs font-bold text-black whitespace-nowrap">
                            {formatPKR(product.price)}
                          </span>
                          {product.originalPrice && product.originalPrice > product.price && (
                            <span className="text-[10px] text-gray-400 line-through whitespace-nowrap">
                              {formatPKR(product.originalPrice)}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <p className="text-sm text-gray-600">
                    No exact match found for "<span className="font-semibold text-black">{query}</span>".
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Try searching for broader keywords like "serum", "sunscreen", "COSRX", or "perfume".
                  </p>
                </div>
              )}

              {matchingProducts.length > 0 && (
                <div className="mt-4 text-center">
                  <button
                    onClick={handleSubmit}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-black hover:text-[#7A4E5A] transition-colors"
                  >
                    View all results for "{query}" <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="flex-1 cursor-pointer" onClick={onClose} />
    </div>
  );
};
