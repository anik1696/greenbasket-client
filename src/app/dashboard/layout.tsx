'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  Receipt,
  ShoppingCart,
  Store,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { Logo } from '@/components/shared/Logo';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { cn, getRoleLabel } from '@/lib/utils';

const NAV_BY_ROLE = {
  admin: [
    { href: '/dashboard/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/admin/managers', label: 'Manage Managers', icon: Users },
    { href: '/dashboard/admin/transactions', label: 'Transactions', icon: Receipt },
    { href: '/dashboard/admin/profile', label: 'Admin Profile', icon: User },
  ],
  store_manager: [
    { href: '/dashboard/manager', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/manager/store', label: 'My Store', icon: Store },
    { href: '/dashboard/manager/add-product', label: 'Add Product', icon: PlusCircle },
    { href: '/dashboard/manager/orders', label: 'Manage Orders', icon: Package },
    { href: '/dashboard/manager/profile', label: 'Manager Profile', icon: User },
  ],
  customer: [
    { href: '/dashboard/customer', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/customer/cart', label: 'My Cart', icon: ShoppingCart },
    { href: '/dashboard/customer/checkout', label: 'Checkout', icon: CreditCard },
    { href: '/dashboard/customer/orders', label: 'My Orders', icon: Package },
    { href: '/dashboard/customer/profile', label: 'Profile', icon: User },
  ],
};

function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = NAV_BY_ROLE[user?.role || 'customer'];

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-[var(--border)] px-5">
        <Logo />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-[var(--border)] px-5 py-4">
        <div className="flex items-center gap-3">
          {user?.image ? (
            <img src={user.image} alt={user.name} className="h-10 w-10 rounded-xl object-cover" />
          ) : (
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] font-display text-sm font-bold text-[var(--brand)]">
              {(user?.name || 'U').slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[var(--text)]">{user?.name}</p>
            <p className="truncate text-xs font-medium text-[var(--brand)]">
              {getRoleLabel(user?.role)}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                active
                  ? 'bg-[var(--brand)] text-white dark:text-[#052e16] shadow-sm'
                  : 'text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
              )}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                {label}
              </span>
              {label === 'My Cart' && cart.totalQuantity > 0 && (
                <span className="rounded-full bg-[var(--offer)] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                  {cart.totalQuantity}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-[var(--border)] p-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
        >
          <Home className="h-4 w-4" />
          Back to Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-[var(--bg)]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[var(--border)] bg-[var(--surface)] lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 border-r border-[var(--border)] bg-[var(--surface)] shadow-xl">
            {SidebarContent}
          </div>
          <div className="flex-1 bg-black/45" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="font-display text-sm font-bold text-[var(--text)]">
              {getRoleLabel(user?.role)} Dashboard
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/shop" className="btn-secondary !py-1.5 !text-xs">
              Shop
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <DashboardShell>{children}</DashboardShell>
    </ProtectedRoute>
  );
}
