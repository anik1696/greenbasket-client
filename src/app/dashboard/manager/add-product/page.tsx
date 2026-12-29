'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Loader2, PlusCircle, Upload } from 'lucide-react';
import { api, uploadImageFile } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { extractErrorMessage } from '@/lib/utils';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import type { CategoryInfo } from '@/types';

function AddProductInner() {
  const router = useRouter();
  const { store, user } = useAuth();
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    storeName: store?.name || user?.storeName || '',
    category: 'Fresh Vegetables',
    description: '',
    imageUrl: '',
    unit: '1 kg',
    price: '',
    discountPrice: '',
    stock: '20',
    isFeatured: false,
  });

  useEffect(() => {
    api
      .get<{ categories: CategoryInfo[] }>('/api/categories')
      .then(({ data }) => {
        const list = data.categories || [];
        setCategories(list);
        if (list.length > 0) {
          setForm((prev) => ({ ...prev, category: prev.category || list[0].name }));
        }
      })
      .catch(() => {});
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setForm((prev) => ({ ...prev, imageUrl: url }));
      toast.success('Image uploaded successfully.');
    } catch (err) {
      toast.error(
        extractErrorMessage(err, 'Image upload failed. You can paste a direct image URL below.')
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.imageUrl.trim()) {
      toast.error('Please upload a product image or paste an image URL.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/api/products', {
        ...form,
        price: Number(form.price),
        discountPrice: form.discountPrice === '' ? null : Number(form.discountPrice),
        stock: Number(form.stock),
      });
      toast.success('Product added to your store.');
      router.push('/dashboard/manager/store');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not add product.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">Add Product</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Publish a new grocery item to {store?.name || user?.storeName || 'your store'}.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card-surface space-y-5 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Product Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Organic Red Tomatoes"
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Store Name</label>
            <input
              type="text"
              value={form.storeName}
              readOnly
              className="input-field opacity-75 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Category</label>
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
            <label className="mb-1.5 block text-sm font-medium">Unit</label>
            <input
              type="text"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              placeholder="1 kg, 500 g, 1 dozen, 1 litre"
              className="input-field"
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Regular Price (৳)</label>
            <input
              type="number"
              min={1}
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="120"
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Discounted Price (৳)</label>
            <input
              type="number"
              min={0}
              value={form.discountPrice}
              onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
              placeholder="Optional"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Stock Quantity</label>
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

        {/* Image Upload */}
        <div className="space-y-3">
          <label className="block text-sm font-medium">Product Image</label>
          <div className="flex flex-wrap items-center gap-3">
            <label className="btn-secondary cursor-pointer">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploading ? 'Uploading...' : 'Upload Image File'}
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
            <span className="text-xs text-[var(--text-muted)]">or paste an image URL</span>
          </div>
          <input
            type="text"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            placeholder="https://images.unsplash.com/... or upload a file above"
            className="input-field"
          />
          {form.imageUrl && (
            <img
              src={form.imageUrl}
              alt="Preview"
              className="h-36 w-48 rounded-xl border border-[var(--border)] object-cover"
            />
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe freshness, origin, and ideal usage..."
            className="input-field"
            required
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
            className="h-4 w-4 accent-[var(--brand)]"
          />
          <span>Feature this product on the homepage</span>
        </label>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
            Add Product
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AddProductPage() {
  return (
    <ProtectedRoute allowedRoles={['store_manager']}>
      <AddProductInner />
    </ProtectedRoute>
  );
}
