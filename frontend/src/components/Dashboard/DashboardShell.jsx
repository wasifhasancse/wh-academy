"use client";

import Link from "next/link";
import { useState } from "react";
import { HiBars3, HiXMark } from "react-icons/hi2";
import { ROLE_LABELS } from "@/lib/constants";
import DashboardSidebar from "./DashboardSidebar";
import QuickActionsMenu from "./QuickActionsMenu";

export default function DashboardShell({ user, role, children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F6F8F5] text-slate-800">
      <div className="mx-auto grid min-h-screen max-w-[1800px] grid-cols-1 xl:grid-cols-[270px_minmax(0,1fr)]">
        <aside className="sticky top-0 hidden h-screen overflow-y-auto border-r border-slate-100 bg-white px-5 py-6 xl:block">
          <DashboardSidebar user={user} role={role} />
        </aside>

        <div className="min-w-0">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-100 bg-white/95 px-4 backdrop-blur sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open dashboard menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 xl:hidden"
              >
                <HiBars3 className="h-5 w-5" />
              </button>
              <div>
                <p className="text-[11px] font-semibold text-slate-400">
                  WH Academy / {ROLE_LABELS[role] || "Dashboard"}
                </p>
                <p className="text-sm font-extrabold text-slate-900">
                  Dashboard Workspace
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                href="/profile"
                className="hidden rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-[#A8DF8E] hover:bg-[#F0FFDF] sm:inline-flex"
              >
                Profile
              </Link>
              <QuickActionsMenu role={role} />
            </div>
          </header>

          {drawerOpen && (
            <div className="fixed inset-0 z-50 xl:hidden">
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setDrawerOpen(false)}
                className="absolute inset-0 bg-slate-950/35"
              />
              <aside className="relative flex h-full w-[min(84vw,300px)] flex-col overflow-y-auto bg-white px-5 py-6 shadow-xl">
                <button
                  type="button"
                  aria-label="Close navigation"
                  onClick={() => setDrawerOpen(false)}
                  className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <HiXMark className="h-5 w-5" />
                </button>
                <DashboardSidebar
                  user={user}
                  role={role}
                  onNavigate={() => setDrawerOpen(false)}
                />
              </aside>
            </div>
          )}

          <main className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
