import { menuItems } from "@/data/menu";
import type { CartItem } from "@/types";

export function formatPrice(price: number) {
  return `Rp${new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(price)}`;
}

export function formatCompactPrice(price: number) {
  return `Rp${Math.round(price / 1000)}K`;
}

export function getItemUnitPrice(line: CartItem) {
  const item = menuItems.find((menuItem) => menuItem.id === line.menuId);
  if (!item) return 0;
  return item.price + (item.category === "drink" && line.milk === "oat" ? 10000 : 0);
}

export function getCartTotal(cart: CartItem[]) {
  return cart.reduce(
    (total, line) => total + getItemUnitPrice(line) * line.quantity,
    0,
  );
}

export function getCartItemCount(cart: CartItem[]) {
  return cart.reduce((total, line) => total + line.quantity, 0);
}
