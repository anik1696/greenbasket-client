# GreenBasket Client

Frontend web application for **GreenBasket — Smart Grocery Marketplace & Delivery System**, built with Next.js 15 (App Router), TypeScript, Tailwind CSS, Framer Motion, and Recharts.

## Purpose
Makes everyday grocery shopping fast and organized for customers in Bangladesh while giving Store Managers dedicated inventory/order tools and giving Admins real-time visibility over stores, managers, and payment transactions.

## Key Features
- 3-slide animated hero section, dynamic Featured Products, Special Offers, Shop by Category, How It Works, and Partner Stores
- Advanced Shop search, multi-facet filters (category, store, price range, availability, discounts), sorting, and server-side pagination
- Login-gated Product Details page with automatic post-login redirect back to the selected product
- Full-width responsive dashboards for **Admin**, **Store Manager**, and **Customer** backed by MongoDB aggregations & Recharts graphs
- Backend-synced shopping cart with dynamic navbar count and **Cash on Delivery / Stripe Checkout** (`/payment/success`, `/payment/fail`, `/payment/cancel`)
- Built-in **Gemini AI Grocery Assistant** chat widget with formatted responses and clickable catalog product cards
- Dark/light theme toggle, skeleton loaders, custom 404 & error pages

## Tech Stack & npm Packages
- `next`, `react`, `react-dom`, `typescript`
- `tailwindcss`, `clsx`, `tailwind-merge`
- `framer-motion` (animations)
- `recharts` (dashboard visualizations)
- `lucide-react`, `react-icons` (including the new X logo)
- `axios`, `react-hot-toast`
- `better-auth`, `mongodb`

## Environment Variables
Copy `.env.example` to `.env.local` and configure:
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_BETTER_AUTH_URL`
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`
- `MONGODB_URI`, `DB_NAME`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`

## Local Setup
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Live Site & Repo Links
- Live Site URL: https://greenbasket-client-theta.vercel.app
- Live Server API: https://greenbasket-server-ykji.onrender.com
- Client Repository: https://github.com/anik1696/greenbasket-client
- Server Repository: https://github.com/anik1696/greenbasket-server
