import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Address } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  register: (fullName: string, email: string, phone: string) => Promise<{ success: boolean }>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
  addAddress: (address: Omit<Address, 'id'>) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = 'cosmetics_online_user_v2';

export const DEMO_CUSTOMER: User = {
  id: 'usr-demo-1',
  fullName: 'Fatima Tariq',
  email: 'fatima.tariq@gmail.com',
  phone: '+92 321 8456789',
  role: 'customer',
  addresses: [
    {
      id: 'addr-1',
      fullName: 'Fatima Tariq',
      phone: '+92 321 8456789',
      addressLine: 'House 42-B, Street 7, Phase 5, DHA',
      apartment: 'Villa 4',
      city: 'Lahore',
      province: 'Punjab',
      postalCode: '54000',
      isDefault: true,
    },
    {
      id: 'addr-2',
      fullName: 'Fatima Tariq (Office)',
      phone: '+92 321 8456789',
      addressLine: 'Floor 3, Gulberg Heights, Main Boulevard Gulberg',
      city: 'Lahore',
      province: 'Punjab',
      postalCode: '54660',
      isDefault: false,
    },
  ],
};

export const DEMO_ADMIN: User = {
  id: 'usr-admin',
  fullName: 'Store Administrator',
  email: 'admin@cosmeticsonline.pk',
  phone: '+92 300 0000000',
  role: 'admin',
  addresses: [],
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default to null (guest) so new visitors see clean Sign In & empty Checkout forms
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch (e) {
      console.warn('Failed to save user:', e);
    }
  }, [user]);

  const login = async (
    email: string,
    _password?: string
  ): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    if (cleanEmail === DEMO_ADMIN.email) {
      setUser(DEMO_ADMIN);
      return { success: true };
    }

    if (cleanEmail === DEMO_CUSTOMER.email) {
      setUser(DEMO_CUSTOMER);
      return { success: true };
    }

    const derivedName = cleanEmail
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase());

    setUser({
      id: 'usr-' + Date.now(),
      fullName: derivedName,
      email: cleanEmail,
      phone: '',
      role: 'customer',
      addresses: [],
    });
    return { success: true };
  };

  const register = async (fullName: string, email: string, phone: string) => {
    setUser({
      id: 'usr-' + Date.now(),
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      role: 'customer',
      addresses: [],
    });
    return { success: true };
  };

  const logout = () => {
    setUser(null);
  };

  const updateProfile = (data: Partial<User>) => {
    if (!user) return;
    setUser({ ...user, ...data });
  };

  const addAddress = (newAddr: Omit<Address, 'id'>) => {
    if (!user) return;
    const addr: Address = {
      ...newAddr,
      id: 'addr-' + Date.now(),
      isDefault: user.addresses.length === 0 ? true : !!newAddr.isDefault,
    };
    let updatedAddresses = [...user.addresses];
    if (addr.isDefault) {
      updatedAddresses = updatedAddresses.map((a) => ({ ...a, isDefault: false }));
    }
    updatedAddresses.push(addr);
    setUser({ ...user, addresses: updatedAddresses });
  };

  const removeAddress = (id: string) => {
    if (!user) return;
    const updated = user.addresses.filter((a) => a.id !== id);
    if (updated.length > 0 && !updated.some((a) => a.isDefault)) {
      updated[0].isDefault = true;
    }
    setUser({ ...user, addresses: updated });
  };

  const setDefaultAddress = (id: string) => {
    if (!user) return;
    const updated = user.addresses.map((a) => ({
      ...a,
      isDefault: a.id === id,
    }));
    setUser({ ...user, addresses: updated });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateProfile,
        addAddress,
        removeAddress,
        setDefaultAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
