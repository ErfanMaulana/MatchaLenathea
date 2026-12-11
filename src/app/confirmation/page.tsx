"use client";

import Link from "next/link";
import { Icon } from "@/components/Icons";
import { useCart } from "@/components/CartProvider";
import { OrderPageLayout } from "@/components/OrderPageLayout";
import { formatPrice, getCartItemCount, getItemUnitPrice } from "@/lib/order";

export default function ConfirmationPage() {
  const { itemCount, lastOrder } = useCart();

  return (
    <OrderPageLayout step="Confirmation" cartCount={itemCount}>
      {lastOrder ? (
        <div className="confirmation-columns">
          <section className="confirmation-hero">
            <Icon name="leaf" width={42} height={42} />
            <span className="order-kicker">
              Order complete / {lastOrder.orderType === "delivery" ? "Delivery" : "Order di Tempat"}
            </span>
            <h1>Order confirmed.</h1>
            <p>Simpan kode referensi pesanan Anda.</p>
            <strong className="order-reference">{lastOrder.reference}</strong>
          </section>
          <section className="confirmation-details">
            <h2>Detail Pesanan</h2>
            <div className="confirmation-row">
              <span>Nama Pembeli</span>
              <strong>{lastOrder.buyerName}</strong>
            </div>
            <div className="confirmation-row">
              <span>Tipe Pesanan</span>
              <strong>{lastOrder.orderType === "delivery" ? "Delivery Order" : "Order di Tempat"}</strong>
            </div>
            <div className="confirmation-row">
              <span>{lastOrder.orderType === "delivery" ? "Alamat Pengiriman" : "Outlet"}</span>
              <strong>
                {lastOrder.orderType === "delivery"
                  ? lastOrder.deliveryAddress ?? "—"
                  : lastOrder.outlet}
              </strong>
            </div>
            {lastOrder.orderType === "delivery" && lastOrder.whatsappNumber && (
              <div className="confirmation-row">
                <span>No. WhatsApp</span>
                <strong>{lastOrder.whatsappNumber}</strong>
              </div>
            )}
            <div className="confirmation-row">
              <span>Metode Pembayaran</span>
              <strong>{lastOrder.paymentMethod}</strong>
            </div>
            <div className="confirmation-row confirmation-items-heading">
              <span>Item</span>
              <strong>{getCartItemCount(lastOrder.items)} item</strong>
            </div>
            <ul className="confirmed-items">
              {lastOrder.items.map((line) => {
                return (
                  <li key={line.id}>
                    <span>{line.name} × {line.quantity}</span>
                    <strong>{formatPrice(getItemUnitPrice(line) * line.quantity)}</strong>
                  </li>
                );
              })}
            </ul>
            <div className="confirmation-total">
              <span>Total due</span>
              <strong>{formatPrice(lastOrder.total)}</strong>
            </div>
            <Link className="button button-green summary-action" href="/#our-menu">
              Back to menu
            </Link>
            <span className="summary-footnote">
              {lastOrder.orderType === "delivery"
                ? "Delivery order wajib menggunakan QRIS."
                : "Tunjukkan kode referensi ini di outlet."}
            </span>
          </section>
        </div>
      ) : (
        <section className="confirmation-empty">
          <h1>No recent order</h1>
          <p>Choose something from the menu to start your matcha moment.</p>
          <Link className="button button-green" href="/#our-menu">
            Explore the menu
          </Link>
        </section>
      )}
    </OrderPageLayout>
  );
}
