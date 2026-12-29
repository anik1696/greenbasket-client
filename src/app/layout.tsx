import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/shared/Providers';
import { GroceryAssistantWidget } from '@/components/ai/GroceryAssistantWidget';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'GreenBasket — Fresh Grocery Marketplace & Delivery',
  description:
    'Order fresh vegetables, seasonal fruits, pantry staples, and daily essentials from trusted local grocery stores across Bangladesh.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen antialiased">
        <Providers>
          {children}
          <GroceryAssistantWidget />
        </Providers>
      </body>
    </html>
  );
}
