import Link from "next/link";
import type { ReactNode } from "react";
import type { CartItem, CheckoutOrderDetails } from "@/types";
import {
  formatPrice,
  getCartItemCount,
  getCartTotal,
  getItemUnitPrice,
} from "@/lib/order";

export function OrderSummary({
  cart,
  children,
  emptyMessage,
  title = "Order summary",
  totalLabel = "Subtotal",
  orderDetails,
}: {
  cart: CartItem[];
  children?: ReactNode;
  emptyMessage?: string;
  title?: string;
  totalLabel?: string;
  orderDetails?: CheckoutOrderDetails;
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
      {orderDetails && (
        <>
          <dl className="summary-order-details">
            <div>
              <dt>Nama Pembeli</dt>
              <dd>{orderDetails.buyerName || "Belum diisi"}</dd>
            </div>
            <div>
              <dt>Tipe Pesanan</dt>
              <dd>{orderDetails.orderType === "delivery" ? "Delivery Order" : "Order di Tempat"}</dd>
            </div>
            <div>
              <dt>{orderDetails.orderType === "delivery" ? "Alamat Pengiriman" : "Outlet"}</dt>
              <dd>
                {orderDetails.orderType === "delivery"
                  ? orderDetails.deliveryAddress || "Belum diisi"
                  : orderDetails.outlet || "Pilih outlet"}
              </dd>
            </div>
            {orderDetails.orderType === "delivery" && (
              <div>
                <dt>No. WhatsApp</dt>
                <dd>{orderDetails.whatsappNumber || "Belum diisi"}</dd>
              </div>
            )}
            <div>
              <dt>Metode Pembayaran</dt>
              <dd>{orderDetails.paymentMethod}</dd>
            </div>
          </dl>
          <ul className="summary-order-items">
            {cart.map((line) => (
              <li key={line.id}>
                <span>{line.name} × {line.quantity}</span>
                <strong>{formatPrice(getItemUnitPrice(line) * line.quantity)}</strong>
              </li>
            ))}
          </ul>
        </>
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
