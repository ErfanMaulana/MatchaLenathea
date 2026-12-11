"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { MenuItem } from "@/data/menu";
import type {
  CartItem,
  CheckoutOrderDetails,
  MilkChoice,
  OrderConfirmation,
  SugarChoice,
} from "@/types";
import { getCartItemCount, getCartTotal } from "@/lib/order";

type CartContextValue = {
  cart: CartItem[];
  itemCount: number;
  subtotal: number;
  lastOrder: OrderConfirmation | null;
  addItem: (
    item: MenuItem,
    quantity: number,
    milk: MilkChoice,
    sugar: SugarChoice,
  ) => void;
  setItemQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  completeOrder: (
    details: CheckoutOrderDetails,
    reference?: string,
    total?: number,
  ) => OrderConfirmation | null;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [lastOrder, setLastOrder] = useState<OrderConfirmation | null>(null);

  const addItem = useCallback(
    (item: MenuItem, quantity: number, milk: MilkChoice, sugar: SugarChoice) => {
      const id = `${item.id}:${milk}:${sugar}`;
      setCart((current) => {
        const existing = current.find((line) => line.id === id);
        if (existing) {
          return current.map((line) =>
            line.id === id
              ? { ...line, quantity: line.quantity + quantity }
              : line,
          );
        }
        return [
          ...current,
          {
            id,
            menuId: item.id,
            quantity,
            milk,
            sugar,
            name: item.name,
            number: item.number,
            category: item.category,
            price: item.price,
            image: item.image,
          },
        ];
      });
    },
    [],
  );

  const setItemQuantity = useCallback((id: string, quantity: number) => {
    if (quantity < 1) {
      setCart((current) => current.filter((line) => line.id !== id));
      return;
    }
    setCart((current) =>
      current.map((line) => (line.id === id ? { ...line, quantity } : line)),
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setCart((current) => current.filter((line) => line.id !== id));
  }, []);

  const completeOrder = useCallback(
    (details: CheckoutOrderDetails, reference?: string, total?: number) => {
      if (cart.length === 0) return null;
      const order: OrderConfirmation = {
        reference: reference ?? `ML-${Date.now().toString().slice(-6)}`,
        ...details,
        items: cart,
        total: total ?? getCartTotal(cart),
      };
      setLastOrder(order);
      setCart([]);
      return order;
    },
    [cart],
  );

  const value = useMemo(
    () => ({
      cart,
      itemCount: getCartItemCount(cart),
      subtotal: getCartTotal(cart),
      lastOrder,
      addItem,
      setItemQuantity,
      removeItem,
      completeOrder,
    }),
    [
      addItem,
      cart,
      completeOrder,
      lastOrder,
      removeItem,
      setItemQuantity,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return context;
}
