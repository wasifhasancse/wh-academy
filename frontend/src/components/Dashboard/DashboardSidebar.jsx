"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "@heroui/react";
import {
  HiAcademicCap,
  HiArrowRightOnRectangle,
  HiBookOpen,
  HiClipboardDocumentList,
  HiSquares2X2,
  HiUsers,
  HiVideoCamera,
} from "react-icons/hi2";
import { signOut } from "@/lib/auth-client";
import { ROLE_LABELS } from "@/lib/constants";
import Logo from "@/components/Common/Logo";
import RoleBadge from "@/components/Common/RoleBadge";

const MENUS = {
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: HiSquares2X2, exact: true },
    { href: "/dashboard/admin/users", label: "Users & Roles", icon: HiUsers },
    { href: "/dashboard/admin/courses", label: "Courses", icon: HiBookOpen },
    { href: "/dashboard/admin/lectures", label: "Lectures", icon: HiVideoCamera },
    { href: "/dashboard/admin/enrollments", label: "Enrollments", icon: HiClipboardDocumentList },
  ],
  instructor: [
    { href: "/dashboard/instructor", label: "Overview", icon: HiSquares2X2, exact: true },
    { href: "/dashboard/instructor/courses", label: "My Courses", icon: HiBookOpen },
    { href: "/dashboard/instructor/lectures", label: "My Lectures", icon: HiVideoCamera },
    { href: "/dashboard/instructor/students", label: "Enrolled Students", icon: HiUsers },
  ],
  student: [
    { href: "/dashboard/student", label: "Overview", icon: HiSquares2X2, exact: true },
    { href: "/dashboard/student/enrollments", label: "My Enrollments", icon: HiClipboardDocumentList },
    { href: "/courses", label: "Browse Courses", icon: HiBookOpen },
  ],
};

export default function DashboardSidebar({ user, role, onNavigate }) {
  const pathname = usePathname();
  const router = useRouter();
  const items = MENUS[role] || MENUS.student;

  const handleLogout = async () => {
    await signOut();
    toast.success("Signed out successfully.");
    router.push("/");
    router.refresh();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="mb-8 px-1">
        <Logo subtitle={`${ROLE_LABELS[role] || "Student"} Hub`} onClick={onNavigate} />
      </div>

      <nav className="space-y-6" aria-label="Dashboard navigation">
        <div>
          <p className="mb-2.5 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-400">
            Workspace
          </p>
          <div className="space-y-1">
            {items.map(({ href, label, icon: Icon, exact }) => {
              const active = exact ? pathname === href : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                    active
                      ? "bg-[#F0FFDF] text-emerald-950 ring-1 ring-[#A8DF8E]/70"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      active
                        ? "bg-white text-emerald-800"
                        : "bg-slate-50 text-slate-500"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="truncate">{label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2.5 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-400">
            Public Site
          </p>
          <Link
            href="/courses"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
              <HiAcademicCap className="h-4 w-4" />
            </span>
            Course Library
          </Link>
        </div>
      </nav>

      <div className="mt-auto pt-6">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FFD8DF] text-xs font-extrabold text-slate-900">
              {user?.image ? (
                <img
                  src={user.image}
                  alt={user.name || "User"}
                  className="h-full w-full object-cover"
                />
              ) : (
                (user?.name || "U").slice(0, 1).toUpperCase()
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-slate-900">
                {user?.name || "User"}
              </p>
              <p className="truncate text-[10px] text-slate-500">
                {user?.email}
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2">
            <RoleBadge role={role} />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-600 transition hover:bg-[#FFD8DF]/70 hover:text-rose-900"
            >
              <HiArrowRightOnRectangle className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
