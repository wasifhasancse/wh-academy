"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "@heroui/react";
import { authClient } from "@/lib/auth-client";
import { ROLE_DASHBOARD_PATH, formatDate } from "@/lib/constants";
import RoleBadge from "@/components/Common/RoleBadge";

export default function ProfileCard({ user }) {
  const [name, setName] = useState(user?.name || "");
  const [image, setImage] = useState(user?.image || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async (event) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      toast.danger("Name must be at least 2 characters.");
      return;
    }
    setSaving(true);
    try {
      const { error } = await authClient.updateUser({
        name: name.trim(),
        image: image.trim() || undefined,
      });
      if (error) {
        toast.danger(error.message || "Could not update profile.");
        return;
      }
      toast.success("Profile updated.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card-surface mx-auto max-w-2xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[#A8DF8E] text-xl font-extrabold text-slate-900">
            {image ? (
              <img src={image} alt={name} className="h-full w-full object-cover" />
            ) : (
              (name || "U").slice(0, 1).toUpperCase()
            )}
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">{name}</h1>
            <p className="text-xs text-slate-500">{user?.email}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <RoleBadge role={user?.role} />
              <span className="text-[11px] text-slate-400">
                Joined {formatDate(user?.createdAt)}
              </span>
            </div>
          </div>
        </div>
        <Link
          href={ROLE_DASHBOARD_PATH[user?.role || "student"] || "/dashboard"}
          className="btn-secondary text-xs"
        >
          Go to Dashboard
        </Link>
      </div>

      <form onSubmit={handleSave} className="mt-6 space-y-4">
        <div>
          <label htmlFor="profile-name" className="form-label">
            Display Name
          </label>
          <input
            id="profile-name"
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="profile-image" className="form-label">
            Avatar Image URL
          </label>
          <input
            id="profile-image"
            type="url"
            className="form-input"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://example.com/avatar.jpg"
          />
        </div>
        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className="btn-primary text-sm">
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
