import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Product, Brand, Order, Coupon, OrderStatus, Review } from '../types';
import { INITIAL_PRODUCTS, INITIAL_BRANDS, INITIAL_ORDERS, INITIAL_COUPONS } from '../data/mockData';

interface StoreDataContextType {
  products: Product[];
  brands: Brand[];
  orders: Order[];
  coupons: Coupon[];
  newsletterSubscribers: string[];
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addReviewToProduct: (productId: string, review: Omit<Review, 'id'>) => void;
  addBrand: (brand: Omit<Brand, 'id'>) => Brand;
  updateBrand: (id: string, updates: Partial<Brand>) => void;
  deleteBrand: (id: string) => void;
  createOrder: (orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt'>) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus, trackingNumber?: string, courier?: string) => void;
  addCoupon: (coupon: Coupon) => void;
  deleteCoupon: (code: string) => void;
  subscribeNewsletter: (email: string) => { success: boolean; alreadySubscribed: boolean };
  resetToDefaultData: () => void;
  getProductById: (id: string) => Product | undefined;
}

const StoreDataContext = createContext<StoreDataContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PRODUCTS: 'cosmetics_online_products_v3',
  BRANDS: 'cosmetics_online_brands_v3',
  ORDERS: 'cosmetics_online_orders_v3',
  COUPONS: 'cosmetics_online_coupons_v3',
  SUBSCRIBERS: 'cosmetics_online_subscribers_v3',
};

const safeSave = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Failed to persist ${key}:`, e);
  }
};

export const StoreDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [rawBrands, setRawBrands] = useState<Brand[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BRANDS);
      return saved ? JSON.parse(saved) : INITIAL_BRANDS;
    } catch {
      return INITIAL_BRANDS;
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COUPONS);
      return saved ? JSON.parse(saved) : INITIAL_COUPONS;
    } catch {
      return INITIAL_COUPONS;
    }
  });

  const [newsletterSubscribers, setNewsletterSubscribers] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SUBSCRIBERS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => safeSave(STORAGE_KEYS.PRODUCTS, products), [products]);
  useEffect(() => safeSave(STORAGE_KEYS.BRANDS, rawBrands), [rawBrands]);
  useEffect(() => safeSave(STORAGE_KEYS.ORDERS, orders), [orders]);
  useEffect(() => safeSave(STORAGE_KEYS.COUPONS, coupons), [coupons]);
  useEffect(() => safeSave(STORAGE_KEYS.SUBSCRIBERS, newsletterSubscribers), [newsletterSubscribers]);

  // Dynamically compute real productCount per brand so UI counts are always accurate
  const brands = useMemo(() => {
    return rawBrands.map((b) => ({
      ...b,
      productCount: products.filter(
        (p) => p.brand.trim().toLowerCase() === b.name.trim().toLowerCase()
      ).length,
    }));
  }, [rawBrands, products]);

  const addProduct = (prodData: Omit<Product, 'id'>): Product => {
    const newProduct: Product = {
      ...prodData,
      id: 'prod-' + Date.now(),
      rating: prodData.rating || 5.0,
      reviewCount: prodData.reviewCount || 0,
      reviews: prodData.reviews || [],
    };
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
  };

  const addReviewToProduct = (productId: string, reviewData: Omit<Review, 'id'>) => {
    const newReview: Review = {
      ...reviewData,
      id: 'rev-' + Date.now(),
    };
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const existingReviews = p.reviews || [];
        const newCount = p.reviewCount + 1;
        const newRating = Number(
          (((p.rating * p.reviewCount) + reviewData.rating) / newCount).toFixed(1)
        );
        return {
          ...p,
          reviews: [newReview, ...existingReviews],
          reviewCount: newCount,
          rating: Math.min(5, Math.max(1, newRating)),
        };
      })
    );
  };

  const addBrand = (brandData: Omit<Brand, 'id'>): Brand => {
    const newBrand: Brand = {
      ...brandData,
      id: 'brand-' + Date.now(),
      productCount: 0,
    };
    setRawBrands((prev) => [...prev, newBrand]);
    return newBrand;
  };

  const updateBrand = (id: string, updates: Partial<Brand>) => {
    setRawBrands((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const deleteBrand = (id: string) => {
    setRawBrands((prev) => prev.filter((item) => item.id !== id));
  };

  const createOrder = (orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt'>): Order => {
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const newOrder: Order = {
      ...orderData,
      id: 'ord-' + Date.now(),
      orderNumber: `CO-PK-${randomSuffix}`,
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      trackingNumber: orderData.paymentMethod === 'COD' ? `TCS-${randomSuffix}` : undefined,
      courier: 'TCS Express Pakistan',
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Deduct stock for ordered items
    setProducts((prevProducts) =>
      prevProducts.map((p) => {
        const orderItem = orderData.items.find((item) => item.productId === p.id);
        if (orderItem) {
          const newQty = Math.max(0, p.stockQuantity - orderItem.quantity);
          return {
            ...p,
            stockQuantity: newQty,
            inStock: newQty > 0,
          };
        }
        return p;
      })
    );

    return newOrder;
  };

  const updateOrderStatus = (
    orderId: string,
    status: OrderStatus,
    trackingNumber?: string,
    courier?: string
  ) => {
    let targetOrder: Order | undefined;
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          targetOrder = o;
          return {
            ...o,
            status,
            trackingNumber: trackingNumber !== undefined ? trackingNumber : o.trackingNumber,
            courier: courier !== undefined ? courier : o.courier,
            paymentStatus:
              status === 'Delivered'
                ? 'Paid'
                : status === 'Cancelled'
                ? 'Pending'
                : o.paymentStatus,
          };
        }
        return o;
      })
    );

    // Restock items if transitioning into Cancelled from a non-cancelled state
    if (status === 'Cancelled' && targetOrder && targetOrder.status !== 'Cancelled') {
      const itemsToRestock = targetOrder.items;
      setProducts((prevProducts) =>
        prevProducts.map((p) => {
          const item = itemsToRestock.find((i) => i.productId === p.id);
          if (item) {
            const newQty = p.stockQuantity + item.quantity;
            return { ...p, stockQuantity: newQty, inStock: true };
          }
          return p;
        })
      );
    }
  };

  const addCoupon = (coupon: Coupon) => {
    const normalized: Coupon = {
      ...coupon,
      code: coupon.code.trim().toUpperCase(),
    };
    setCoupons((prev) => [...prev.filter((c) => c.code !== normalized.code), normalized]);
  };

  const deleteCoupon = (code: string) => {
    setCoupons((prev) => prev.filter((c) => c.code !== code));
  };

  const subscribeNewsletter = (email: string) => {
    const normalized = email.trim().toLowerCase();
    if (newsletterSubscribers.includes(normalized)) {
      return { success: true, alreadySubscribed: true };
    }
    setNewsletterSubscribers((prev) => [...prev, normalized]);
    return { success: true, alreadySubscribed: false };
  };

  const resetToDefaultData = () => {
    setProducts(INITIAL_PRODUCTS);
    setRawBrands(INITIAL_BRANDS);
    setOrders(INITIAL_ORDERS);
    setCoupons(INITIAL_COUPONS);
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    setNewsletterSubscribers([]);
  };

  const getProductById = (id: string): Product | undefined => {
    return products.find((p) => p.id === id);
  };

  return (
    <StoreDataContext.Provider
      value={{
        products,
        brands,
        orders,
        coupons,
        newsletterSubscribers,
        addProduct,
        updateProduct,
        deleteProduct,
        addReviewToProduct,
        addBrand,
        updateBrand,
        deleteBrand,
        createOrder,
        updateOrderStatus,
        addCoupon,
        deleteCoupon,
        subscribeNewsletter,
        resetToDefaultData,
        getProductById,
      }}
    >
      {children}
    </StoreDataContext.Provider>
  );
};

export const useStoreData = () => {
  const context = useContext(StoreDataContext);
  if (!context) {
    throw new Error('useStoreData must be used within a StoreDataProvider');
  }
  return context;
};
