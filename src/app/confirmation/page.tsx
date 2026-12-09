"use client";

import Link from "next/link";
import { Icon } from "@/components/Icons";
import { useCart } from "@/components/CartProvider";
import { OrderPageLayout } from "@/components/OrderPageLayout";
import { menuItems } from "@/data/menu";
import { formatPrice, getCartItemCount, getItemUnitPrice } from "@/lib/order";

export default function ConfirmationPage() {
  const { itemCount, lastOrder } = useCart();

  return (
    <OrderPageLayout step="Confirmation" cartCount={itemCount}>
      {lastOrder ? (
        <div className="confirmation-columns">
          <section className="confirmation-hero">
            <Icon name="leaf" width={42} height={42} />
            <span className="order-kicker">Order complete / Prototype</span>
            <h1>Order confirmed.</h1>
            <p>Keep this reference for pickup.</p>
            <strong className="order-reference">{lastOrder.reference}</strong>
          </section>
          <section className="confirmation-details">
            <h2>Pickup details</h2>
            <div className="confirmation-row">
              <span>Outlet</span>
              <strong>{lastOrder.outlet}</strong>
            </div>
            <div className="confirmation-row">
              <span>Payment</span>
              <strong>Pay at pickup</strong>
            </div>
            <div className="confirmation-row confirmation-items-heading">
              <span>Items</span>
              <strong>{getCartItemCount(lastOrder.items)} items</strong>
            </div>
            <ul className="confirmed-items">
              {lastOrder.items.map((line) => {
                const item = menuItems.find((menuItem) => menuItem.id === line.menuId);
                if (!item) return null;
                return (
                  <li key={line.id}>
                    <span>{item.name} × {line.quantity}</span>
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
            <span className="summary-footnote">No real order or payment was sent.</span>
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
