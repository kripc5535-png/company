"use client";
import { createContext, useContext, useState, ReactNode } from "react";

interface CartItem {
  id: string; // Changed from productId to id
  name: string;
  price: number;
  quantity: number; // Quantity in cart
  imageUrl?: string; // Added imageUrl
  stock: number; // Added stock to represent available quantity
}

const TAX_RATE = 0.07; // 7% tax rate

interface CartContextType {
  cartItems: CartItem[]; // Renamed cart to cartItems
  addToCart: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void; // Adjusted for adding to cart
  removeFromCart: (itemId: string) => void; // Changed productId to itemId
  updateQuantity: (itemId: string, qty: number) => void; // Renamed changeQuantity to updateQuantity, changed productId to itemId
  clearCart: () => void;
  getCartSubtotal: () => number; // Added getCartSubtotal
  getCartTaxAmount: () => number; // Added getCartTaxAmount
  getCartTotalWithTax: () => number; // Added getCartTotalWithTax
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]); // Renamed cart to cartItems

  const addToCart = (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
    setCartItems((prev) => {
      const exist = prev.find((c) => c.id === item.id);
      const quantityToAdd = item.quantity || 1; // Default to 1 if not specified

      if (exist) {
        const newQuantity = Math.min(exist.quantity + quantityToAdd, item.stock);
        return prev.map((c) =>
          c.id === item.id
            ? { ...c, quantity: newQuantity }
            : c
        );
      }
      // If item is new, add it with initial quantity, ensuring it doesn't exceed stock
      return [...prev, { ...item, quantity: Math.min(quantityToAdd, item.stock) } as CartItem];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCartItems((prev) => prev.filter((c) => c.id !== itemId));
  };

  const updateQuantity = (itemId: string, qty: number) => {
    setCartItems((prev) =>
      prev.map((c) => (c.id === itemId ? { ...c, quantity: Math.min(Math.max(1, qty), c.stock) } : c)) // Ensure quantity is at least 1 and not more than stock
    );
  };

  const clearCart = () => setCartItems([]);

  const getCartSubtotal = () => {
    return (cartItems || []).reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getCartTaxAmount = () => {
    return getCartSubtotal() * TAX_RATE;
  };

  const getCartTotalWithTax = () => {
    return getCartSubtotal() + getCartTaxAmount();
  };

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, getCartSubtotal, getCartTaxAmount, getCartTotalWithTax }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
