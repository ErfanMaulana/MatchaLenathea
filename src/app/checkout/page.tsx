"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icons";
import { useCart } from "@/components/CartProvider";
import { OrderPageLayout } from "@/components/OrderPageLayout";
import { OrderSummary } from "@/components/OrderSummary";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

const outlets = [
  { name: "Senopati", hours: "Open daily 08:00 - 22:00" },
  { name: "Kota Kasablanka", hours: "Open daily 08:00 - 22:00" },
];

export default function CheckoutPage() {
  const [outlet, setOutlet] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const submissionStarted = useRef(false);
  const router = useRouter();
  const { cart, itemCount, completeOrder } = useCart();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!outlet || cart.length === 0 || submissionStarted.current) return;
    setOrderError("");
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setOrderError("Pemesanan online belum dikonfigurasi. Silakan hubungi outlet.");
      return;
    }

    submissionStarted.current = true;
    setSubmitting(true);
    const { data, error } = await supabase.rpc("place_pickup_order", {
      p_outlet: outlet,
      p_items: cart.map(({ menuId, quantity, milk, sugar }) => ({
        menuItemId: menuId,
        quantity,
        milk,
        sugar,
      })),
    });
    setSubmitting(false);
    if (error || !data?.[0]) {
      submissionStarted.current = false;
      console.error("Unable to create pickup order.", error);
      setOrderError("Pesanan belum dapat dibuat. Periksa koneksi lalu coba lagi.");
      return;
    }

    const order = completeOrder(outlet, data[0].reference, data[0].total_idr);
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
          {orderError && <p className="checkout-error" role="alert">{orderError}</p>}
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
            disabled={!outlet || cart.length === 0 || submitting}
          >
            {submitting ? "Placing order..." : "Confirm pickup order"}
          </button>
          <span className="summary-footnote">Payment is collected at pickup.</span>
        </OrderSummary>
      </form>
    </OrderPageLayout>
  );
}
