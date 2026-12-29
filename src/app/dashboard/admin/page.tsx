'use client';

import { useEffect, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  Clock,
  Package,
  ShoppingBag,
  Store,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '@/lib/api';
import { formatBDT } from '@/lib/utils';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatCardSkeleton } from '@/components/shared/Skeletons';
import type { AdminOverviewStats } from '@/types';

const CHART_COLORS = ['#14532d', '#16a34a', '#d97706', '#0284c7', '#6366f1', '#dc2626'];

function AdminOverviewInner() {
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<AdminOverviewStats>('/api/dashboard/admin/overview')
      .then(({ data }) => setStats(data))
      .catch(() => setError('Could not load admin analytics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-56" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="card-surface p-8 text-center text-sm text-red-600 dark:text-red-400">
        {error || 'No analytics data available.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">
          Platform Overview
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Live metrics aggregated directly from MongoDB across stores, orders, and payments.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Customers" value={stats.totalCustomers} icon={Users} tone="blue" />
        <StatCard
          title="Store Managers"
          value={stats.totalStoreManagers}
          icon={UserCheck}
          tone="brand"
        />
        <StatCard title="Total Stores" value={stats.totalStores} icon={Store} tone="brand" />
        <StatCard title="Total Products" value={stats.totalProducts} icon={ShoppingBag} tone="amber" />
        <StatCard title="Total Orders" value={stats.totalOrders} icon={Package} tone="blue" />
        <StatCard title="Pending Orders" value={stats.pendingOrders} icon={Clock} tone="amber" />
        <StatCard
          title="Delivered Orders"
          value={stats.deliveredOrders}
          icon={CheckCircle2}
          tone="brand"
        />
        <StatCard
          title="Total Revenue"
          value={formatBDT(stats.totalRevenue)}
          icon={Banknote}
          tone="brand"
          hint={`${stats.paidTransactions} successful payments`}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card-surface p-5">
          <h2 className="font-display text-base font-bold text-[var(--text)]">
            Last 7 Days Sales (BDT)
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.salesTrend}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => [formatBDT(Number(v)), 'Sales']} />
                <Bar dataKey="sales" fill="#16a34a" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h2 className="font-display text-base font-bold text-[var(--text)]">
            Products by Category
          </h2>
          <div className="mt-4 h-72 w-full">
            {stats.categoryDistribution.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-[var(--text-muted)]">
                No product category data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.categoryDistribution}
                    dataKey="count"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label={({ name, value }) => `${name} (${value})`}
                  >
                    {stats.categoryDistribution.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminOverviewInner />
    </ProtectedRoute>
  );
}
