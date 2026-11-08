import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Camera, CartItem } from '../types';

interface CartContextType {
  items: CartItem[];
  addItem: (camera: Camera, startDate: string, endDate: string, quantity?: number) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  subtotal: number;
  totalPrice: number;
  itemCount: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('camerarental_cart');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('camerarental_cart', JSON.stringify(items));
  }, [items]);

  const calculateDays = (start: string, end: string): number => {
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.ceil((e.getTime() - s.getTime()) / (1000 * 3600 * 24)) + 1;
    return diff > 0 ? diff : 1;
  };

  const addItem = (camera: Camera, startDate: string, endDate: string, quantity = 1) => {
    const totalDays = calculateDays(startDate, endDate);
    const itemSubtotal = camera.daily_price * totalDays * quantity;

    setItems((prev) => {
      const existingIdx = prev.findIndex(
        (i) => i.camera.id === camera.id && i.startDate === startDate && i.endDate === endDate
      );

      if (existingIdx !== -1) {
        const updated = [...prev];
        const newQty = updated[existingIdx].quantity + quantity;
        updated[existingIdx].quantity = newQty;
        updated[existingIdx].subtotal = camera.daily_price * totalDays * newQty;
        return updated;
      }

      const newItem: CartItem = {
        id: 'cart-' + Math.random().toString(36).substring(2, 9),
        camera,
        startDate,
        endDate,
        totalDays,
        quantity,
        subtotal: itemSubtotal,
      };

      return [...prev, newItem];
    });

    setIsCartOpen(true);
  };

  const removeItem = (itemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => {
        if (i.id === itemId) {
          return {
            ...i,
            quantity,
            subtotal: i.camera.daily_price * i.totalDays * quantity,
          };
        }
        return i;
      })
    );
  };

  const clearCart = () => setItems([]);

  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        subtotal,
        totalPrice: subtotal,
        itemCount,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};
