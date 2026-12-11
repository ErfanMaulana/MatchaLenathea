"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icons";
import { useCart } from "@/components/CartProvider";
import { OrderPageLayout } from "@/components/OrderPageLayout";
import { OrderSummary } from "@/components/OrderSummary";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { OrderType, PaymentMethod } from "@/types";

const outlets = [
  { name: "Senopati", hours: "Open daily 08:00 - 22:00" },
  { name: "Kota Kasablanka", hours: "Open daily 08:00 - 22:00" },
];

type CheckoutErrors = {
  buyerName?: string;
  outlet?: string;
  deliveryAddress?: string;
  whatsappNumber?: string;
};

export default function CheckoutPage() {
  const [buyerName, setBuyerName] = useState("");
  const [orderType, setOrderType] = useState<OrderType>("onsite");
  const [outlet, setOutlet] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("QRIS");
  const [fieldErrors, setFieldErrors] = useState<CheckoutErrors>({});
  const [orderError, setOrderError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submissionStarted = useRef(false);
  const router = useRouter();
  const { cart, itemCount, completeOrder } = useCart();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionStarted.current) return;
    setOrderError("");

    const errors: CheckoutErrors = {};
    if (!buyerName.trim()) errors.buyerName = "Nama pembeli wajib diisi.";
    if (orderType === "onsite" && !outlet) errors.outlet = "Silakan pilih outlet.";
    if (orderType === "delivery" && !deliveryAddress.trim()) {
      errors.deliveryAddress = "Alamat pengiriman wajib diisi.";
    }
    if (orderType === "delivery") {
      const phoneDigits = whatsappNumber.replace(/\D/g, "");
      if (
        !/^\+?[0-9 ()-]+$/.test(whatsappNumber.trim()) ||
        phoneDigits.length < 8 ||
        phoneDigits.length > 15
      ) {
        errors.whatsappNumber = "Masukkan nomor WhatsApp yang valid.";
      }
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});

    if (cart.length === 0) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setOrderError("Pemesanan online belum dikonfigurasi. Silakan hubungi outlet.");
      return;
    }

    const location = orderType === "onsite" ? outlet : "Delivery";
    const savedAddress = orderType === "delivery" ? deliveryAddress.trim() : null;
    const savedWhatsapp = orderType === "delivery" ? whatsappNumber.trim() : null;

    submissionStarted.current = true;
    setSubmitting(true);
    const { data, error } = await supabase.rpc("place_order", {
      p_buyer_name: buyerName.trim(),
      p_order_type: orderType,
      p_outlet: location,
      p_delivery_address: savedAddress,
      p_whatsapp_number: savedWhatsapp,
      p_payment_method: paymentMethod,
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
      console.error("Unable to create order.", error);
      setOrderError(
        error?.code === "PGRST202" || error?.code === "42883"
          ? "Fungsi pemesanan terbaru belum tersedia di Supabase. Jalankan migration 20261211000000_checkout_order_details.sql."
          : "Pesanan belum dapat dibuat. Periksa koneksi lalu coba lagi.",
      );
      return;
    }

    const order = completeOrder(
      {
        buyerName: buyerName.trim(),
        orderType,
        outlet: location,
        deliveryAddress: savedAddress,
        whatsappNumber: savedWhatsapp,
        paymentMethod,
      },
      data[0].reference,
      data[0].total_idr,
    );
    if (order) router.push("/confirmation");
  }

  const orderDetails = {
    buyerName: buyerName.trim(),
    orderType,
    outlet: orderType === "onsite" ? outlet : "Delivery",
    deliveryAddress: orderType === "delivery" ? deliveryAddress.trim() : null,
    whatsappNumber: orderType === "delivery" ? whatsappNumber.trim() : null,
    paymentMethod,
  };

  return (
    <OrderPageLayout step="Checkout" cartCount={itemCount}>
      <div className="order-page-intro">
        <Link className="back-link" href="/cart">
          <Icon name="arrow" width={14} height={14} />
          Back to cart
        </Link>
        <h1>Checkout</h1>
        <p>Lengkapi detail pesanan sebelum konfirmasi.</p>
      </div>

      <form className="checkout-columns" onSubmit={handleSubmit} noValidate>
        <div className="checkout-options">
          <section className="checkout-panel buyer-panel">
            <h2>Informasi Pembeli</h2>
            <label className="checkout-field">
              Nama Pembeli
              <input
                name="buyer_name"
                autoComplete="name"
                maxLength={100}
                required
                value={buyerName}
                aria-invalid={Boolean(fieldErrors.buyerName)}
                aria-describedby={fieldErrors.buyerName ? "buyer-name-error" : undefined}
                onChange={(event) => {
                  setBuyerName(event.target.value);
                  setFieldErrors((current) => ({ ...current, buyerName: undefined }));
                }}
              />
              {fieldErrors.buyerName && (
                <small className="checkout-field-error" id="buyer-name-error" role="alert">
                  {fieldErrors.buyerName}
                </small>
              )}
            </label>
          </section>

          <fieldset className="checkout-panel choice-panel">
            <legend>Tipe Pesanan</legend>
            <div className="pickup-options">
              <label className={orderType === "onsite" ? "pickup-option selected" : "pickup-option"}>
                <input
                  type="radio"
                  name="order_type"
                  value="onsite"
                  checked={orderType === "onsite"}
                  onChange={() => {
                    setOrderType("onsite");
                    setFieldErrors((current) => ({ ...current, outlet: undefined }));
                  }}
                />
                <span className="pickup-indicator" aria-hidden="true" />
                <span>
                  <strong>Order di Tempat</strong>
                  <small>Pickup di outlet</small>
                </span>
              </label>
              <label className={orderType === "delivery" ? "pickup-option selected" : "pickup-option"}>
                <input
                  type="radio"
                  name="order_type"
                  value="delivery"
                  checked={orderType === "delivery"}
                  onChange={() => {
                    setOrderType("delivery");
                    setPaymentMethod("QRIS");
                    setFieldErrors((current) => ({
                      ...current,
                      outlet: undefined,
                      deliveryAddress: undefined,
                      whatsappNumber: undefined,
                    }));
                  }}
                />
                <span className="pickup-indicator" aria-hidden="true" />
                <span>
                  <strong>Delivery Order</strong>
                  <small>Diantar ke alamat</small>
                </span>
              </label>
            </div>
          </fieldset>

          {orderType === "onsite" ? (
            <fieldset className="checkout-panel pickup-panel">
              <legend>Pilih Outlet</legend>
              <div className="pickup-options">
                {outlets.map((option) => (
                  <label
                    className={outlet === option.name ? "pickup-option selected" : "pickup-option"}
                    key={option.name}
                  >
                    <input
                      type="radio"
                      name="pickup_outlet"
                      value={option.name}
                      checked={outlet === option.name}
                      onChange={() => {
                        setOutlet(option.name);
                        setFieldErrors((current) => ({ ...current, outlet: undefined }));
                      }}
                    />
                    <span className="pickup-indicator" aria-hidden="true" />
                    <span>
                      <strong>{option.name}</strong>
                      <small>{option.hours}</small>
                    </span>
                  </label>
                ))}
              </div>
              {fieldErrors.outlet && (
                <small className="checkout-field-error" role="alert">{fieldErrors.outlet}</small>
              )}
            </fieldset>
          ) : (
            <section className="checkout-panel delivery-panel">
              <h2>Detail Pengiriman</h2>
              <label className="checkout-field">
                Alamat Pengiriman
                <textarea
                  name="delivery_address"
                  autoComplete="street-address"
                  maxLength={500}
                  required
                  rows={3}
                  value={deliveryAddress}
                  aria-invalid={Boolean(fieldErrors.deliveryAddress)}
                  aria-describedby={fieldErrors.deliveryAddress ? "delivery-address-error" : undefined}
                  onChange={(event) => {
                    setDeliveryAddress(event.target.value);
                    setFieldErrors((current) => ({ ...current, deliveryAddress: undefined }));
                  }}
                />
                {fieldErrors.deliveryAddress && (
                  <small className="checkout-field-error" id="delivery-address-error" role="alert">
                    {fieldErrors.deliveryAddress}
                  </small>
                )}
              </label>
              <label className="checkout-field">
                No. WhatsApp
                <input
                  name="whatsapp_number"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={30}
                  placeholder="+62 812 3456 7890"
                  required
                  value={whatsappNumber}
                  aria-invalid={Boolean(fieldErrors.whatsappNumber)}
                  aria-describedby={fieldErrors.whatsappNumber ? "whatsapp-error" : undefined}
                  onChange={(event) => {
                    setWhatsappNumber(event.target.value);
                    setFieldErrors((current) => ({ ...current, whatsappNumber: undefined }));
                  }}
                />
                {fieldErrors.whatsappNumber && (
                  <small className="checkout-field-error" id="whatsapp-error" role="alert">
                    {fieldErrors.whatsappNumber}
                  </small>
                )}
              </label>
            </section>
          )}

          <fieldset className="checkout-panel payment-panel choice-panel">
            <legend>Metode Pembayaran</legend>
            <div className="pickup-options">
              <label className={paymentMethod === "QRIS" ? "pickup-option selected" : "pickup-option"}>
                <input
                  type="radio"
                  name="payment_method"
                  value="QRIS"
                  checked={paymentMethod === "QRIS"}
                  onChange={() => setPaymentMethod("QRIS")}
                />
                <span className="pickup-indicator" aria-hidden="true" />
                <span>
                  <strong>QRIS</strong>
                  <small>Scan untuk membayar</small>
                </span>
              </label>
              {orderType === "onsite" && (
                <label className={paymentMethod === "Cash" ? "pickup-option selected" : "pickup-option"}>
                  <input
                    type="radio"
                    name="payment_method"
                    value="Cash"
                    checked={paymentMethod === "Cash"}
                    onChange={() => setPaymentMethod("Cash")}
                  />
                  <span className="pickup-indicator" aria-hidden="true" />
                  <span>
                    <strong>Cash (Tunai)</strong>
                    <small>Bayar di outlet</small>
                  </span>
                </label>
              )}
            </div>
            {orderType === "delivery" && (
              <p>Delivery Order wajib menggunakan pembayaran QRIS.</p>
            )}
          </fieldset>

          {orderError && <p className="checkout-error" role="alert">{orderError}</p>}
          {cart.length === 0 && (
            <Link className="checkout-empty-link" href="/#our-menu">
              Your cart is empty. Add an item from the menu.
            </Link>
          )}
        </div>

        <OrderSummary
          cart={cart}
          orderDetails={orderDetails}
          emptyMessage="Add an item from the menu to place an order."
          totalLabel="Total pembayaran"
        >
          <button
            className="button button-green summary-action"
            type="submit"
            disabled={cart.length === 0 || submitting}
          >
            {submitting ? "Placing order..." : "Konfirmasi Pesanan"}
          </button>
          <span className="summary-footnote">
            {orderType === "delivery" ? "Delivery wajib dibayar dengan QRIS." : "Pesanan diproses setelah dikonfirmasi."}
          </span>
        </OrderSummary>
      </form>
    </OrderPageLayout>
  );
}
