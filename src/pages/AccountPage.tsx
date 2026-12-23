import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  User as UserIcon,
  Package,
  MapPin,
  Heart,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
  Truck,
  SlidersHorizontal,
  Settings,
} from 'lucide-react';
import { useAuth, DEMO_ADMIN, DEMO_CUSTOMER } from '../context/AuthContext';
import { useStoreData } from '../context/StoreDataContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPKR, getOrderStatusBadgeClass, handleImageError } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const PAKISTAN_PROVINCES = [
  'Punjab',
  'Sindh',
  'Islamabad Capital Territory',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Azad Kashmir',
  'Gilgit-Baltistan',
];

export const AccountPage: React.FC = () => {
  useDocumentTitle('My Account');

  const {
    user,
    isAuthenticated,
    isAdmin,
    login,
    register,
    logout,
    updateProfile,
    addAddress,
    removeAddress,
    setDefaultAddress,
  } = useAuth();
  const { orders } = useStoreData();
  const { wishlistCount } = useWishlist();

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [forgotSent, setForgotSent] = useState(false);

  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'profile'>('orders');

  // Profile edit state
  const [profileName, setProfileName] = useState(user?.fullName || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileSaved, setProfileSaved] = useState(false);

  // Add address form
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddrName, setNewAddrName] = useState('');
  const [newAddrPhone, setNewAddrPhone] = useState('');
  const [newAddrLine, setNewAddrLine] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('Lahore');
  const [newAddrProvince, setNewAddrProvince] = useState('Punjab');
  const [newAddrPostal, setNewAddrPostal] = useState('');

  // Show only the signed-in user's orders (or all orders for Admin)
  const visibleOrders = useMemo(() => {
    if (!user) return [];
    if (isAdmin) return orders;
    return orders.filter(
      (o) => o.customerEmail.trim().toLowerCase() === user.email.trim().toLowerCase()
    );
  }, [orders, user, isAdmin]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await login(emailInput, passwordInput);
    if (!res.success && res.error) setAuthError(res.error);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (nameInput.trim() && emailInput.trim()) {
      await register(nameInput, emailInput, phoneInput);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) setForgotSent(true);
  };

  const handleCreateAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (newAddrName.trim() && newAddrLine.trim()) {
      addAddress({
        fullName: newAddrName.trim(),
        phone: newAddrPhone.trim(),
        addressLine: newAddrLine.trim(),
        city: newAddrCity.trim(),
        province: newAddrProvince,
        postalCode: newAddrPostal.trim() || undefined,
        isDefault: false,
      });
      setShowAddressModal(false);
      setNewAddrName('');
      setNewAddrPhone('');
      setNewAddrLine('');
      setNewAddrPostal('');
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ fullName: profileName.trim(), phone: profilePhone.trim() });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  if (!isAuthenticated) {
    return (
      <div className="w-full bg-[#F9F7F4] min-h-screen py-14 sm:py-16">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-white rounded-3xl border border-[#E8D6C9] p-7 sm:p-8 shadow-luxury space-y-6">
            <div className="text-center space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#7A4E5A]">
                COSMETICSONLINE.PK
              </span>
              <h1 className="font-serif text-3xl font-bold text-black uppercase">
                {authMode === 'login'
                  ? 'Sign In'
                  : authMode === 'register'
                  ? 'Create Account'
                  : 'Reset Password'}
              </h1>
              <p className="text-xs text-gray-500">
                Access order history, saved addresses & wishlist
              </p>
            </div>

            {authMode !== 'forgot' && (
              <div className="flex border-b border-[#E8D6C9]">
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                  }}
                  className={`flex-1 pb-3 text-xs font-bold uppercase tracking-wider text-center ${
                    authMode === 'login'
                      ? 'border-b-2 border-black text-black'
                      : 'text-gray-400 hover:text-black'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError(null);
                  }}
                  className={`flex-1 pb-3 text-xs font-bold uppercase tracking-wider text-center ${
                    authMode === 'register'
                      ? 'border-b-2 border-black text-black'
                      : 'text-gray-400 hover:text-black'
                  }`}
                >
                  Register
                </button>
              </div>
            )}

            {authError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {authError}
              </div>
            )}

            {authMode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
                <div>
                  <label htmlFor="acc-email" className="block font-semibold text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    id="acc-email"
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full p-3 rounded-xl border border-[#E8D6C9] focus:ring-1 focus:ring-black"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="acc-password" className="font-semibold text-gray-700">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('forgot');
                        setForgotSent(false);
                      }}
                      className="text-[11px] text-[#7A4E5A] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    id="acc-password"
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-3 rounded-xl border border-[#E8D6C9] focus:ring-1 focus:ring-black"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-black text-white font-bold uppercase tracking-wider hover:bg-[#7A4E5A] transition-colors"
                >
                  Sign In
                </button>

                <div className="pt-3 border-t border-gray-100 space-y-2">
                  <p className="text-[10px] text-gray-400 text-center uppercase tracking-wider">
                    Demo Preview Access
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => login(DEMO_CUSTOMER.email)}
                      className="flex-1 py-2 rounded-lg bg-[#FAF7F5] border border-[#E8D6C9] text-[11px] font-semibold text-black hover:border-black transition-colors"
                    >
                      Demo Customer
                    </button>
                    <button
                      type="button"
                      onClick={() => login(DEMO_ADMIN.email)}
                      className="flex-1 py-2 rounded-lg bg-[#F4ECEE] border border-[#DEC5C2] text-[11px] font-semibold text-[#7A4E5A] hover:bg-[#E3CFD5] transition-colors"
                    >
                      Demo Admin
                    </button>
                  </div>
                </div>
              </form>
            )}

            {authMode === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
                <div>
                  <label htmlFor="reg-name" className="block font-semibold text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Ayesha Khan"
                    className="w-full p-3 rounded-xl border border-[#E8D6C9] focus:ring-1 focus:ring-black"
                  />
                </div>
                <div>
                  <label htmlFor="reg-email" className="block font-semibold text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="ayesha@example.com"
                    className="w-full p-3 rounded-xl border border-[#E8D6C9] focus:ring-1 focus:ring-black"
                  />
                </div>
                <div>
                  <label htmlFor="reg-phone" className="block font-semibold text-gray-700 mb-1">
                    Mobile Phone Number
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full p-3 rounded-xl border border-[#E8D6C9] focus:ring-1 focus:ring-black"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-black text-white font-bold uppercase tracking-wider hover:bg-[#7A4E5A] transition-colors"
                >
                  Create Account
                </button>
              </form>
            )}

            {authMode === 'forgot' && (
              <div className="space-y-4 text-xs">
                {forgotSent ? (
                  <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 text-center space-y-2">
                    <CheckCircle2 className="w-6 h-6 mx-auto text-green-600" />
                    <p>
                      Demo notice: in production, a password reset link would be sent to{' '}
                      <strong>{emailInput}</strong>.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleForgotSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="forgot-email" className="block font-semibold text-gray-700 mb-1">
                        Account Email Address
                      </label>
                      <input
                        id="forgot-email"
                        type="email"
                        required
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full p-3 rounded-xl border border-[#E8D6C9] focus:ring-1 focus:ring-black"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-full bg-black text-white font-bold uppercase tracking-wider hover:bg-[#7A4E5A]"
                    >
                      Send Reset Link
                    </button>
                  </form>
                )}
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="w-full text-center text-gray-500 hover:text-black font-semibold"
                >
                  ← Back to Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#F9F7F4] min-h-screen pb-20">
      <div className="border-b border-[#E8D6C9]/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 text-xs text-gray-500 flex items-center gap-2">
          <Link to="/" className="hover:text-black">Home</Link>
          <span>/</span>
          <span className="font-semibold text-black">My Account</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E8D6C9] p-6 shadow-xs space-y-6">
            <div className="flex items-center gap-3 pb-5 border-b border-gray-100">
              <div className="w-14 h-14 rounded-full bg-[#FAF7F5] border border-[#E8D6C9] flex items-center justify-center font-bold text-lg text-[#7A4E5A] flex-shrink-0">
                {user?.fullName.charAt(0).toUpperCase() || <UserIcon className="w-6 h-6" />}
              </div>
              <div className="min-w-0">
                <h2 className="font-sans font-bold text-sm text-black truncate">{user?.fullName}</h2>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-[#F4ECEE] text-[#7A4E5A]">
                  {isAdmin ? 'Store Administrator' : 'Customer Member'}
                </span>
              </div>
            </div>

            <nav className="space-y-1 text-xs font-semibold">
              <button
                onClick={() => setActiveTab('orders')}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors ${
                  activeTab === 'orders' ? 'bg-black text-white' : 'text-gray-700 hover:bg-[#FAF7F5]'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Order History ({visibleOrders.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('addresses')}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors ${
                  activeTab === 'addresses' ? 'bg-black text-white' : 'text-gray-700 hover:bg-[#FAF7F5]'
                }`}
              >
                <MapPin className="w-4 h-4" />
                <span>Saved Addresses ({user?.addresses?.length || 0})</span>
              </button>

              <button
                onClick={() => {
                  setProfileName(user?.fullName || '');
                  setProfilePhone(user?.phone || '');
                  setActiveTab('profile');
                }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors ${
                  activeTab === 'profile' ? 'bg-black text-white' : 'text-gray-700 hover:bg-[#FAF7F5]'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Profile Settings</span>
              </button>

              <Link
                to="/wishlist"
                className="w-full flex items-center justify-between p-3 rounded-xl text-gray-700 hover:bg-[#FAF7F5] transition-colors"
              >
                <span className="flex items-center gap-3">
                  <Heart className="w-4 h-4" />
                  <span>My Wishlist</span>
                </span>
                <span className="text-xs bg-[#FAF7F5] border px-2 py-0.5 rounded-full">
                  {wishlistCount}
                </span>
              </Link>

              {isAdmin && (
                <Link
                  to="/admin"
                  className="w-full flex items-center gap-3 p-3 rounded-xl text-[#7A4E5A] bg-[#F4ECEE] hover:bg-[#E3CFD5] transition-colors font-bold"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Store Admin Portal</span>
                </Link>
              )}

              <button
                onClick={logout}
                className="w-full flex items-center gap-3 p-3 rounded-xl text-red-600 hover:bg-red-50 text-left transition-colors mt-2 border-t border-gray-100"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </nav>
          </div>

          {/* Main Tab Area */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E8D6C9] p-6 sm:p-8 shadow-xs">
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-black">
                    Order History
                  </h1>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {isAdmin
                      ? 'Showing all store orders (Admin view)'
                      : `Orders linked to ${user?.email}`}
                  </p>
                </div>

                {visibleOrders.length === 0 ? (
                  <div className="text-center py-12 space-y-3">
                    <Package className="w-12 h-12 text-gray-300 mx-auto" />
                    <p className="text-sm font-semibold text-black">No orders found yet</p>
                    <p className="text-xs text-gray-500">
                      Orders placed with {user?.email} will appear here.
                    </p>
                    <Link
                      to="/collection/all"
                      className="inline-block mt-2 px-5 py-2.5 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A]"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {visibleOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-5 rounded-2xl border border-[#E8D6C9] bg-[#FAF7F5] space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8D6C9] pb-3 text-xs">
                          <div>
                            <span className="font-bold text-black text-sm">
                              Order #{ord.orderNumber}
                            </span>
                            <span className="text-gray-400 block text-[11px]">{ord.createdAt}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getOrderStatusBadgeClass(
                                ord.status
                              )}`}
                            >
                              {ord.status}
                            </span>
                            <span className="text-xs font-bold text-black whitespace-nowrap">
                              {formatPKR(ord.total)}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          {ord.items.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between gap-3 text-xs">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={item.image}
                                  alt={item.productName}
                                  onError={handleImageError}
                                  className="w-9 h-9 object-cover rounded flex-shrink-0"
                                />
                                <span className="text-gray-800 truncate">
                                  {item.quantity}x {item.productName} ({item.size})
                                </span>
                              </div>
                              <span className="font-semibold text-black whitespace-nowrap">
                                {formatPKR(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-[#E8D6C9] flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
                          <span className="flex items-center gap-1.5">
                            <Truck className="w-3.5 h-3.5 text-[#7A4E5A]" />
                            {ord.courier || 'TCS Express Pakistan'}
                          </span>
                          <Link
                            to={`/track-order?orderId=${ord.orderNumber}`}
                            className="font-bold text-black hover:text-[#7A4E5A]"
                          >
                            Track Order →
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="font-serif text-2xl sm:text-3xl font-bold text-black">
                      Saved Addresses
                    </h1>
                    <p className="text-xs text-gray-500">
                      Manage your delivery destinations across Pakistan
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAddressModal(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A]"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Address
                  </button>
                </div>

                {user?.addresses.length === 0 && !showAddressModal && (
                  <p className="text-xs text-gray-500 py-8 text-center">
                    No saved addresses yet. Add one for faster checkout.
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {user?.addresses?.map((addr) => (
                    <div
                      key={addr.id}
                      className="p-5 rounded-2xl border border-[#E8D6C9] bg-[#FAF7F5] flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="font-bold text-xs text-black">{addr.fullName}</span>
                          {addr.isDefault && (
                            <span className="text-[10px] bg-green-100 text-green-800 font-bold px-2 py-0.5 rounded">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-600">{addr.addressLine}</p>
                        <p className="text-xs text-gray-600">
                          {addr.city}, {addr.province}
                          {addr.postalCode ? ` (${addr.postalCode})` : ''}
                        </p>
                        <p className="text-xs text-gray-500 mt-2 font-medium">{addr.phone}</p>
                      </div>

                      <div className="pt-3 mt-3 border-t border-gray-200 flex items-center justify-between text-xs">
                        {!addr.isDefault ? (
                          <button
                            onClick={() => setDefaultAddress(addr.id)}
                            className="text-[#7A4E5A] font-semibold hover:underline"
                          >
                            Set as Default
                          </button>
                        ) : (
                          <span />
                        )}
                        <button
                          onClick={() => removeAddress(addr.id)}
                          className="text-gray-400 hover:text-red-600 flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {showAddressModal && (
                  <form
                    onSubmit={handleCreateAddress}
                    className="p-5 sm:p-6 rounded-2xl bg-[#F5ECE5] border border-[#DEC5C2] space-y-4 text-xs"
                  >
                    <h3 className="font-bold text-sm text-black">Add New Shipping Address</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold mb-1">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={newAddrName}
                          onChange={(e) => setNewAddrName(e.target.value)}
                          placeholder="Recipient Name"
                          className="w-full p-2.5 rounded-lg border border-[#E8D6C9] bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Phone Number *</label>
                        <input
                          type="tel"
                          required
                          value={newAddrPhone}
                          onChange={(e) => setNewAddrPhone(e.target.value)}
                          placeholder="03XX-XXXXXXX"
                          className="w-full p-2.5 rounded-lg border border-[#E8D6C9] bg-white text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Complete Address Line *</label>
                      <input
                        type="text"
                        required
                        value={newAddrLine}
                        onChange={(e) => setNewAddrLine(e.target.value)}
                        placeholder="House, Street, Phase / Block / Sector"
                        className="w-full p-2.5 rounded-lg border border-[#E8D6C9] bg-white text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-semibold mb-1">City *</label>
                        <input
                          type="text"
                          required
                          value={newAddrCity}
                          onChange={(e) => setNewAddrCity(e.target.value)}
                          className="w-full p-2.5 rounded-lg border border-[#E8D6C9] bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Province *</label>
                        <select
                          value={newAddrProvince}
                          onChange={(e) => setNewAddrProvince(e.target.value)}
                          className="w-full p-2.5 rounded-lg border border-[#E8D6C9] bg-white text-xs"
                        >
                          {PAKISTAN_PROVINCES.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Postal Code</label>
                        <input
                          type="text"
                          value={newAddrPostal}
                          onChange={(e) => setNewAddrPostal(e.target.value)}
                          placeholder="54000"
                          className="w-full p-2.5 rounded-lg border border-[#E8D6C9] bg-white text-xs"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddressModal(false)}
                        className="px-4 py-2 font-semibold text-gray-600 hover:text-black"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-lg bg-black text-white font-bold"
                      >
                        Save Address
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-black">
                    Profile Settings
                  </h1>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Update your contact information for faster checkout
                  </p>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4 text-xs max-w-md">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full p-3 rounded-xl border border-[#E8D6C9] focus:ring-1 focus:ring-black"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      disabled
                      value={user?.email || ''}
                      className="w-full p-3 rounded-xl border border-[#E8D6C9] bg-gray-50 text-gray-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Mobile Phone</label>
                    <input
                      type="tel"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      placeholder="03XX-XXXXXXX"
                      className="w-full p-3 rounded-xl border border-[#E8D6C9] focus:ring-1 focus:ring-black"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-full bg-black text-white font-bold uppercase tracking-wider hover:bg-[#7A4E5A]"
                  >
                    Save Changes
                  </button>

                  {profileSaved && (
                    <p className="text-green-700 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Profile updated!
                    </p>
                  )}
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
