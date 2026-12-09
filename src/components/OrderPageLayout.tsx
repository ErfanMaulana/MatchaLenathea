import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";

export function OrderPageLayout({
  step,
  cartCount,
  children,
}: {
  step: "Cart" | "Checkout" | "Confirmation";
  cartCount: number;
  children: ReactNode;
}) {
  return (
    <div className="order-layout">
      <header className="order-page-header">
        <BrandLogo />
        {step === "Cart" ? (
          <Link className="order-cart-pill" href="/cart" aria-current="page">
            Cart <span>{cartCount}</span>
          </Link>
        ) : (
          <span className="order-step">
            {step === "Checkout" ? "02" : "03"} / {step}
          </span>
        )}
      </header>
      <main className="order-page-main">{children}</main>
      <footer className="order-page-footer">
        <span>Matcha Lenathea</span>
        <span>Senopati &amp; Kota Kasablanka / Jakarta</span>
      </footer>
    </div>
  );
}
