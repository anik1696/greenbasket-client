'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Box,
  CheckCircle2,
  Clock,
  Package,
  PackageCheck,
  PackageX,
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
import { useAuth } from '@/context/AuthContext';
import { formatBDT } from '@/lib/utils';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatCardSkeleton } from '@/components/shared/Skeletons';
import type { ManagerOverviewStats } from '@/types';

const STOCK_COLORS = ['#16a34a', '#d97706', '#dc2626'];

function ManagerOverviewInner() {
  const { store, user } = useAuth();
  const [stats, setStats] = useState<ManagerOverviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<ManagerOverviewStats>('/api/dashboard/manager/overview')
      .then(({ data }) => setStats(data))
      .catch(() => setError('Could not load store analytics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-64" />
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
        {error || 'Store overview unavailable.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">
          {store?.name || user?.storeName || 'My Store'} Overview
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Real-time inventory and sales metrics scoped to your assigned store.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Products" value={stats.totalProducts} icon={Box} tone="blue" />
        <StatCard
          title="Available Products"
          value={stats.availableProducts}
          icon={PackageCheck}
          tone="brand"
        />
        <StatCard
          title="Low Stock Products"
          value={stats.lowStockProducts}
          icon={AlertTriangle}
          tone="amber"
        />
        <StatCard
          title="Out of Stock"
          value={stats.outOfStockProducts}
          icon={PackageX}
          tone="red"
        />
        <StatCard title="Total Orders" value={stats.totalOrders} icon={Package} tone="blue" />
        <StatCard title="Pending Orders" value={stats.pendingOrders} icon={Clock} tone="amber" />
        <StatCard
          title="Completed Orders"
          value={stats.completedOrders}
          icon={CheckCircle2}
          tone="brand"
        />
        <StatCard
          title="Total Sales"
          value={formatBDT(stats.totalSales)}
          icon={Banknote}
          tone="brand"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card-surface p-5">
          <h2 className="font-display text-base font-bold text-[var(--text)]">
            7-Day Store Sales (BDT)
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.salesTrend}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => [formatBDT(Number(v)), 'Sales']} />
                <Bar dataKey="sales" fill="#14532d" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h2 className="font-display text-base font-bold text-[var(--text)]">
            Inventory Health
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.stockBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {stats.stockBreakdown.map((_, idx) => (
                    <Cell key={idx} fill={STOCK_COLORS[idx % STOCK_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ManagerOverviewPage() {
  return (
    <ProtectedRoute allowedRoles={['store_manager']}>
      <ManagerOverviewInner />
    </ProtectedRoute>
  );
}
