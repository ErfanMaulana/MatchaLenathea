import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { CartProvider } from "@/components/CartProvider";
import "./globals.css";
import "./storefront-refresh.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Matcha Lenathea — A little ritual, every day",
  description:
    "Hand-whisked Uji matcha, thoughtfully made in Jakarta. Find your matcha latte, cake, soft serve, and little everyday ritual.",
  applicationName: "Matcha Lenathea",
  openGraph: {
    title: "Matcha Lenathea — A little ritual, every day",
    description:
      "First-harvest Uji matcha, thoughtfully whisked and made your way.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${plusJakarta.variable}`}
    >
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
