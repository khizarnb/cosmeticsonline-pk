import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Star,
  ShoppingBag,
  Heart,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
  ChevronRight,
  MessageSquarePlus,
  ZoomIn,
} from 'lucide-react';
import { useStoreData } from '../context/StoreDataContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { ProductCard } from '../components/product/ProductCard';
import { formatPKR, pluralize, slugify, handleImageError } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const ProductDetailPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const { products, brands, getProductById, addReviewToProduct } = useStoreData();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();

  const product = getProductById(productId || '');

  useDocumentTitle(product ? `${product.name} — ${product.brand}` : 'Product Not Found');

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'benefits' | 'howTo' | 'ingredients' | 'specs'>('benefits');
  const [isAdded, setIsAdded] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  // Review states
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Recently viewed IDs
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);

  // Reset UI state cleanly when switching between products
  useEffect(() => {
    setSelectedImageIndex(0);
    setQuantity(1);
    setActiveTab('benefits');
    setIsAdded(false);
    setIsZoomed(false);
    setShowReviewForm(false);
    setReviewSubmitted(false);
    setReviewerName('');
    setReviewTitle('');
    setReviewComment('');
    setReviewRating(5);

    if (productId) {
      try {
        const stored = localStorage.getItem('cosmetics_recently_viewed');
        const list: string[] = stored ? JSON.parse(stored) : [];
        const previous = list.filter((id) => id !== productId);
        setRecentlyViewedIds(previous);
        const updated = [productId, ...previous].slice(0, 6);
        localStorage.setItem('cosmetics_recently_viewed', JSON.stringify(updated));
      } catch (e) {
        console.warn('Recently viewed error:', e);
      }
    }
  }, [productId]);

  const brandSlug = useMemo(() => {
    if (!product) return '';
    const match = brands.find(
      (b) => b.name.trim().toLowerCase() === product.brand.trim().toLowerCase()
    );
    return match ? match.slug : slugify(product.brand);
  }, [brands, product]);

  const recentlyViewedProducts = useMemo(() => {
    return recentlyViewedIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 4);
  }, [recentlyViewedIds, products]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-black">Product Not Found</h1>
        <p className="text-sm text-gray-500">
          The item you are looking for is unavailable or has been moved.
        </p>
        <Link
          to="/collection/all"
          className="inline-block px-6 py-3 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A]"
        >
          Explore All Products
        </Link>
      </div>
    );
  }

  const isFavorited = isInWishlist(product.id);

  const handleAddToCart = () => {
    if (!product.inStock) return;
    addToCart(product, quantity, undefined, true);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (!product.inStock) return;
    addToCart(product, quantity, undefined, false);
    navigate('/checkout');
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewComment.trim()) return;

    addReviewToProduct(product.id, {
      author: reviewerName.trim(),
      rating: reviewRating,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      title: reviewTitle.trim() || 'Customer Review',
      comment: reviewComment.trim(),
      verifiedBuyer: false,
    });

    setReviewSubmitted(true);
    setShowReviewForm(false);
    setReviewerName('');
    setReviewTitle('');
    setReviewComment('');
    setReviewRating(5);
  };

  const handleMouseMoveZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const relatedProducts = products
    .filter(
      (p) =>
        p.id !== product.id && (p.category === product.category || p.brand === product.brand)
    )
    .slice(0, 4);

  const activeImage = product.images[selectedImageIndex] || product.thumbnail;
  const categorySlug = slugify(product.category);

  return (
    <div className="w-full bg-[#F9F7F4] min-h-screen pb-24 lg:pb-20">
      {/* Breadcrumb */}
      <div className="border-b border-[#E8D6C9]/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 text-xs text-gray-500 flex items-center gap-2 flex-wrap">
          <Link to="/" className="hover:text-black">Home</Link>
          <span>/</span>
          <Link to={`/collection/${categorySlug}`} className="hover:text-black">
            {product.category}
          </Link>
          <span>/</span>
          <Link to={`/brand/${brandSlug}`} className="hover:text-black">
            {product.brand}
          </Link>
          <span>/</span>
          <span className="font-semibold text-black truncate max-w-[200px] sm:max-w-xs">
            {product.name}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Gallery with hover zoom */}
          <div className="lg:col-span-6 space-y-4">
            <div
              className="relative aspect-square w-full rounded-3xl bg-white border border-[#E8D6C9] overflow-hidden shadow-sm cursor-zoom-in"
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
              onMouseMove={handleMouseMoveZoom}
            >
              <img
                src={activeImage}
                alt={product.name}
                onError={handleImageError}
                className="w-full h-full object-cover transition-transform duration-300 ease-out"
                style={{
                  transform: isZoomed ? 'scale(1.6)' : 'scale(1)',
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                }}
              />

              {product.discountPercent && product.discountPercent > 0 && (
                <span className="absolute top-4 left-4 bg-[#7A4E5A] text-white text-xs font-bold px-3 py-1 rounded-md shadow-xs pointer-events-none">
                  -{product.discountPercent}% OFF
                </span>
              )}

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist(product);
                }}
                className={`absolute top-4 right-4 p-3 rounded-full backdrop-blur-xs shadow-md transition-all ${
                  isFavorited
                    ? 'bg-[#7A4E5A] text-white'
                    : 'bg-white/95 text-gray-700 hover:text-[#7A4E5A] hover:bg-white'
                }`}
                aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
              </button>

              <span className="hidden sm:inline-flex items-center gap-1 absolute bottom-3 right-3 bg-white/90 text-gray-600 text-[10px] font-medium px-2.5 py-1 rounded-full pointer-events-none shadow-xs">
                <ZoomIn className="w-3 h-3" /> Hover to zoom
              </span>
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`w-20 h-20 rounded-2xl border-2 overflow-hidden bg-white flex-shrink-0 transition-all ${
                      selectedImageIndex === idx
                        ? 'border-black shadow-md'
                        : 'border-[#E8D6C9] opacity-70 hover:opacity-100'
                    }`}
                    aria-label={`View photo ${idx + 1}`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      onError={handleImageError}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Info & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <Link
                to={`/brand/${brandSlug}`}
                className="text-xs font-bold uppercase tracking-[0.22em] text-[#7A4E5A] hover:underline inline-block mb-1"
              >
                {product.brand}
              </Link>

              <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-black leading-tight">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-2.5 mt-2 text-xs">
                <span className="text-gray-500 font-medium">Size: {product.size}</span>
                <span className="text-gray-300">•</span>
                <span
                  className={`font-semibold px-2 py-0.5 rounded ${
                    product.inStock
                      ? 'text-green-700 bg-green-50'
                      : 'text-red-700 bg-red-50'
                  }`}
                >
                  {product.inStock
                    ? `In Stock (${product.stockQuantity} available)`
                    : 'Out of Stock'}
                </span>
              </div>

              <div className="flex items-center gap-2 mt-3">
                <div className="flex text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating) ? 'fill-current' : 'text-gray-200'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-black">{product.rating.toFixed(1)}</span>
                <a href="#reviews" className="text-xs text-gray-500 hover:underline">
                  ({pluralize(product.reviewCount, 'review')})
                </a>
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E8D6C9] flex flex-wrap items-baseline justify-between gap-2 shadow-xs">
              <div className="flex items-baseline gap-3">
                <span className="font-sans text-2xl sm:text-3xl font-bold text-black whitespace-nowrap">
                  {formatPKR(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-sm sm:text-base text-gray-400 line-through whitespace-nowrap">
                    {formatPKR(product.originalPrice)}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-semibold text-gray-500 uppercase">
                Free Delivery over Rs. 5,000
              </span>
            </div>

            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-sans">
              {product.description}
            </p>

            {/* Purchase CTAs */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[#E8D6C9] rounded-xl bg-white p-1 shadow-xs">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={!product.inStock}
                    className="w-9 h-9 flex items-center justify-center font-bold text-gray-600 hover:text-black disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="w-9 text-center text-sm font-bold text-black">{quantity}</span>
                  <button
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, product.stockQuantity), q + 1))
                    }
                    disabled={!product.inStock || quantity >= product.stockQuantity}
                    className="w-9 h-9 flex items-center justify-center font-bold text-gray-600 hover:text-black disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={!product.inStock}
                  className={`flex-1 py-3.5 px-6 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md ${
                    !product.inStock
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed shadow-none'
                      : isAdded
                      ? 'bg-green-700 text-white'
                      : 'bg-black text-white hover:bg-[#7A4E5A] active:scale-98'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-4 h-4" /> Added to Bag!
                    </>
                  ) : !product.inStock ? (
                    'Out of Stock'
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" /> Add to Bag
                    </>
                  )}
                </button>
              </div>

              <button
                onClick={handleBuyNow}
                disabled={!product.inStock}
                className="w-full py-3.5 px-6 rounded-xl bg-[#7A4E5A] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#5C3642] disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed transition-all shadow-sm"
              >
                {product.inStock ? 'Buy Now — Fast Checkout' : 'Currently Unavailable'}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7F5] border border-[#E8D6C9] space-y-2.5 text-xs text-gray-700">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#7A4E5A] flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Sourcing Promise:</strong> Curated beauty catalog preview. Replace demo SKUs with authorized distributor inventory before live sales.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#7A4E5A] flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Nationwide Shipping:</strong> Major cities in 1–2 business days; other areas in 2–4 business days.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <RotateCcw className="w-4 h-4 text-[#7A4E5A] flex-shrink-0 mt-0.5" />
                <span>
                  <strong>7-Day Returns:</strong> Return eligible within 7 days if unopened in original packaging.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Tabs */}
        <div className="mt-14 bg-white rounded-3xl border border-[#E8D6C9] p-6 sm:p-10 shadow-xs">
          <div className="flex border-b border-[#E8D6C9] gap-5 sm:gap-8 overflow-x-auto no-scrollbar">
            {[
              { id: 'benefits', label: 'Key Benefits' },
              { id: 'howTo', label: 'How to Use' },
              { id: 'ingredients', label: 'Full Ingredients' },
              { id: 'specs', label: 'Specifications' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`pb-4 text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-b-2 border-black text-black'
                    : 'text-gray-400 hover:text-black'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="pt-6 text-xs sm:text-sm text-gray-700 leading-relaxed font-sans">
            {activeTab === 'benefits' && (
              <ul className="space-y-2.5">
                {product.keyBenefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#7A4E5A] flex-shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}

            {activeTab === 'howTo' && (
              <div className="space-y-3">
                <p>{product.howToUse}</p>
                <div className="p-3 bg-[#FAF7F5] rounded-xl border border-[#E8D6C9] text-xs text-gray-600">
                  <strong>Patch-Test Reminder:</strong> Test new active treatments on your inner arm for 24 hours before full facial use.
                </div>
              </div>
            )}

            {activeTab === 'ingredients' && (
              <div className="space-y-2">
                <p className="font-mono text-xs text-gray-600 leading-relaxed bg-[#FAF7F5] p-4 rounded-xl border border-[#E8D6C9]">
                  {product.ingredients}
                </p>
                <p className="text-[11px] text-gray-400 italic">
                  Ingredients may change by batch; refer to the manufacturer packaging for the latest list.
                </p>
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.specifications ? (
                  Object.entries(product.specifications).map(([key, val]) => (
                    <div
                      key={key}
                      className="p-3 bg-[#FAF7F5] rounded-xl border border-[#E8D6C9] flex justify-between gap-4 text-xs"
                    >
                      <span className="font-semibold text-black">{key}</span>
                      <span className="text-gray-600 text-right">{val}</span>
                    </div>
                  ))
                ) : (
                  <p>Standard retail packaging.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Customer Reviews */}
        <section
          id="reviews"
          className="mt-12 bg-white rounded-3xl border border-[#E8D6C9] p-6 sm:p-10 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8D6C9]">
            <div>
              <h2 className="font-serif text-2xl font-bold text-black">Customer Reviews</h2>
              <div className="flex items-center gap-2 mt-1">
                <Star className="w-4 h-4 text-amber-500 fill-current" />
                <span className="text-sm font-bold text-black">{product.rating.toFixed(1)} out of 5</span>
                <span className="text-xs text-gray-400">
                  ({pluralize(product.reviewCount, 'review')})
                </span>
              </div>
            </div>

            <button
              onClick={() => setShowReviewForm((prev) => !prev)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A] transition-colors self-start sm:self-auto"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span>{showReviewForm ? 'Close Form' : 'Write a Review'}</span>
            </button>
          </div>

          {showReviewForm && (
            <form
              onSubmit={handleAddReview}
              className="my-6 p-5 sm:p-6 rounded-2xl bg-[#FAF7F5] border border-[#E8D6C9] space-y-4"
            >
              <h3 className="font-serif text-lg font-bold text-black">Share Your Experience</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="e.g. Mahnoor (Islamabad)"
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E8D6C9] bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Rating</label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E8D6C9] bg-white text-xs"
                  >
                    <option value={5}>5 Stars — Exceptional</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Average</option>
                    <option value={2}>2 Stars — Below Expectations</option>
                    <option value={1}>1 Star — Disappointed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Headline</label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="e.g. Lightweight and soothing"
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E8D6C9] bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Review *</label>
                <textarea
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how this formula worked for you..."
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E8D6C9] bg-white text-xs"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A]"
                >
                  Submit Review
                </button>
              </div>
            </form>
          )}

          {reviewSubmitted && (
            <div className="my-4 p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 text-xs font-medium">
              Thank you! Your review has been saved and will appear below.
            </div>
          )}

          <div className="mt-6 space-y-4">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-2xl bg-[#FAF7F5] border border-[#E8D6C9]/80 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-black">{rev.author}</span>
                      {rev.verifiedBuyer && (
                        <span className="text-[10px] text-green-700 bg-green-100 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Check className="w-3 h-3" /> Verified Buyer
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400">{rev.date}</span>
                  </div>

                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating ? 'fill-current' : 'text-gray-200'
                        }`}
                      />
                    ))}
                  </div>

                  <h4 className="text-xs font-bold text-black">{rev.title}</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">{rev.comment}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-500">
                No written reviews yet. Be the first to share your thoughts!
              </p>
            )}
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-14">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-black">
                You May Also Like
              </h2>
              <Link
                to={`/collection/${categorySlug}`}
                className="text-xs font-semibold uppercase tracking-wider text-black hover:text-[#7A4E5A] flex items-center gap-1"
              >
                <span>View More</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        {recentlyViewedProducts.length > 0 && (
          <section className="mt-14">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-black mb-6">
              Recently Viewed
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
              {recentlyViewedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Add to Bag Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#E8D6C9] p-3 shadow-lg flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[10px] text-gray-500 block truncate">{product.name}</span>
          <span className="text-sm font-bold text-black font-sans whitespace-nowrap">
            {formatPKR(product.price)}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => toggleWishlist(product)}
            className={`p-2.5 rounded-xl border border-[#E8D6C9] ${
              isFavorited ? 'bg-[#7A4E5A] text-white' : 'bg-white text-gray-700'
            }`}
            aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={handleAddToCart}
            disabled={!product.inStock}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
              !product.inStock
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : isAdded
                ? 'bg-green-700 text-white'
                : 'bg-black text-white hover:bg-[#7A4E5A]'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-4 h-4" /> Added
              </>
            ) : !product.inStock ? (
              'Out of Stock'
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" /> Add to Bag
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
