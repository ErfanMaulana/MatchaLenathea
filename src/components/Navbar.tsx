"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { Icon } from "@/components/Icons";

const links = [
  { href: "#our-menu", label: "Menu" },
  { href: "#outlets", label: "Our cafes" },
  { href: "#matcha-bar", label: "Matcha Bar" },
];

export function Navbar({ itemCount }: { itemCount: number }) {
  return (
    <header className="site-header" id="top">
      <nav className="nav-shell" aria-label="Main navigation">
        <BrandLogo />
        <div className="nav-links">
          {links.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </div>
        <Link className="order-nav-button" href="/cart" aria-label={`Cart, ${itemCount} items`}>
          <Icon name="bag" width={18} height={18} />
          <span>Cart</span>
          <span className="order-count" aria-label={`${itemCount} items`}>
            {itemCount}
          </span>
        </Link>
      </nav>
    </header>
  );
}
