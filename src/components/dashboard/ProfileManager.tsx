'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2, Save, Upload } from 'lucide-react';
import { api, uploadImageFile } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { extractErrorMessage, getRoleLabel } from '@/lib/utils';
import type { UserProfile } from '@/types';

export function ProfileManager() {
  const { user, store, updateLocalUser, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [image, setImage] = useState(user?.image || '');
  const [storeName, setStoreName] = useState(store?.name || user?.storeName || '');
  const [storeLocation, setStoreLocation] = useState(store?.location || '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setImage(url);
      toast.success('Photo uploaded. Click Save Changes to update your profile.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not upload photo. You can paste an image URL instead.'));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch<{ user: UserProfile; message: string }>('/api/auth/profile', {
        name,
        phone,
        address,
        image,
        storeName: user?.role === 'store_manager' ? storeName : undefined,
        storeLocation: user?.role === 'store_manager' ? storeLocation : undefined,
      });
      updateLocalUser(data.user);
      await refreshUser();
      toast.success('Profile saved.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">Profile Settings</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Manage your personal details and contact information.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card-surface space-y-5 p-6">
        <div className="flex flex-wrap items-center gap-4 border-b border-[var(--border)] pb-5">
          {image ? (
            <img
              src={image}
              alt={name || 'Profile'}
              className="h-16 w-16 rounded-2xl object-cover border border-[var(--border)]"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-soft)] font-display text-2xl font-bold text-[var(--brand)]">
              {(name || user?.email || 'U').slice(0, 1).toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-display text-base font-bold text-[var(--text)]">{user?.email}</p>
            <span className="mt-1 inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand)]">
              {getRoleLabel(user?.role)}
            </span>
          </div>
          <label className="btn-secondary ml-auto !py-2 !text-xs cursor-pointer">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            Upload Photo
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1700-000000"
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">Photo URL</label>
          <input
            type="text"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://example.com/avatar.jpg or upload a photo above"
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">Default Address</label>
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            rows={2}
            placeholder="House, Road, Area, City"
            className="input-field"
          />
        </div>

        {user?.role === 'store_manager' && (
          <div className="border-t border-[var(--border)] pt-4 space-y-4">
            <h2 className="font-display text-sm font-bold text-[var(--text)]">Assigned Store</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Store Name</label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Store Location</label>
                <input
                  type="text"
                  value={storeLocation}
                  onChange={(e) => setStoreLocation(e.target.value)}
                  placeholder="Dhanmondi, Dhaka"
                  className="input-field"
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
