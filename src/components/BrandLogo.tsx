"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export function BrandLogo({ footer = false }: { footer?: boolean }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const className = footer ? "brand-logo brand-logo-footer" : "brand-logo";

  return (
    <Link className={className} href="/" aria-label="Matcha Lenathea home">
      {!logoFailed ? (
        <Image
          src="/Matcha Lenathea-Logo.svg"
          alt="Matcha Lenathea"
          width={184}
          height={50}
          unoptimized
          onError={() => setLogoFailed(true)}
          className="brand-image"
        />
      ) : (
        <>
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" fill="none">
              <path d="M20 5v22M14 6l6 20M26 6l-6 20M10 10l10 18M30 10 20 28M12 30h16" />
              <path d="M17 29c0 3 1 5 3 6 2-1 3-3 3-6" />
            </svg>
          </span>
          <span className="brand-type">
            <strong>matcha</strong>
            <span>lenathea</span>
          </span>
        </>
      )}
    </Link>
  );
}
