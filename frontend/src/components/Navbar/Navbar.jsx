"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { HiBars3, HiSquares2X2, HiXMark } from "react-icons/hi2";
import { useSession } from "@/lib/auth-client";
import { ROLE_DASHBOARD_PATH } from "@/lib/constants";
import Logo from "@/components/Common/Logo";
import UserNavProfile from "./UserNavProfile";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = useSession();

  if (pathname.startsWith("/dashboard")) return null;

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const dashboardHref = session?.user
    ? ROLE_DASHBOARD_PATH[session.user.role || "student"] || "/dashboard/student"
    : null;

  return (
    <header className="sticky top-0 z-40 border-b border-[#A8DF8E]/40 bg-white/95 backdrop-blur">
      <div className="container-custom flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1.5 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                isActive(link.href)
                  ? "bg-[#A8DF8E] text-slate-900 shadow-xs"
                  : "text-slate-700 hover:bg-[#F0FFDF] hover:text-slate-900"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {dashboardHref && (
            <Link
              href={dashboardHref}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-emerald-900 transition hover:bg-[#F0FFDF]"
            >
              <HiSquares2X2 className="h-4 w-4" />
              Dashboard
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <UserNavProfile />
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="rounded-xl p-2 text-slate-700 transition hover:bg-[#F0FFDF] md:hidden"
        >
          {mobileOpen ? (
            <HiXMark className="h-6 w-6" />
          ) : (
            <HiBars3 className="h-6 w-6" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#A8DF8E]/30 bg-white px-4 py-4 md:hidden">
          <div className="space-y-1.5">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                  isActive(link.href)
                    ? "bg-[#A8DF8E] text-slate-900"
                    : "text-slate-700 hover:bg-[#F0FFDF]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {dashboardHref && (
              <Link
                href={dashboardHref}
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl bg-[#F0FFDF] px-3.5 py-2.5 text-sm font-bold text-emerald-900"
              >
                Dashboard
              </Link>
            )}
          </div>
          <div className="mt-4 border-t border-slate-100 pt-4">
            <UserNavProfile />
          </div>
        </div>
      )}
    </header>
  );
}
