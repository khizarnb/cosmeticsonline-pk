import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Star, ShoppingBag, Heart, Check, ArrowRight, ShieldCheck } from 'lucide-react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatPKR, pluralize, handleImageError } from '../../utils/format';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isAdded, setIsAdded] = useState(false);

  // Reset modal state whenever a different product is opened
  useEffect(() => {
    setQuantity(1);
    setSelectedImageIndex(0);
    setIsAdded(false);
  }, [product?.id]);

  // Close on Escape and lock body scroll
  useEffect(() => {
    if (!product) return;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const isFavorited = isInWishlist(product.id);

  const handleAddToCart = () => {
    if (!product.inStock) return;
    addToCart(product, quantity);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      onClose();
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${product.name}`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#E8D6C9] max-h-[90vh] flex flex-col md:flex-row animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-20 p-2 rounded-full bg-white/95 text-black hover:bg-gray-100 transition-colors shadow-xs"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Image Preview */}
        <div className="md:w-1/2 bg-[#FAF7F5] p-5 flex flex-col justify-between items-center border-b md:border-b-0 md:border-r border-[#E8D6C9]">
          <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-white">
            <img
              src={product.images[selectedImageIndex] || product.thumbnail}
              alt={product.name}
              onError={handleImageError}
              className="w-full h-full object-cover"
            />
            {product.discountPercent && product.discountPercent > 0 && (
              <span className="absolute top-3 left-3 bg-[#7A4E5A] text-white text-xs font-bold px-2.5 py-0.5 rounded">
                -{product.discountPercent}%
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-2 mt-4">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`w-12 h-12 rounded-lg border-2 overflow-hidden bg-white transition-all ${
                    selectedImageIndex === idx
                      ? 'border-black'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                  aria-label={`View image ${idx + 1}`}
                >
                  <img
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    onError={handleImageError}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Actions */}
        <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto no-scrollbar">
          <div>
            <div className="flex items-center justify-between gap-2 pr-8">
              <span className="text-[11px] font-bold uppercase tracking-widest text-gray-500">
                {product.brand}
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                  product.inStock ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'
                }`}
              >
                {product.inStock ? `In Stock (${product.stockQuantity})` : 'Out of Stock'}
              </span>
            </div>

            <h2 className="font-serif text-xl sm:text-2xl font-bold text-black mt-1.5 leading-snug">
              {product.name}
            </h2>

            <div className="flex items-center gap-2 mt-2">
              <Star className="w-4 h-4 text-amber-500 fill-current" />
              <span className="text-xs font-bold text-gray-800">{product.rating.toFixed(1)}</span>
              <span className="text-xs text-gray-400">
                ({pluralize(product.reviewCount, 'review')})
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-xl sm:text-2xl font-bold text-black font-sans whitespace-nowrap">
                {formatPKR(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-gray-400 line-through whitespace-nowrap">
                  {formatPKR(product.originalPrice)}
                </span>
              )}
            </div>

            <p className="text-xs text-gray-600 mt-3 line-clamp-3 leading-relaxed">
              {product.description}
            </p>

            <div className="mt-4 p-2.5 rounded-xl bg-[#F9F7F4] border border-[#E8D6C9] flex items-center gap-2 text-xs text-gray-700">
              <ShieldCheck className="w-4 h-4 text-[#7A4E5A] flex-shrink-0" />
              <span>7-day unopened return guarantee • Cash on Delivery across Pakistan</span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center border border-[#E8D6C9] rounded-xl bg-[#F9F7F4] p-1">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-2.5 py-1 text-sm font-bold text-gray-600 hover:text-black"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="px-2.5 text-sm font-bold text-black">{quantity}</span>
                <button
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, product.stockQuantity), q + 1))
                  }
                  disabled={!product.inStock || quantity >= product.stockQuantity}
                  className="px-2.5 py-1 text-sm font-bold text-gray-600 hover:text-black disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all ${
                  !product.inStock
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : isAdded
                    ? 'bg-green-700 text-white'
                    : 'bg-black text-white hover:bg-[#7A4E5A]'
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="w-4 h-4" /> Added!
                  </>
                ) : !product.inStock ? (
                  'Out of Stock'
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" /> Add to Bag
                  </>
                )}
              </button>

              <button
                onClick={() => toggleWishlist(product)}
                className={`p-3 rounded-xl border border-[#E8D6C9] transition-colors ${
                  isFavorited
                    ? 'bg-[#7A4E5A] text-white'
                    : 'bg-white text-gray-700 hover:text-[#7A4E5A]'
                }`}
                aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
              </button>
            </div>

            <Link
              to={`/product/${product.id}`}
              onClick={onClose}
              className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-black pt-1"
            >
              <span>View full product specifications & reviews</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
