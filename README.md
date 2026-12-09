# Matcha Lenathea

A responsive Matcha Lenathea storefront built with Next.js App Router, TypeScript, and Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Configure WhatsApp ordering

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_WHATSAPP_NUMBER` to the business WhatsApp number in international format using digits only, including the country calling code (for example, `62...`). The variable is optional; without it, WhatsApp opens with the order message ready to share.

Add the same variable in the Vercel project settings before deployment to route order and event enquiries to the business number.

## Brand assets and outlet details

Place the approved logo at `public/Matcha Lenathea-Logo.svg`. If it is not present, the navbar and footer use a built-in chasen-inspired wordmark fallback.

Outlet map links open location searches for Senopati and Kota Kasablanka. Current opening hours are linked through Google Maps so visitors can check the latest information.

## Validate and deploy

```bash
npm run lint
npm run build
npm start
```

Deploy the repository to Vercel with the default Next.js settings. No external image host or private environment variable is required for the production build.
