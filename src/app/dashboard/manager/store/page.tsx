'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Loader2, Pencil, PlusCircle, Store, Trash2, X } from 'lucide-react';
import { api } from '@/lib/api';
import { effectivePrice, extractErrorMessage, formatBDT } from '@/lib/utils';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { TableRowSkeleton } from '@/components/shared/Skeletons';
import type { CategoryInfo, Product } from '@/types';

function MyStoreInner() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    category: '',
    unit: '',
    price: '',
    discountPrice: '',
    stock: '',
    description: '',
    imageUrl: '',
  });

  const loadProducts = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get<{ products: Product[] }>('/api/products/manager/mine'),
        api.get<{ categories: CategoryInfo[] }>('/api/categories'),
      ]);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not load your store products.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      category: p.category,
      unit: p.unit,
      price: String(p.price),
      discountPrice: p.discountPrice ? String(p.discountPrice) : '',
      stock: String(p.stock),
      description: p.description,
      imageUrl: p.imageUrl,
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setEditSaving(true);
    try {
      await api.patch(`/api/products/${editing._id}`, {
        ...form,
        price: Number(form.price),
        discountPrice: form.discountPrice === '' ? null : Number(form.discountPrice),
        stock: Number(form.stock),
      });
      toast.success('Product updated.');
      setEditing(null);
      await loadProducts();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update product.'));
    } finally {
      setEditSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/api/products/${deleteTarget._id}`);
      toast.success('Product deleted.');
      setDeleteTarget(null);
      await loadProducts();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not delete product.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">My Store</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            View, update pricing, adjust stock, or remove products in your assigned store.
          </p>
        </div>
        <Link href="/dashboard/manager/add-product" className="btn-primary">
          <PlusCircle className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      {!loading && products.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No products in your store yet"
          description="Add your first grocery product so customers can discover and order from your store."
          actionLabel="Add Product"
          actionHref="/dashboard/manager/add-product"
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading
                ? Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)
                : products.map((p) => (
                    <tr key={p._id} className="hover:bg-[var(--surface-muted)]/50">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="h-11 w-11 rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-semibold text-[var(--text)]">{p.name}</p>
                            <p className="text-xs text-[var(--text-muted)]">{p.unit}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[var(--text-muted)]">{p.category}</td>
                      <td className="px-4 py-3.5 tabular-nums">
                        <span className="font-bold text-[var(--text)]">
                          {formatBDT(effectivePrice(p.price, p.discountPrice))}
                        </span>
                        {p.discountPercent > 0 && (
                          <span className="ml-2 text-xs text-[var(--text-muted)] line-through">
                            {formatBDT(p.price)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-medium tabular-nums">{p.stock}</td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={p.availability} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="rounded-lg border border-[var(--border)] p-2 text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--brand)] cursor-pointer"
                            aria-label={`Edit ${p.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 cursor-pointer"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="card-surface max-h-[90vh] w-full max-w-lg overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="font-display text-lg font-bold text-[var(--text)]">Edit Product</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Product Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                    required
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Unit</label>
                  <input
                    type="text"
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium">Price (৳)</label>
                  <input
                    type="number"
                    min={1}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Discount (৳)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.discountPrice}
                    onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Stock</label>
                  <input
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Image URL</label>
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={editSaving} className="btn-primary">
                  {editSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Product"
        description={`Are you sure you want to remove "${deleteTarget?.name}" from your store? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default function ManagerStorePage() {
  return (
    <ProtectedRoute allowedRoles={['store_manager']}>
      <MyStoreInner />
    </ProtectedRoute>
  );
}
