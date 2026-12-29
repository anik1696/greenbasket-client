'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { extractErrorMessage } from '@/lib/utils';
import { useAuth } from './AuthContext';
import type { CartState } from '@/types';

const EMPTY_CART: CartState = {
  items: [],
  totalQuantity: 0,
  subtotal: 0,
  discount: 0,
  deliveryCharge: 0,
  totalAmount: 0,
};

interface CartContextValue {
  cart: CartState;
  cartLoading: boolean;
  refreshCart: () => Promise<void>;
  addToCart: (productId: string, qty?: number) => Promise<boolean>;
  updateQuantity: (productId: string, qty: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState<CartState>(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(EMPTY_CART);
      return;
    }
    setCartLoading(true);
    try {
      const { data } = await api.get<CartState>('/api/cart');
      setCart(data);
    } catch {
      // Leave current cart intact on transient error
    } finally {
      setCartLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      refreshCart();
    }
  }, [authLoading, refreshCart]);

  const addToCart = async (productId: string, qty = 1): Promise<boolean> => {
    if (!user) {
      toast.error('Please sign in to add items to your cart.');
      return false;
    }
    try {
      const { data } = await api.post<CartState & { message?: string }>('/api/cart/items', {
        productId,
        qty,
      });
      setCart({
        items: data.items,
        totalQuantity: data.totalQuantity,
        regularSubtotal: data.regularSubtotal,
        subtotal: data.subtotal,
        discount: data.discount,
        deliveryCharge: data.deliveryCharge,
        freeDeliveryThreshold: data.freeDeliveryThreshold,
        totalAmount: data.totalAmount,
      });
      toast.success(data.message || 'Added to cart.');
      return true;
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not add item to cart.'));
      return false;
    }
  };

  const updateQuantity = async (productId: string, qty: number) => {
    if (qty < 1) return;
    try {
      const { data } = await api.patch<CartState>(`/api/cart/items/${productId}`, { qty });
      setCart(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update quantity.'));
    }
  };

  const removeItem = async (productId: string) => {
    try {
      const { data } = await api.delete<CartState & { message?: string }>(`/api/cart/items/${productId}`);
      setCart(data);
      toast.success(data.message || 'Removed from cart.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not remove item.'));
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/api/cart');
      setCart(EMPTY_CART);
    } catch {
      setCart(EMPTY_CART);
    }
  };

  return (
    <CartContext.Provider
      value={{ cart, cartLoading, refreshCart, addToCart, updateQuantity, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
