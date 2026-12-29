import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { Logo } from '@/components/shared/Logo';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo />
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              Fresh produce, daily pantry essentials, and trusted neighborhood grocery stores
              delivered straight to your doorstep across Bangladesh.
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--brand)]"
              >
                <FaFacebookF className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--brand)]"
              >
                <FaXTwitter className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--brand)]"
              >
                <FaInstagram className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--brand)]"
              >
                <FaYoutube className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-[var(--text)]">Quick Links</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link href="/" className="hover:text-[var(--brand)] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-[var(--brand)] transition-colors">
                  Shop Groceries
                </Link>
              </li>
              <li>
                <Link href="/shop?hasDiscount=true" className="hover:text-[var(--brand)] transition-colors">
                  Special Offers
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[var(--brand)] transition-colors">
                  Become a Store Manager
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-[var(--text)]">Categories</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link href="/shop?category=Fresh+Vegetables" className="hover:text-[var(--brand)] transition-colors">
                  Fresh Vegetables
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Seasonal+Fruits" className="hover:text-[var(--brand)] transition-colors">
                  Seasonal Fruits
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Rice+%26+Grains" className="hover:text-[var(--brand)] transition-colors">
                  Rice & Grains
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Dairy+%26+Eggs" className="hover:text-[var(--brand)] transition-colors">
                  Dairy & Eggs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-[var(--text)]">Contact</h4>
            <ul className="mt-4 space-y-3 text-sm text-[var(--text-muted)]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" />
                <span>House 18, Road 11, Banani, Dhaka 1213</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[var(--brand)]" />
                <span>+880 1700-445566</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[var(--brand)]" />
                <span>support@greenbasket.com.bd</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row">
          <p>© {new Date().getFullYear()} GreenBasket. All rights reserved.</p>
          <p>Fresh groceries delivered daily with care.</p>
        </div>
      </div>
    </footer>
  );
}
