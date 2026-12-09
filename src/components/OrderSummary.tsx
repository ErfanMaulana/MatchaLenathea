import Link from "next/link";
import type { ReactNode } from "react";
import type { CartItem } from "@/types";
import { formatPrice, getCartItemCount, getCartTotal } from "@/lib/order";

export function OrderSummary({
  cart,
  children,
  emptyMessage,
  title = "Order summary",
  totalLabel = "Subtotal",
}: {
  cart: CartItem[];
  children?: ReactNode;
  emptyMessage?: string;
  title?: string;
  totalLabel?: string;
}) {
  const itemCount = getCartItemCount(cart);

  return (
    <aside className="order-summary-card">
      <h2>{title}</h2>
      <div className="summary-row">
        <span>Items</span>
        <strong>{itemCount} {itemCount === 1 ? "item" : "items"}</strong>
      </div>
      {emptyMessage && cart.length === 0 && (
        <p className="summary-empty-message">{emptyMessage}</p>
      )}
      <div className="summary-total-row">
        <span>{totalLabel}</span>
        <strong>{formatPrice(getCartTotal(cart))}</strong>
      </div>
      <p className="summary-note">All prices in Indonesian Rupiah.</p>
      {children}
    </aside>
  );
}

export function ContinueShoppingLink() {
  return (
    <Link className="button button-pale summary-action" href="/#our-menu">
      Continue shopping
    </Link>
  );
}
