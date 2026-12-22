"use client";

import { useState } from "react";
import { toast } from "@heroui/react";
import {
  HiLockClosed,
  HiLockOpen,
  HiMagnifyingGlass,
  HiUsers,
} from "react-icons/hi2";
import {
  GetAdminUsersAction,
  ToggleBlockUserAction,
  UpdateUserRoleAction,
} from "@/lib/Action/CrudAction";
import { USER_ROLES, formatDate } from "@/lib/constants";
import EmptyState from "@/components/Common/EmptyState";
import Pagination from "@/components/Common/Pagination";
import RoleBadge from "@/components/Common/RoleBadge";

export default function AdminUsersClient({
  initialUsers = [],
  initialPagination = { total: 0, page: 1, totalPages: 1 },
  currentAdminId = "",
}) {
  const [users, setUsers] = useState(initialUsers);
  const [pagination, setPagination] = useState(initialPagination);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  const loadUsers = async (opts = {}) => {
    setLoading(true);
    try {
      const res = await GetAdminUsersAction({
        search: opts.search ?? search,
        role: opts.role ?? roleFilter,
        status: opts.status ?? statusFilter,
        page: opts.page ?? 1,
      });
      if (res.success) {
        setUsers(res.users);
        if (res.pagination) setPagination(res.pagination);
      } else {
        toast.danger(res.message || "Failed to load users.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    const res = await UpdateUserRoleAction(userId, nextRole);
    if (!res.success) {
      toast.danger(res.message || "Could not update role.");
      return;
    }
    toast.success(res.message || "Role updated.");
    await loadUsers({ page: pagination.page });
  };

  const handleToggleBlock = async (user) => {
    const res = await ToggleBlockUserAction(user.id, !user.isBlocked);
    if (!res.success) {
      toast.danger(res.message || "Could not update user status.");
      return;
    }
    toast.success(res.message || "User status updated.");
    await loadUsers({ page: pagination.page });
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#A8DF8E]/40 pb-4">
        <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900">
          <HiUsers className="h-7 w-7 text-emerald-700" />
          Users & Role Management
        </h1>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          View all registered users, switch roles, and block or unblock accounts.
        </p>
      </div>

      <section className="card-surface grid gap-3 p-4 md:grid-cols-[1.5fr_0.7fr_0.7fr]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadUsers({ page: 1 });
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <HiMagnifyingGlass className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
              className="form-input pl-10!"
            />
          </div>
          <button type="submit" className="btn-primary px-4! text-xs">
            Search
          </button>
        </form>

        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            loadUsers({ role: e.target.value, page: 1 });
          }}
          className="form-input font-semibold"
        >
          <option value="all">All Roles</option>
          {USER_ROLES.map((role) => (
            <option key={role} value={role}>
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            loadUsers({ status: e.target.value, page: 1 });
          }}
          className="form-input font-semibold"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
      </section>

      {users.length === 0 ? (
        <EmptyState
          icon={HiUsers}
          title="No matching users"
          description="Try adjusting your search or filter criteria."
        />
      ) : (
        <div
          className={`card-surface overflow-hidden transition ${
            loading ? "opacity-60" : ""
          }`}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-xs sm:text-sm">
              <thead className="border-b border-[#A8DF8E]/40 bg-[#F0FFDF]/85 text-[11px] font-extrabold uppercase text-slate-700">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Current Role</th>
                  <th className="px-4 py-3">Change Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => {
                  const isSelf = user.id === currentAdminId;
                  return (
                    <tr key={user.id} className="hover:bg-[#F0FFDF]/30">
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900">{user.name}</p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Change role for ${user.name}`}
                          value={user.role}
                          disabled={isSelf}
                          onChange={(e) =>
                            handleRoleChange(user.id, e.target.value)
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize text-slate-800 disabled:opacity-50"
                        >
                          {USER_ROLES.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            user.isBlocked ? "badge-pink" : "badge-green"
                          }
                        >
                          {user.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleToggleBlock(user)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40 ${
                            user.isBlocked
                              ? "bg-[#F0FFDF] text-emerald-900 hover:bg-[#A8DF8E]"
                              : "bg-[#FFD8DF] text-rose-900 hover:bg-rose-600 hover:text-white"
                          }`}
                        >
                          {user.isBlocked ? (
                            <>
                              <HiLockOpen className="h-3.5 w-3.5" /> Unblock
                            </>
                          ) : (
                            <>
                              <HiLockClosed className="h-3.5 w-3.5" /> Block
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={(next) => loadUsers({ page: next })}
      />
    </div>
  );
}
