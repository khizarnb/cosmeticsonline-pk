import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Eye, Check } from 'lucide-react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatPKR, handleImageError } from '../../utils/format';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onQuickView,
  className = '',
}) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [isAdded, setIsAdded] = useState(false);

  const isFavorited = isInWishlist(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock) return;
    addToCart(product, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1800);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleQuickViewClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) onQuickView(product);
  };

  return (
    <div
      className={`group relative bg-white rounded-2xl border border-[#E8D6C9]/80 overflow-hidden hover:shadow-luxury-hover hover:border-[#C8A5A1] transition-all duration-300 flex flex-col justify-between select-none ${className}`}
    >
      <div className="flex flex-col flex-1">
        {/* Image Container */}
        <div className="relative aspect-square w-full bg-[#FAF7F5] overflow-hidden">
          <Link to={`/product/${product.id}`} className="block w-full h-full">
            <img
              src={product.thumbnail}
              alt={product.name}
              loading="lazy"
              onError={handleImageError}
              className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
            />
          </Link>

          {/* Badges */}
          {product.discountPercent && product.discountPercent > 0 ? (
            <span className="absolute top-2.5 left-2.5 bg-[#7A4E5A] text-white text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md shadow-xs">
              -{product.discountPercent}%
            </span>
          ) : product.isNewArrival ? (
            <span className="absolute top-2.5 left-2.5 bg-[#000000] text-white text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md shadow-xs">
              New
            </span>
          ) : null}

          {!product.inStock && (
            <span className="absolute bottom-2.5 left-2.5 bg-black/75 text-white text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded">
              Sold Out
            </span>
          )}

          {/* Action Buttons */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
            <button
              onClick={handleToggleWishlist}
              className={`p-1.5 sm:p-2 rounded-full backdrop-blur-xs transition-all duration-200 ${
                isFavorited
                  ? 'bg-[#7A4E5A] text-white shadow-md'
                  : 'bg-white/90 text-gray-700 hover:text-[#7A4E5A] hover:bg-white shadow-xs'
              }`}
              aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isFavorited ? 'fill-current' : ''}`} />
            </button>

            {onQuickView && (
              <button
                onClick={handleQuickViewClick}
                className="p-2 rounded-full bg-white/90 text-gray-700 hover:text-black hover:bg-white shadow-xs opacity-0 group-hover:opacity-100 transition-opacity hidden sm:flex items-center justify-center"
                aria-label="Quick view"
              >
                <Eye className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="p-3 sm:p-4 flex flex-col justify-between flex-1">
          <div>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-0.5 truncate">
              {product.brand}
            </span>

            <Link to={`/product/${product.id}`}>
              <h3 className="text-xs font-medium font-sans text-black line-clamp-2 min-h-[2.4em] hover:text-[#7A4E5A] transition-colors leading-snug">
                {product.name}
              </h3>
            </Link>

            <p className="text-[10px] sm:text-[11px] text-gray-400 mt-0.5 truncate">{product.size}</p>

            <div className="flex items-center gap-1 mt-1.5">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-current flex-shrink-0" />
              <span className="text-[11px] font-bold text-gray-800">{product.rating.toFixed(1)}</span>
              <span className="text-[10px] text-gray-400">({product.reviewCount.toLocaleString()})</span>
            </div>
          </div>

          <div className="mt-2.5 pt-2 border-t border-gray-100 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xs sm:text-sm font-bold text-black font-sans whitespace-nowrap">
              {formatPKR(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[10px] sm:text-xs text-gray-400 line-through whitespace-nowrap">
                {formatPKR(product.originalPrice)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Add To Bag CTA */}
      <div className="px-3 pb-3 sm:px-4 sm:pb-4">
        <button
          onClick={handleAddToCart}
          disabled={!product.inStock}
          className={`w-full py-2.5 px-2.5 rounded-xl text-[11px] sm:text-xs font-semibold tracking-wide flex items-center justify-center gap-1.5 transition-all shadow-xs ${
            !product.inStock
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : isAdded
              ? 'bg-green-700 text-white'
              : 'bg-black text-white hover:bg-[#7A4E5A] active:scale-98'
          }`}
        >
          {isAdded ? (
            <>
              <Check className="w-3.5 h-3.5" /> Added
            </>
          ) : !product.inStock ? (
            'Out of Stock'
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" /> Add to Bag
            </>
          )}
        </button>
      </div>
    </div>
  );
};
