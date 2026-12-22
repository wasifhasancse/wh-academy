"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@heroui/react";
import {
  HiArrowRightOnRectangle,
  HiChevronDown,
  HiSquares2X2,
  HiUserCircle,
} from "react-icons/hi2";
import { signOut, useSession } from "@/lib/auth-client";
import { ROLE_DASHBOARD_PATH } from "@/lib/constants";
import RoleBadge from "@/components/Common/RoleBadge";
import LoadingSpinner from "@/components/Common/LoadingSpinner";

export default function UserNavProfile() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    const handleOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  if (isPending) {
    return (
      <div className="flex h-9 w-9 items-center justify-center">
        <LoadingSpinner inline label="Loading session" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/signin"
          className="rounded-xl px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-[#F0FFDF]"
        >
          Sign In
        </Link>
        <Link href="/signup" className="btn-primary py-2! px-4! text-xs">
          Join Free
        </Link>
      </div>
    );
  }

  const user = session.user;
  const role = user.role || "student";
  const dashboardHref = ROLE_DASHBOARD_PATH[role] || "/dashboard/student";
  const firstName = (user.name || "Account").split(" ")[0];
  const initials = (user.name || "U").slice(0, 1).toUpperCase();

  const handleLogout = async () => {
    setOpen(false);
    await signOut();
    toast.success("Signed out successfully.");
    router.push("/");
    router.refresh();
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex cursor-pointer items-center gap-2 rounded-full border border-[#A8DF8E] bg-[#F0FFDF] py-1 pl-1.5 pr-3 transition hover:bg-[#A8DF8E]/40"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#A8DF8E] text-xs font-extrabold text-slate-900">
          {user.image ? (
            <img
              src={user.image}
              alt={user.name || "User"}
              className="h-full w-full object-cover"
            />
          ) : (
            initials
          )}
        </span>
        <span className="hidden max-w-28 truncate text-xs font-bold text-slate-900 sm:block">
          {firstName}
        </span>
        <HiChevronDown
          className={`h-3.5 w-3.5 text-slate-600 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-[#A8DF8E]/40 bg-white p-2 shadow-xl">
          <div className="rounded-xl bg-[#F0FFDF]/70 px-3 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-extrabold text-slate-900">
                {user.name}
              </p>
              <RoleBadge role={role} />
            </div>
            <p className="mt-0.5 truncate text-xs text-slate-500">
              {user.email}
            </p>
          </div>
          <div className="my-1.5 h-px bg-slate-100" />
          <Link
            href={dashboardHref}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-[#F0FFDF] hover:text-emerald-900"
          >
            <HiSquares2X2 className="h-4 w-4 text-emerald-700" />
            My Dashboard
          </Link>
          <Link
            href="/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-[#F0FFDF] hover:text-emerald-900"
          >
            <HiUserCircle className="h-4 w-4 text-emerald-700" />
            Profile Settings
          </Link>
          <div className="my-1.5 h-px bg-slate-100" />
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-rose-700 transition hover:bg-[#FFD8DF]/60"
          >
            <HiArrowRightOnRectangle className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
