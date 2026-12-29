import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { UserRole } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBDT(amount: number | string | null | undefined): string {
  const num = Number(amount) || 0;
  return `৳${num.toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function validatePassword(password: string): string | null {
  if (!password || password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter.';
  }
  return null;
}

export function getDashboardPath(role?: UserRole | string | null): string {
  switch (role) {
    case 'admin':
      return '/dashboard/admin';
    case 'store_manager':
      return '/dashboard/manager';
    default:
      return '/dashboard/customer';
  }
}

export function getRoleLabel(role?: UserRole | string | null): string {
  switch (role) {
    case 'admin':
      return 'Admin';
    case 'store_manager':
      return 'Store Manager';
    default:
      return 'Customer';
  }
}

export function effectivePrice(price: number, discountPrice?: number | null): number {
  if (discountPrice && discountPrice > 0 && discountPrice < price) return discountPrice;
  return price;
}

export function extractErrorMessage(err: unknown, fallback = 'Something went wrong.'): string {
  if (typeof err === 'object' && err !== null) {
    const maybeAxios = err as { response?: { data?: { message?: string } }; message?: string };
    if (maybeAxios.response?.data?.message) return maybeAxios.response.data.message;
    if (maybeAxios.message) return maybeAxios.message;
  }
  return fallback;
}
