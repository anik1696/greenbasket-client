'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Store, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { extractErrorMessage, formatDate } from '@/lib/utils';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { TableRowSkeleton } from '@/components/shared/Skeletons';
import type { ManagerRecord } from '@/types';

function ManageManagersInner() {
  const [managers, setManagers] = useState<ManagerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadManagers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<{ managers: ManagerRecord[] }>('/api/admin/managers');
      setManagers(data.managers || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not load store managers.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadManagers();
  }, []);

  const toggleStatus = async (manager: ManagerRecord) => {
    setBusyId(manager.id);
    try {
      const nextActive = !manager.isActive;
      const { data } = await api.patch<{ message: string }>(
        `/api/admin/managers/${manager.id}/status`,
        { isActive: nextActive }
      );
      toast.success(data.message);
      setManagers((prev) =>
        prev.map((m) => (m.id === manager.id ? { ...m, isActive: nextActive } : m))
      );
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update manager status.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">
          Manage Store Managers
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Activate or deactivate registered grocery store manager accounts.
        </p>
      </div>

      {!loading && managers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No store managers registered yet"
          description="When store managers sign up, they will appear here for review."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3.5">Manager</th>
                <th className="px-4 py-3.5">Assigned Store</th>
                <th className="px-4 py-3.5">Joined</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading
                ? Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />)
                : managers.map((m) => (
                    <tr key={m.id} className="hover:bg-[var(--surface-muted)]/50">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {m.image ? (
                            <img
                              src={m.image}
                              alt={m.name}
                              className="h-9 w-9 rounded-lg object-cover"
                            />
                          ) : (
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-xs font-bold text-[var(--brand)]">
                              {m.name.slice(0, 1).toUpperCase()}
                            </span>
                          )}
                          <div>
                            <p className="font-semibold text-[var(--text)]">{m.name}</p>
                            <p className="text-xs text-[var(--text-muted)]">{m.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5 text-[var(--text)]">
                          <Store className="h-4 w-4 text-[var(--brand)]" />
                          <span>{m.store?.name || m.storeName || 'Unassigned'}</span>
                        </div>
                        {m.store?.location && (
                          <p className="text-xs text-[var(--text-muted)]">{m.store.location}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--text-muted)]">
                        {formatDate(m.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={m.isActive ? 'Active' : 'Inactive'} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          disabled={busyId === m.id}
                          onClick={() => toggleStatus(m)}
                          className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                            m.isActive
                              ? 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
                              : 'bg-[var(--brand)] text-white dark:text-[#052e16] hover:bg-[var(--brand-hover)]'
                          }`}
                        >
                          {busyId === m.id
                            ? 'Updating...'
                            : m.isActive
                            ? 'Deactivate'
                            : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function AdminManagersPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <ManageManagersInner />
    </ProtectedRoute>
  );
}
