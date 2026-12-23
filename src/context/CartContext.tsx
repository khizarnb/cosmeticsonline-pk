import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Product, CartItem, Coupon } from '../types';
import { useStoreData } from './StoreDataContext';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, variant?: string, openDrawer?: boolean) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  orderNotes: string;
  setOrderNotes: (notes: string) => void;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  freeShippingThreshold: number;
  total: number;
  totalItemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'cosmetics_online_cart_v2';
const COUPON_STORAGE_KEY = 'cosmetics_online_coupon_v2';
const NOTES_STORAGE_KEY = 'cosmetics_online_notes_v2';
const FREE_SHIPPING_THRESHOLD = 5000;
const STANDARD_SHIPPING_FEE = 250;

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { coupons, products } = useStoreData();

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(() => {
    try {
      return localStorage.getItem(COUPON_STORAGE_KEY) || null;
    } catch {
      return null;
    }
  });

  const [orderNotes, setOrderNotes] = useState<string>(() => {
    try {
      return localStorage.getItem(NOTES_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  // Sync cart items with latest catalog info (prices, stock, thumbnails)
  const syncedCart = useMemo(() => {
    return cart
      .map((item) => {
        const live = products.find((p) => p.id === item.product.id);
        if (!live) return null;
        return {
          ...item,
          product: live,
          quantity: live.stockQuantity > 0 ? Math.min(item.quantity, live.stockQuantity) : item.quantity,
        };
      })
      .filter((x): x is CartItem => x !== null);
  }, [cart, products]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      console.warn('Failed to save cart:', e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      if (appliedCouponCode) {
        localStorage.setItem(COUPON_STORAGE_KEY, appliedCouponCode);
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch (e) {
      console.warn('Failed to save coupon:', e);
    }
  }, [appliedCouponCode]);

  useEffect(() => {
    try {
      if (orderNotes) {
        localStorage.setItem(NOTES_STORAGE_KEY, orderNotes);
      } else {
        localStorage.removeItem(NOTES_STORAGE_KEY);
      }
    } catch (e) {
      console.warn('Failed to save order notes:', e);
    }
  }, [orderNotes]);

  const addToCart = (
    product: Product,
    quantity: number = 1,
    variant?: string,
    openDrawer: boolean = true
  ) => {
    if (!product.inStock || product.stockQuantity <= 0) return;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.product.id === product.id);
      if (existingIndex > -1) {
        return prevCart.map((item, idx) => {
          if (idx !== existingIndex) return item;
          const nextQty = Math.min(product.stockQuantity, item.quantity + quantity);
          return {
            ...item,
            product,
            quantity: nextQty,
            selectedVariant: variant ?? item.selectedVariant,
          };
        });
      }
      const clampedQty = Math.min(product.stockQuantity, Math.max(1, quantity));
      return [...prevCart, { product, quantity: clampedQty, selectedVariant: variant }];
    });

    if (openDrawer) {
      setIsCartOpen(true);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.product.id !== productId) return item;
        const live = products.find((p) => p.id === productId) || item.product;
        const maxQty = Math.max(1, live.stockQuantity || item.quantity);
        return { ...item, quantity: Math.min(quantity, maxQty) };
      })
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCouponCode(null);
    setOrderNotes('');
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const subtotal = syncedCart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  // Revalidate applied coupon against LIVE coupons list and subtotal
  const appliedCoupon = useMemo(() => {
    if (!appliedCouponCode) return null;
    const found = coupons.find((c) => c.code === appliedCouponCode);
    if (!found || subtotal < found.minSpend) return null;
    return found;
  }, [appliedCouponCode, coupons, subtotal]);

  // Clear stored coupon code if it is no longer valid (deleted or cart emptied)
  useEffect(() => {
    if (appliedCouponCode && syncedCart.length === 0) {
      setAppliedCouponCode(null);
    }
  }, [appliedCouponCode, syncedCart.length]);

  const applyCoupon = (code: string): { success: boolean; message: string } => {
    const cleanCode = code.trim().toUpperCase();
    const found = coupons.find((c) => c.code === cleanCode);

    if (!found) {
      const sample = coupons[0]?.code;
      return {
        success: false,
        message: sample
          ? `Invalid promo code. Try "${sample}".`
          : 'Invalid promo code.',
      };
    }

    if (subtotal < found.minSpend) {
      return {
        success: false,
        message: `Requires a minimum spend of Rs. ${found.minSpend.toLocaleString('en-PK')}.`,
      };
    }

    setAppliedCouponCode(found.code);
    return {
      success: true,
      message: `Coupon "${found.code}" applied (${found.discountPercent}% OFF).`,
    };
  };

  const removeCoupon = () => {
    setAppliedCouponCode(null);
  };

  const discountAmount = appliedCoupon
    ? Math.round((subtotal * appliedCoupon.discountPercent) / 100)
    : 0;
  const shippingFee =
    subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : STANDARD_SHIPPING_FEE;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);
  const totalItemCount = syncedCart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart: syncedCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        openCart,
        closeCart,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        orderNotes,
        setOrderNotes,
        subtotal,
        discountAmount,
        shippingFee,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
        total,
        totalItemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
