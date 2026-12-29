'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock, Package, XCircle } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { api } from '@/lib/api';
import { formatBDT, formatDate } from '@/lib/utils';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { StatCardSkeleton } from '@/components/shared/Skeletons';
import { EmptyState } from '@/components/shared/EmptyState';
import type { CustomerOverviewStats } from '@/types';

const STATUS_COLORS = ['#16a34a', '#d97706', '#0284c7', '#dc2626', '#6366f1'];

export default function CustomerOverviewPage() {
  const [stats, setStats] = useState<CustomerOverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<CustomerOverviewStats>('/api/dashboard/customer/overview')
      .then(({ data }) => setStats(data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-56" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">
            Customer Overview
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Track your grocery orders, spending, and recent deliveries.
          </p>
        </div>
        <Link href="/shop" className="btn-primary">
          Shop Groceries <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Orders" value={stats?.totalOrders ?? 0} icon={Package} tone="blue" />
        <StatCard title="Pending Orders" value={stats?.pendingOrders ?? 0} icon={Clock} tone="amber" />
        <StatCard
          title="Completed Orders"
          value={stats?.completedOrders ?? 0}
          icon={CheckCircle2}
          tone="brand"
        />
        <StatCard
          title="Cancelled Orders"
          value={stats?.cancelledOrders ?? 0}
          icon={XCircle}
          tone="red"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[var(--text)]">Recent Orders</h2>
            <Link
              href="/dashboard/customer/orders"
              className="text-xs font-semibold text-[var(--brand)] hover:underline"
            >
              View all
            </Link>
          </div>

          {!stats || stats.recentOrders.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No orders yet"
              description="Once you place an order, your recent deliveries will appear here."
              actionLabel="Browse Shop"
              actionHref="/shop"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="border-b border-[var(--border)] text-xs uppercase text-[var(--text-muted)]">
                  <tr>
                    <th className="pb-3">Order #</th>
                    <th className="pb-3">Store</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Total</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {stats.recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="py-3 font-mono text-xs font-bold">{order.orderNumber}</td>
                      <td className="py-3 text-[var(--text-muted)]">{order.storeName}</td>
                      <td className="py-3 text-[var(--text-muted)]">{formatDate(order.createdAt)}</td>
                      <td className="py-3 font-bold tabular-nums">{formatBDT(order.totalAmount)}</td>
                      <td className="py-3">
                        <StatusBadge status={order.orderStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card-surface p-5">
          <h2 className="font-display text-base font-bold text-[var(--text)]">Order Breakdown</h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Total spent: <span className="font-bold text-[var(--text)]">{formatBDT(stats?.totalSpent ?? 0)}</span>
          </p>
          <div className="mt-3 h-64 w-full">
            {!stats || stats.statusBreakdown.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-[var(--text-muted)]">
                No order data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.statusBreakdown}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {stats.statusBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={STATUS_COLORS[idx % STATUS_COLORS.length]} />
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
