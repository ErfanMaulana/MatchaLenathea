"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icons";
import { useCart } from "@/components/CartProvider";
import { OrderPageLayout } from "@/components/OrderPageLayout";
import { OrderSummary } from "@/components/OrderSummary";

const outlets = [
  { name: "Senopati", hours: "Open daily 08:00 - 22:00" },
  { name: "Kota Kasablanka", hours: "Open daily 08:00 - 22:00" },
];

export default function CheckoutPage() {
  const [outlet, setOutlet] = useState("");
  const router = useRouter();
  const { cart, itemCount, completeOrder } = useCart();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!outlet || cart.length === 0) return;
    const order = completeOrder(outlet);
    if (order) router.push("/confirmation");
  }

  return (
    <OrderPageLayout step="Checkout" cartCount={itemCount}>
      <div className="order-page-intro">
        <Link className="back-link" href="/cart">
          <Icon name="arrow" width={14} height={14} />
          Back to cart
        </Link>
        <h1>Checkout</h1>
        <p>Choose a pickup outlet and review your order.</p>
      </div>

      <form className="checkout-columns" onSubmit={handleSubmit}>
        <div className="checkout-options">
          <fieldset className="checkout-panel pickup-panel">
            <legend>Pickup outlet</legend>
            <div className="pickup-options">
              {outlets.map((option) => (
                <label
                  className={outlet === option.name ? "pickup-option selected" : "pickup-option"}
                  key={option.name}
                >
                  <input
                    type="radio"
                    name="pickup-outlet"
                    value={option.name}
                    checked={outlet === option.name}
                    onChange={() => setOutlet(option.name)}
                  />
                  <span className="pickup-indicator" aria-hidden="true" />
                  <span>
                    <strong>{option.name}</strong>
                    <small>{option.hours}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <section className="checkout-panel payment-panel">
            <h2>Pay at pickup</h2>
            <p>Payment is made at the outlet when you collect your order.</p>
          </section>
          {cart.length === 0 && (
            <Link className="checkout-empty-link" href="/#our-menu">
              Your cart is empty. Add an item from the menu.
            </Link>
          )}
        </div>

        <OrderSummary
          cart={cart}
          emptyMessage="Add an item from the menu to place an order."
          totalLabel="Total to pay"
        >
          <button
            className="button button-green summary-action"
            type="submit"
            disabled={!outlet || cart.length === 0}
          >
            Confirm pickup order
          </button>
          <span className="summary-footnote">Demo only - no payment is taken</span>
        </OrderSummary>
      </form>
    </OrderPageLayout>
  );
}
