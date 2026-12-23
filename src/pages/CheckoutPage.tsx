import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  Banknote,
  Lock,
  ArrowRight,
  PackageCheck,
  Building,
  Printer,
  Tag,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useStoreData } from '../context/StoreDataContext';
import { Order, PaymentMethod } from '../types';
import { Logo } from '../components/common/Logo';
import { formatPKR, pluralize, handleImageError } from '../utils/format';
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

const MAJOR_CITIES = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Abbottabad',
  'Bahawalpur',
  'Sargodha',
  'Sukkur',
  'Gujrat',
  'Mardan',
  'Kasur',
];

export const CheckoutPage: React.FC = () => {
  useDocumentTitle('Secure Checkout');

  const {
    cart,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    totalItemCount,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    orderNotes: cartNotes,
    clearCart,
  } = useCart();
  const { user } = useAuth();
  const { createOrder } = useStoreData();

  const defaultAddress = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const [fullName, setFullName] = useState(defaultAddress?.fullName || user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(defaultAddress?.phone || user?.phone || '');
  const [addressLine, setAddressLine] = useState(defaultAddress?.addressLine || '');
  const [apartment, setApartment] = useState(defaultAddress?.apartment || '');
  const [city, setCity] = useState(defaultAddress?.city || 'Lahore');
  const [province, setProvince] = useState(defaultAddress?.province || 'Punjab');
  const [postalCode, setPostalCode] = useState(defaultAddress?.postalCode || '');
  const [orderNotes, setOrderNotes] = useState(cartNotes || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [formError, setFormError] = useState<string | null>(null);

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    setCouponFeedback({ type: res.success ? 'success' : 'error', text: res.message });
    if (res.success) setCouponInput('');
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (cart.length === 0) return;

    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      setFormError('Please enter a valid Pakistani mobile phone number (at least 10 digits).');
      return;
    }

    const orderItems = cart.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      brand: item.product.brand,
      image: item.product.thumbnail,
      price: item.product.price,
      quantity: item.quantity,
      size: item.product.size,
    }));

    const newOrder = createOrder({
      status: 'Pending',
      paymentStatus: paymentMethod === 'COD' ? 'Cash on Delivery' : 'Pending',
      paymentMethod,
      items: orderItems,
      subtotal,
      discount: discountAmount,
      shippingFee,
      total,
      shippingAddress: {
        id: 'addr-' + Date.now(),
        fullName: fullName.trim(),
        phone: phone.trim(),
        addressLine: addressLine.trim(),
        apartment: apartment.trim() || undefined,
        city,
        province,
        postalCode: postalCode.trim() || undefined,
      },
      customerEmail: email.trim().toLowerCase(),
      customerNotes: orderNotes.trim() || undefined,
    });

    setCompletedOrder(newOrder);
    clearCart();
  };

  // Minimal single checkout header
  const CheckoutHeader = (
    <div className="border-b border-[#E8D6C9] bg-white py-3.5 px-4 no-print">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <Logo size="sm" showSubline={false} />
        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-gray-700 whitespace-nowrap">
          <Lock className="w-3.5 h-3.5 text-[#7A4E5A] flex-shrink-0" />
          <span>Secure Checkout</span>
        </div>
      </div>
    </div>
  );

  // Order Confirmation Screen
  if (completedOrder) {
    return (
      <div className="w-full bg-[#F9F7F4] min-h-screen pb-16">
        {CheckoutHeader}
        <div className="max-w-2xl mx-auto px-4 pt-10 sm:pt-14">
          <div className="bg-white rounded-3xl border border-[#E8D6C9] p-6 sm:p-10 shadow-luxury text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-green-50 border border-green-200 text-green-700 flex items-center justify-center mx-auto shadow-xs">
              <PackageCheck className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#7A4E5A]">
                DEMO ORDER RECORDED
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-black uppercase">
                Thank You For Your Order!
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
                Your demo order <strong className="text-black">#{completedOrder.orderNumber}</strong> has been saved locally. No real payment has been charged.
              </p>
            </div>

            <div className="bg-[#FAF7F5] rounded-2xl p-5 sm:p-6 border border-[#E8D6C9] text-left text-xs space-y-4">
              <div className="flex flex-wrap justify-between gap-2 border-b border-[#E8D6C9] pb-3">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">Order Number</span>
                  <span className="font-bold text-black text-sm">{completedOrder.orderNumber}</span>
                </div>
                <div className="sm:text-right">
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">Placed On</span>
                  <span className="font-semibold text-gray-700">{completedOrder.createdAt}</span>
                </div>
              </div>

              <div>
                <span className="text-gray-400 block text-[10px] uppercase font-bold mb-1">
                  Delivery Destination
                </span>
                <p className="font-semibold text-black">
                  {completedOrder.shippingAddress.fullName} ({completedOrder.shippingAddress.phone})
                </p>
                <p className="text-gray-600">
                  {completedOrder.shippingAddress.addressLine}
                  {completedOrder.shippingAddress.apartment
                    ? `, ${completedOrder.shippingAddress.apartment}`
                    : ''}
                  , {completedOrder.shippingAddress.city}, {completedOrder.shippingAddress.province}
                </p>
              </div>

              <div>
                <span className="text-gray-400 block text-[10px] uppercase font-bold mb-1">
                  Payment Method
                </span>
                <p className="font-semibold text-black">
                  {completedOrder.paymentMethod === 'COD'
                    ? `Cash on Delivery (${formatPKR(completedOrder.total)} due upon delivery)`
                    : completedOrder.paymentMethod === 'BankTransfer'
                    ? 'Direct Bank Transfer (Demo Instructions Below)'
                    : 'Online Card Payment (Integration-Ready Demo)'}
                </p>
              </div>

              <div className="border-t border-[#E8D6C9] pt-3 space-y-2">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">Items</span>
                {completedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center gap-2 text-xs">
                    <span className="text-gray-800">
                      {item.quantity}x {item.productName} ({item.size})
                    </span>
                    <span className="font-semibold text-black whitespace-nowrap">
                      {formatPKR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
                {completedOrder.discount > 0 && (
                  <div className="flex justify-between text-[#7A4E5A]">
                    <span>Discount</span>
                    <span className="font-semibold">-{formatPKR(completedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className="font-semibold">
                    {completedOrder.shippingFee === 0
                      ? 'FREE'
                      : formatPKR(completedOrder.shippingFee)}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-sm text-black">
                  <span>Grand Total</span>
                  <span>{formatPKR(completedOrder.total)}</span>
                </div>
              </div>
            </div>

            {completedOrder.paymentMethod === 'BankTransfer' && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-left text-xs text-amber-900 space-y-1">
                <p className="font-bold">Bank Transfer Instructions (Placeholder / Demo):</p>
                <p>Account Title: Replace with your registered business account title</p>
                <p>IBAN: Configure in live store payment settings</p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2 no-print">
              <Link
                to={`/track-order?orderId=${completedOrder.orderNumber}`}
                className="flex-1 py-3.5 px-6 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A] transition-colors flex items-center justify-center gap-2"
              >
                <span>Track Order</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={() => window.print()}
                className="py-3.5 px-6 rounded-full border border-gray-300 text-black text-xs font-semibold hover:border-black transition-colors flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>Print Receipt</span>
              </button>
            </div>
            <Link
              to="/"
              className="inline-block text-xs font-semibold text-gray-500 hover:text-black no-print"
            >
              ← Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="w-full bg-[#F9F7F4] min-h-screen">
        {CheckoutHeader}
        <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
          <h1 className="font-serif text-3xl font-bold text-black">Your Bag is Empty</h1>
          <p className="text-sm text-gray-500">Add beauty items before heading to checkout.</p>
          <Link
            to="/collection/all"
            className="inline-block px-6 py-3 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-[#7A4E5A]"
          >
            Shop Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#F9F7F4] min-h-screen pb-20">
      {CheckoutHeader}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-black mb-5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Shopping Bag
        </Link>

        {formError && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form
          onSubmit={handlePlaceOrder}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
        >
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Contact */}
            <div className="bg-white rounded-3xl border border-[#E8D6C9] p-5 sm:p-8 shadow-xs space-y-4">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                1. Contact & Customer Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label htmlFor="co-name" className="block font-semibold text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    id="co-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ayesha Khan"
                    className="w-full p-3 rounded-xl border border-[#E8D6C9] text-xs focus:ring-1 focus:ring-black"
                  />
                </div>
                <div>
                  <label htmlFor="co-phone" className="block font-semibold text-gray-700 mb-1">
                    Mobile Phone Number *
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full p-3 rounded-xl border border-[#E8D6C9] text-xs focus:ring-1 focus:ring-black"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label htmlFor="co-email" className="block font-semibold text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  id="co-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full p-3 rounded-xl border border-[#E8D6C9] text-xs focus:ring-1 focus:ring-black"
                />
              </div>
            </div>

            {/* 2. Address */}
            <div className="bg-white rounded-3xl border border-[#E8D6C9] p-5 sm:p-8 shadow-xs space-y-4">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                2. Nationwide Delivery Address
              </h2>

              <div className="text-xs">
                <label htmlFor="co-address" className="block font-semibold text-gray-700 mb-1">
                  Complete Street Address *
                </label>
                <input
                  id="co-address"
                  type="text"
                  required
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder="House / Flat #, Street, Block / Phase / Sector"
                  className="w-full p-3 rounded-xl border border-[#E8D6C9] text-xs focus:ring-1 focus:ring-black"
                />
              </div>

              <div className="text-xs">
                <label htmlFor="co-apt" className="block font-semibold text-gray-700 mb-1">
                  Apartment, Suite, Unit (Optional)
                </label>
                <input
                  id="co-apt"
                  type="text"
                  value={apartment}
                  onChange={(e) => setApartment(e.target.value)}
                  placeholder="Apartment 4B, 3rd Floor"
                  className="w-full p-3 rounded-xl border border-[#E8D6C9] text-xs focus:ring-1 focus:ring-black"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label htmlFor="co-city" className="block font-semibold text-gray-700 mb-1">
                    City *
                  </label>
                  <select
                    id="co-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full p-3 rounded-xl border border-[#E8D6C9] text-xs bg-white focus:ring-1 focus:ring-black"
                  >
                    {MAJOR_CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="co-province" className="block font-semibold text-gray-700 mb-1">
                    Province *
                  </label>
                  <select
                    id="co-province"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full p-3 rounded-xl border border-[#E8D6C9] text-xs bg-white focus:ring-1 focus:ring-black"
                  >
                    {PAKISTAN_PROVINCES.map((pr) => (
                      <option key={pr} value={pr}>{pr}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="co-postal" className="block font-semibold text-gray-700 mb-1">
                    Postal Code
                  </label>
                  <input
                    id="co-postal"
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="54000"
                    className="w-full p-3 rounded-xl border border-[#E8D6C9] text-xs focus:ring-1 focus:ring-black"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label htmlFor="co-notes" className="block font-semibold text-gray-700 mb-1">
                  Order / Delivery Notes (Optional)
                </label>
                <textarea
                  id="co-notes"
                  rows={2}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Special instructions for the courier rider..."
                  className="w-full p-3 rounded-xl border border-[#E8D6C9] text-xs focus:ring-1 focus:ring-black"
                />
              </div>
            </div>

            {/* 3. Payment Method */}
            <div className="bg-white rounded-3xl border border-[#E8D6C9] p-5 sm:p-8 shadow-xs space-y-4">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                3. Payment Method
              </h2>

              <div className="space-y-3">
                <label
                  className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === 'COD'
                      ? 'border-black bg-[#FAF7F5] shadow-xs'
                      : 'border-[#E8D6C9] bg-white hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="COD"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                    className="mt-1 accent-black"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black">Cash on Delivery (COD)</span>
                      <Banknote className="w-4 h-4 text-gray-600" />
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Pay cash when your parcel arrives at your doorstep.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === 'BankTransfer'
                      ? 'border-black bg-[#FAF7F5] shadow-xs'
                      : 'border-[#E8D6C9] bg-white hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="BankTransfer"
                    checked={paymentMethod === 'BankTransfer'}
                    onChange={() => setPaymentMethod('BankTransfer')}
                    className="mt-1 accent-black"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black">Bank Transfer / Raast</span>
                      <Building className="w-4 h-4 text-gray-600" />
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Transfer instructions are provided after order confirmation (demo placeholder).
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === 'Card'
                      ? 'border-black bg-[#FAF7F5] shadow-xs'
                      : 'border-[#E8D6C9] bg-white hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="Card"
                    checked={paymentMethod === 'Card'}
                    onChange={() => setPaymentMethod('Card')}
                    className="mt-1 accent-black"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-black">
                        Online Payment Gateway (Ready to Connect)
                      </span>
                      <CreditCard className="w-4 h-4 text-gray-600" />
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Integration-ready placeholder for Pakistani payment providers (PayFast, JazzCash, EasyPaisa, Cards). No live card charge occurs in demo mode.
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl border border-[#E8D6C9] p-5 sm:p-6 shadow-xs space-y-5 lg:sticky lg:top-8">
              <h3 className="font-serif text-xl font-bold text-black border-b border-gray-100 pb-3">
                Review Bag ({pluralize(totalItemCount, 'item')})
              </h3>

              <div className="space-y-3 max-h-64 overflow-y-auto pr-1 no-scrollbar">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-[#FAF7F5] flex-shrink-0 overflow-hidden border border-[#E8D6C9]">
                      <img
                        src={item.product.thumbnail}
                        alt={item.product.name}
                        onError={handleImageError}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 text-xs">
                      <p className="font-semibold text-black truncate">{item.product.name}</p>
                      <p className="text-[11px] text-gray-400">
                        Qty: {item.quantity} • {item.product.size}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-black whitespace-nowrap">
                      {formatPKR(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon box inside Checkout */}
              <div className="pt-2 border-t border-gray-100">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F4ECEE] border border-[#DEC5C2] text-xs text-[#7A4E5A]">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Tag className="w-3.5 h-3.5" />
                      <strong>{appliedCoupon.code}</strong> (-{appliedCoupon.discountPercent}%)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        removeCoupon();
                        setCouponFeedback(null);
                      }}
                      className="text-[10px] uppercase font-bold text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Promo code (e.g. BEAUTY10)"
                      className="flex-1 min-w-0 px-3 py-2 text-xs rounded-xl border border-[#E8D6C9] uppercase placeholder:normal-case focus:outline-none focus:ring-1 focus:ring-black"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-3.5 py-2 bg-black text-white text-xs font-semibold rounded-xl hover:bg-[#7A4E5A] transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                )}
                {couponFeedback && (
                  <p
                    className={`text-[11px] mt-1.5 flex items-center gap-1 ${
                      couponFeedback.type === 'success' ? 'text-green-700' : 'text-red-600'
                    }`}
                  >
                    {couponFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="w-3 h-3 flex-shrink-0" />
                    )}
                    <span>{couponFeedback.text}</span>
                  </p>
                )}
              </div>

              <div className="space-y-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-black">{formatPKR(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#7A4E5A]">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span className="font-semibold">-{formatPKR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping Across Pakistan</span>
                  <span className="font-semibold text-black">
                    {shippingFee === 0 ? (
                      <span className="text-green-700 font-bold uppercase text-[11px]">FREE</span>
                    ) : (
                      formatPKR(shippingFee)
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-black pt-3 border-t border-gray-200">
                  <span>Total Amount Due</span>
                  <span className="text-xl">{formatPKR(total)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 px-6 rounded-2xl bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-[#7A4E5A] transition-all flex items-center justify-center gap-2 shadow-md group"
              >
                <span>Place Demo Order</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <p className="text-[10px] text-gray-500 text-center leading-relaxed bg-[#FAF7F5] p-3 rounded-xl">
                Demo checkout preview: orders are stored in your browser so you can immediately test order tracking and the admin dashboard.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
