import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ShoppingBag,
  Users,
  Plus,
  Trash2,
  Edit2,
  RotateCcw,
  Tag,
  Search,
  Sparkles,
  TrendingUp,
  Lock,
} from 'lucide-react';
import { useStoreData } from '../context/StoreDataContext';
import { useAuth, DEMO_ADMIN } from '../context/AuthContext';
import { Product, Order, OrderStatus, CategoryType } from '../types';
import {
  formatPKR,
  pluralize,
  slugify,
  handleImageError,
  getOrderStatusBadgeClass,
} from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const AdminDashboardPage: React.FC = () => {
  useDocumentTitle('Admin Dashboard');

  const { isAdmin, login } = useAuth();
  const {
    products,
    brands,
    orders,
    coupons,
    newsletterSubscribers,
    addProduct,
    updateProduct,
    deleteProduct,
    addBrand,
    updateBrand,
    deleteBrand,
    updateOrderStatus,
    addCoupon,
    deleteCoupon,
    resetToDefaultData,
  } = useStoreData();

  const [activeTab, setActiveTab] = useState<
    'metrics' | 'products' | 'orders' | 'customers' | 'brands' | 'promotions'
  >('metrics');

  // Search / filters
  const [productSearch, setProductSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');

  // Product modal state
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodBrand, setProdBrand] = useState('COSRX');
  const [prodCategory, setProdCategory] = useState<CategoryType>('Skincare');
  const [prodSize, setProdSize] = useState('100ml');
  const [prodPrice, setProdPrice] = useState(4500);
  const [prodOriginalPrice, setProdOriginalPrice] = useState(5500);
  const [prodStock, setProdStock] = useState(25);
  const [prodImage, setProdImage] = useState(
    'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800&auto=format&fit=crop'
  );
  const [prodDescription, setProdDescription] = useState('');

  // Order update modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>('Processing');
  const [newTracking, setNewTracking] = useState('');
  const [newCourier, setNewCourier] = useState('TCS Express Pakistan');

  // Coupon modal
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(15);
  const [couponMinSpend, setCouponMinSpend] = useState(5000);

  // Brand modal
  const [showBrandModal, setShowBrandModal] = useState(false);
  const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
  const [brandName, setBrandName] = useState('');
  const [brandOrigin, setBrandOrigin] = useState('South Korea');
  const [brandDesc, setBrandDesc] = useState('');

  // Analytics
  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== 'Cancelled'),
    [orders]
  );
  const totalRevenue = activeOrders.reduce((acc, o) => acc + o.total, 0);
  const averageOrderValue =
    activeOrders.length > 0 ? Math.round(totalRevenue / activeOrders.length) : 0;
  const inStockCount = products.filter((p) => p.inStock).length;

  // Derived Customers list from orders
  const customers = useMemo(() => {
    const map = new Map<
      string,
      { name: string; email: string; phone: string; city: string; orderCount: number; spent: number }
    >();
    orders.forEach((o) => {
      const key = o.customerEmail.toLowerCase();
      const existing = map.get(key);
      const validSpend = o.status !== 'Cancelled' ? o.total : 0;
      if (existing) {
        existing.orderCount += 1;
        existing.spent += validSpend;
      } else {
        map.set(key, {
          name: o.shippingAddress.fullName,
          email: o.customerEmail,
          phone: o.shippingAddress.phone,
          city: o.shippingAddress.city,
          orderCount: 1,
          spent: validSpend,
        });
      }
    });
    return Array.from(map.values());
  }, [orders]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesStatus = orderStatusFilter === 'All' || o.status === orderStatusFilter;
      const matchesQuery =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.shippingAddress.fullName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.shippingAddress.city.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  // Role-based Admin Login Gate
  if (!isAdmin) {
    return (
      <div className="w-full bg-[#F9F7F4] min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-3xl border border-[#E8D6C9] p-8 shadow-luxury text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#F4ECEE] text-[#7A4E5A] flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#7A4E5A]">
              PROTECTED AREA
            </span>
            <h1 className="font-serif text-3xl font-bold text-black uppercase">
              Admin Access Required
            </h1>
            <p className="text-xs text-gray-500 leading-relaxed">
              This dashboard is restricted to store administrators. In this demo preview, you can sign in with the demo administrator account below.
            </p>
          </div>
          <div className="space-y-2.5 pt-2">
            <button
              onClick={() => login(DEMO_ADMIN.email)}
              className="w-full py-3.5 rounded-full bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-[#7A4E5A] transition-colors"
            >
              Enter Demo Admin Portal
            </button>
            <Link
              to="/"
              className="block w-full py-2.5 rounded-full border border-[#E8D6C9] text-xs font-semibold text-gray-700 hover:border-black"
            >
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProdName('');
    setProdBrand(brands[0]?.name || 'COSRX');
    setProdCategory('Skincare');
    setProdSize('50ml');
    setProdPrice(4500);
    setProdOriginalPrice(5500);
    setProdStock(30);
    setProdImage(
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800&auto=format&fit=crop'
    );
    setProdDescription('High efficacy beauty formula crafted for daily routines.');
    setShowProductModal(true);
  };

  const handleOpenEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdBrand(p.brand);
    setProdCategory(p.category);
    setProdSize(p.size);
    setProdPrice(p.price);
    setProdOriginalPrice(p.originalPrice || p.price);
    setProdStock(p.stockQuantity);
    setProdImage(p.thumbnail);
    setProdDescription(p.description);
    setShowProductModal(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Math.max(0, Number(prodPrice));
    const origNum = Math.max(priceNum, Number(prodOriginalPrice));
    const stockNum = Math.max(0, Number(prodStock));
    const discountPercent = origNum > priceNum ? Math.round(((origNum - priceNum) / origNum) * 100) : 0;

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: prodName.trim(),
        brand: prodBrand.trim(),
        category: prodCategory,
        size: prodSize.trim(),
        price: priceNum,
        originalPrice: origNum > priceNum ? origNum : undefined,
        discountPercent,
        stockQuantity: stockNum,
        inStock: stockNum > 0,
        thumbnail: prodImage.trim(),
        images: [prodImage.trim(), ...editingProduct.images.filter((i) => i !== prodImage.trim())].slice(0, 4),
        description: prodDescription.trim(),
      });
    } else {
      addProduct({
        name: prodName.trim(),
        brand: prodBrand.trim(),
        category: prodCategory,
        size: prodSize.trim(),
        price: priceNum,
        originalPrice: origNum > priceNum ? origNum : undefined,
        discountPercent,
        rating: 5.0,
        reviewCount: 0,
        images: [prodImage.trim()],
        thumbnail: prodImage.trim(),
        isNewArrival: true,
        inStock: stockNum > 0,
        stockQuantity: stockNum,
        description: prodDescription.trim(),
        keyBenefits: ['Demo catalog product entry'],
        howToUse: 'Apply gently after cleansing as directed.',
        ingredients: 'See packaging for full INCI list.',
      });
    }
    setShowProductModal(false);
  };

  const handleUpdateOrderStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOrder) {
      updateOrderStatus(selectedOrder.id, newStatus, newTracking.trim(), newCourier.trim());
      setSelectedOrder(null);
    }
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponCode.trim()) {
      const code = couponCode.trim().toUpperCase();
      addCoupon({
        code,
        discountPercent: Number(couponDiscount),
        minSpend: Number(couponMinSpend),
        description: `${couponDiscount}% OFF on minimum spend of ${formatPKR(Number(couponMinSpend))}`,
      });
      setShowCouponModal(false);
      setCouponCode('');
    }
  };

  const handleSaveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) return;
    if (editingBrandId) {
      updateBrand(editingBrandId, {
        name: brandName.trim(),
        slug: slugify(brandName),
        origin: brandOrigin.trim(),
        description: brandDesc.trim(),
      });
    } else {
      addBrand({
        name: brandName.trim(),
        slug: slugify(brandName),
        origin: brandOrigin.trim(),
        bannerUrl:
          'https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=1200&auto=format&fit=crop',
        description: brandDesc.trim() || `${brandName.trim()} beauty collection.`,
        isFeatured: true,
        productCount: 0,
      });
    }
    setShowBrandModal(false);
    setEditingBrandId(null);
    setBrandName('');
    setBrandDesc('');
  };

  return (
    <div className="w-full bg-[#F9F7F4] min-h-screen pb-20">
      {/* Responsive Top Admin Bar */}
      <div className="bg-[#000000] text-white border-b border-gray-900 py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-bold text-xs sm:text-sm tracking-[0.16em] uppercase whitespace-nowrap">
              ADMIN PORTAL
            </span>
            <span className="bg-[#7A4E5A] text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full whitespace-nowrap">
              Demo Mode
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 text-xs">
            <button
              onClick={() => {
                if (confirm('Reset catalog, brands, orders, and coupons to default demo data?')) {
                  resetToDefaultData();
                }
              }}
              className="px-2.5 py-1.5 rounded-lg bg-white/10 text-gray-200 hover:bg-white/20 hover:text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Demo Data</span>
            </button>
            <Link
              to="/"
              className="px-3 py-1.5 rounded-lg bg-white text-black hover:bg-[#DEC5C2] font-semibold transition-colors whitespace-nowrap"
            >
              Storefront →
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Scrollable Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-8 border-b border-[#E8D6C9] -mx-4 px-4 sm:mx-0 sm:px-0">
          {[
            { id: 'metrics', label: 'Overview', icon: TrendingUp },
            { id: 'products', label: `Products (${products.length})`, icon: ShoppingBag },
            { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
            { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
            { id: 'brands', label: `Brands (${brands.length})`, icon: Sparkles },
            { id: 'promotions', label: `Coupons (${coupons.length})`, icon: Tag },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-black text-white shadow-xs'
                    : 'bg-white border border-[#E8D6C9] text-gray-700 hover:border-black'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* 1. OVERVIEW */}
        {activeTab === 'metrics' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              <div className="bg-white p-6 rounded-3xl border border-[#E8D6C9] shadow-xs space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Active Order Revenue
                </span>
                <p className="font-serif text-3xl font-bold text-black">{formatPKR(totalRevenue)}</p>
                <span className="text-[11px] text-gray-500">
                  Excludes cancelled orders
                </span>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-[#E8D6C9] shadow-xs space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Total Orders
                </span>
                <p className="font-serif text-3xl font-bold text-black">{orders.length}</p>
                <span className="text-[11px] text-gray-500">
                  {activeOrders.length} active • {orders.length - activeOrders.length} cancelled
                </span>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-[#E8D6C9] shadow-xs space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Average Order Value
                </span>
                <p className="font-serif text-3xl font-bold text-black">
                  {formatPKR(averageOrderValue)}
                </p>
                <span className="text-[11px] text-[#7A4E5A] font-semibold">
                  {pluralize(newsletterSubscribers.length, 'newsletter subscriber')}
                </span>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-[#E8D6C9] shadow-xs space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Active Catalog SKUs
                </span>
                <p className="font-serif text-3xl font-bold text-black">
                  {inStockCount} / {products.length}
                </p>
                <span className="text-[11px] text-green-700 font-semibold">
                  {inStockCount} in stock
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E8D6C9] p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <h2 className="font-serif text-xl font-bold text-black">Recent Orders</h2>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-bold text-[#7A4E5A] hover:underline"
                  >
                    View All →
                  </button>
                </div>

                <div className="divide-y divide-gray-100 text-xs">
                  {orders.slice(0, 5).map((ord) => (
                    <div key={ord.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-bold text-black truncate">
                          #{ord.orderNumber} — {ord.shippingAddress.fullName}
                        </p>
                        <p className="text-gray-400 text-[11px]">
                          {ord.createdAt} • {pluralize(ord.items.length, 'item')}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="font-bold text-black block whitespace-nowrap">
                          {formatPKR(ord.total)}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${getOrderStatusBadgeClass(
                            ord.status
                          )}`}
                        >
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E8D6C9] p-6 shadow-xs space-y-4">
                <h2 className="font-serif text-xl font-bold text-black border-b border-gray-100 pb-3">
                  Quick Actions
                </h2>
                <div className="space-y-2.5">
                  <button
                    onClick={handleOpenAddProduct}
                    className="w-full py-3 px-4 rounded-xl bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A] flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add New Product
                  </button>
                  <button
                    onClick={() => {
                      setEditingBrandId(null);
                      setBrandName('');
                      setBrandOrigin('South Korea');
                      setBrandDesc('');
                      setShowBrandModal(true);
                    }}
                    className="w-full py-3 px-4 rounded-xl border border-[#E8D6C9] text-xs font-bold uppercase tracking-wider hover:border-black flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" /> Add New Brand
                  </button>
                  <button
                    onClick={() => setShowCouponModal(true)}
                    className="w-full py-3 px-4 rounded-xl border border-[#E8D6C9] text-xs font-bold uppercase tracking-wider hover:border-black flex items-center justify-center gap-2"
                  >
                    <Tag className="w-4 h-4" /> Create Promo Coupon
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. PRODUCTS */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-3xl border border-[#E8D6C9] p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-black">Product Catalog</h2>
                <p className="text-xs text-gray-500">
                  Changes sync instantly with the live storefront
                </p>
              </div>
              <button
                onClick={handleOpenAddProduct}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A]"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>

            <div className="relative max-w-sm">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products, brands or category..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8D6C9] text-xs focus:ring-1 focus:ring-black"
              />
            </div>

            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full min-w-[680px] text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E8D6C9] text-gray-400 uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-2">Product</th>
                    <th className="py-3 px-2">Brand</th>
                    <th className="py-3 px-2">Category</th>
                    <th className="py-3 px-2">Price</th>
                    <th className="py-3 px-2">Stock</th>
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAF7F5] transition-colors">
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.thumbnail}
                            alt={p.name}
                            onError={handleImageError}
                            className="w-10 h-10 object-cover rounded bg-[#FAF7F5] border border-[#E8D6C9] flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-black line-clamp-1">{p.name}</p>
                            <p className="text-[10px] text-gray-400">{p.size}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2 font-medium">{p.brand}</td>
                      <td className="py-3 px-2">{p.category}</td>
                      <td className="py-3 px-2 font-bold text-black whitespace-nowrap">
                        {formatPKR(p.price)}
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap">{p.stockQuantity} units</td>
                      <td className="py-3 px-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase whitespace-nowrap ${
                            p.inStock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {p.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditProduct(p)}
                            className="p-1.5 text-gray-500 hover:text-black"
                            aria-label={`Edit ${p.name}`}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete "${p.name}"?`)) deleteProduct(p.id);
                            }}
                            className="p-1.5 text-gray-400 hover:text-red-600"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. ORDERS */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-3xl border border-[#E8D6C9] p-5 sm:p-6 shadow-xs space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-bold text-black">Orders & Fulfillment</h2>
              <p className="text-xs text-gray-500">
                Update status, assign tracking IDs, or cancel (auto-restocks items)
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search by order #, name, email, city..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8D6C9] text-xs focus:ring-1 focus:ring-black"
                />
              </div>
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                aria-label="Filter orders by status"
                className="px-3.5 py-2.5 rounded-xl border border-[#E8D6C9] bg-white text-xs font-semibold"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full min-w-[720px] text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E8D6C9] text-gray-400 uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-2">Order #</th>
                    <th className="py-3 px-2">Customer</th>
                    <th className="py-3 px-2">City</th>
                    <th className="py-3 px-2">Method</th>
                    <th className="py-3 px-2">Total</th>
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 px-2">Tracking #</th>
                    <th className="py-3 px-2 text-right">Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-[#FAF7F5] transition-colors">
                      <td className="py-3 px-2 font-bold text-black whitespace-nowrap">
                        {ord.orderNumber}
                      </td>
                      <td className="py-3 px-2">
                        <p className="font-medium text-black">{ord.shippingAddress.fullName}</p>
                        <p className="text-[10px] text-gray-400">{ord.shippingAddress.phone}</p>
                      </td>
                      <td className="py-3 px-2">{ord.shippingAddress.city}</td>
                      <td className="py-3 px-2 font-medium">{ord.paymentMethod}</td>
                      <td className="py-3 px-2 font-bold text-black whitespace-nowrap">
                        {formatPKR(ord.total)}
                      </td>
                      <td className="py-3 px-2">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase whitespace-nowrap ${getOrderStatusBadgeClass(
                            ord.status
                          )}`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-mono text-[11px] text-gray-600">
                        {ord.trackingNumber || 'Unassigned'}
                      </td>
                      <td className="py-3 px-2 text-right">
                        <button
                          onClick={() => {
                            setSelectedOrder(ord);
                            setNewStatus(ord.status);
                            setNewTracking(ord.trackingNumber || '');
                            setNewCourier(ord.courier || 'TCS Express Pakistan');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-black text-white text-[10px] font-bold uppercase hover:bg-[#7A4E5A]"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. CUSTOMERS */}
        {activeTab === 'customers' && (
          <div className="bg-white rounded-3xl border border-[#E8D6C9] p-5 sm:p-6 shadow-xs space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-bold text-black">Customers</h2>
              <p className="text-xs text-gray-500">
                Customer records generated from store orders
              </p>
            </div>

            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full min-w-[600px] text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E8D6C9] text-gray-400 uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-2">Customer</th>
                    <th className="py-3 px-2">Email</th>
                    <th className="py-3 px-2">Phone</th>
                    <th className="py-3 px-2">City</th>
                    <th className="py-3 px-2">Orders</th>
                    <th className="py-3 px-2 text-right">Total Spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {customers.map((c) => (
                    <tr key={c.email} className="hover:bg-[#FAF7F5]">
                      <td className="py-3 px-2 font-bold text-black">{c.name}</td>
                      <td className="py-3 px-2 text-gray-600">{c.email}</td>
                      <td className="py-3 px-2 text-gray-600">{c.phone}</td>
                      <td className="py-3 px-2">{c.city}</td>
                      <td className="py-3 px-2">{pluralize(c.orderCount, 'order')}</td>
                      <td className="py-3 px-2 text-right font-bold text-black whitespace-nowrap">
                        {formatPKR(c.spent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. BRANDS */}
        {activeTab === 'brands' && (
          <div className="bg-white rounded-3xl border border-[#E8D6C9] p-5 sm:p-6 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-bold text-black">Brands Directory</h2>
                <p className="text-xs text-gray-500">Live SKU counts reflect actual catalog items</p>
              </div>
              <button
                onClick={() => {
                  setEditingBrandId(null);
                  setBrandName('');
                  setBrandOrigin('South Korea');
                  setBrandDesc('');
                  setShowBrandModal(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A]"
              >
                <Plus className="w-4 h-4" /> Add Brand
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {brands.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl border border-[#E8D6C9] bg-[#FAF7F5] flex justify-between items-start gap-2"
                >
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm text-black">{b.name}</h4>
                    <span className="text-[10px] text-[#7A4E5A] uppercase font-semibold">
                      {b.origin}
                    </span>
                    <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{b.description}</p>
                    <span className="text-[10px] text-gray-400 mt-2 block font-medium">
                      {pluralize(b.productCount, 'SKU')}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => {
                        setEditingBrandId(b.id);
                        setBrandName(b.name);
                        setBrandOrigin(b.origin);
                        setBrandDesc(b.description);
                        setShowBrandModal(true);
                      }}
                      className="text-gray-400 hover:text-black p-1"
                      aria-label={`Edit ${b.name}`}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete brand "${b.name}"?`)) deleteBrand(b.id);
                      }}
                      className="text-gray-400 hover:text-red-600 p-1"
                      aria-label={`Delete ${b.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. PROMOTIONS */}
        {activeTab === 'promotions' && (
          <div className="bg-white rounded-3xl border border-[#E8D6C9] p-5 sm:p-6 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-bold text-black">
                  Discount Codes & Promotions
                </h2>
                <p className="text-xs text-gray-500">
                  Live coupons — synced directly with Cart Drawer, Cart Page, and Checkout
                </p>
              </div>
              <button
                onClick={() => setShowCouponModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A]"
              >
                <Plus className="w-4 h-4" /> Create Coupon
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {coupons.map((c) => (
                <div
                  key={c.code}
                  className="p-5 rounded-2xl border border-[#DEC5C2] bg-[#FAF7F5] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-black bg-white px-2.5 py-1 rounded-md border border-[#E8D6C9]">
                        {c.code}
                      </span>
                      <span className="text-xs font-bold text-[#7A4E5A]">
                        {c.discountPercent}% OFF
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-3">{c.description}</p>
                    <p className="text-[10px] text-gray-400 mt-1">
                      Min Spend: {formatPKR(c.minSpend)}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-200 flex justify-end">
                    <button
                      onClick={() => deleteCoupon(c.code)}
                      className="text-xs text-red-600 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#E8D6C9] max-h-[90vh] overflow-y-auto no-scrollbar space-y-4">
            <h3 className="font-serif text-2xl font-bold text-black">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h3>

            <form onSubmit={handleSaveProduct} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Brand</label>
                  <input
                    type="text"
                    required
                    value={prodBrand}
                    onChange={(e) => setProdBrand(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Category</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value as CategoryType)}
                    className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs bg-white"
                  >
                    <option value="Skincare">Skincare</option>
                    <option value="Makeup">Makeup</option>
                    <option value="Haircare">Haircare</option>
                    <option value="Fragrance">Fragrance</option>
                    <option value="K-Beauty">K-Beauty</option>
                    <option value="Treatments">Treatments</option>
                    <option value="Gift Sets">Gift Sets</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Price (PKR) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Compare Price</label>
                  <input
                    type="number"
                    min="0"
                    value={prodOriginalPrice}
                    onChange={(e) => setProdOriginalPrice(Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Stock Qty</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={prodStock}
                    onChange={(e) => setProdStock(Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Size / Volume</label>
                <input
                  type="text"
                  value={prodSize}
                  onChange={(e) => setProdSize(e.target.value)}
                  placeholder="e.g. 100ml / 50g"
                  className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label className="block font-semibold mb-1">Image URL *</label>
                  <input
                    type="url"
                    required
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                  />
                </div>
                <img
                  src={prodImage}
                  alt="Preview"
                  onError={handleImageError}
                  className="w-12 h-12 rounded-lg object-cover border border-[#E8D6C9] mt-5 flex-shrink-0"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={prodDescription}
                  onChange={(e) => setProdDescription(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 font-semibold text-gray-600 hover:text-black"
                >
                  Cancel
                </button>
                <button type="submit" className="px-6 py-2 rounded-lg bg-black text-white font-bold">
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Status Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E8D6C9] space-y-4">
            <h3 className="font-serif text-xl font-bold text-black">
              Update Order #{selectedOrder.orderNumber}
            </h3>

            <form onSubmit={handleUpdateOrderStatus} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                  className="w-full p-2.5 rounded-lg border border-[#E8D6C9] bg-white text-xs font-semibold"
                >
                  <option value="Pending">Pending Verification</option>
                  <option value="Processing">Processing & Packed</option>
                  <option value="Shipped">Dispatched / Shipped</option>
                  <option value="Delivered">Delivered (Completed)</option>
                  <option value="Cancelled">Cancelled (Restock Items)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Courier Partner</label>
                <input
                  type="text"
                  value={newCourier}
                  onChange={(e) => setNewCourier(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Courier Tracking Number</label>
                <input
                  type="text"
                  value={newTracking}
                  onChange={(e) => setNewTracking(e.target.value)}
                  placeholder="e.g. TCS-98210344"
                  className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 font-semibold text-gray-600 hover:text-black"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-black text-white font-bold">
                  Update Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Coupon Modal */}
      {showCouponModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#E8D6C9] space-y-4">
            <h3 className="font-serif text-xl font-bold text-black">Create Discount Coupon</h3>
            <form onSubmit={handleCreateCoupon} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Coupon Code</label>
                <input
                  type="text"
                  required
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="e.g. GLOW15"
                  className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs uppercase placeholder:normal-case"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Discount %</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="80"
                  value={couponDiscount}
                  onChange={(e) => setCouponDiscount(Number(e.target.value))}
                  className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Minimum Spend (PKR)</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={couponMinSpend}
                  onChange={(e) => setCouponMinSpend(Number(e.target.value))}
                  className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCouponModal(false)}
                  className="px-4 py-2 font-semibold text-gray-600"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-black text-white font-bold">
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Brand Modal */}
      {showBrandModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#E8D6C9] space-y-4">
            <h3 className="font-serif text-xl font-bold text-black">
              {editingBrandId ? 'Edit Brand' : 'Add New Brand'}
            </h3>
            <form onSubmit={handleSaveBrand} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Brand Name *</label>
                <input
                  type="text"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g. Innisfree"
                  className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Origin Country</label>
                <input
                  type="text"
                  required
                  value={brandOrigin}
                  onChange={(e) => setBrandOrigin(e.target.value)}
                  placeholder="e.g. South Korea"
                  className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Brand Description</label>
                <textarea
                  rows={2}
                  value={brandDesc}
                  onChange={(e) => setBrandDesc(e.target.value)}
                  placeholder="Brief brand story..."
                  className="w-full p-2.5 rounded-lg border border-[#E8D6C9] text-xs"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBrandModal(false)}
                  className="px-4 py-2 font-semibold text-gray-600"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-black text-white font-bold">
                  Save Brand
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
