"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HiEnvelope, HiMapPin, HiPhone } from "react-icons/hi2";
import Logo from "@/components/Common/Logo";

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/dashboard")) return null;

  return (
    <footer className="mt-auto border-t border-[#A8DF8E]/40 bg-white pt-12 pb-8">
      <div className="container-custom">
        <div className="grid grid-cols-1 gap-8 border-b border-slate-100 pb-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Logo subtitle="" />
            <p className="text-xs leading-6 text-slate-600">
              A focused course enrollment and learning platform connecting
              students, instructors, and administrators.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-900">
              Platform
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <Link href="/" className="hover:text-emerald-800">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/courses" className="hover:text-emerald-800">
                  All Courses
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-emerald-800">
                  About WH Academy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-emerald-800">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-900">
              Dashboards
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <Link href="/dashboard/student" className="hover:text-emerald-800">
                  Student Panel
                </Link>
              </li>
              <li>
                <Link href="/dashboard/instructor" className="hover:text-emerald-800">
                  Instructor Workspace
                </Link>
              </li>
              <li>
                <Link href="/dashboard/admin" className="hover:text-emerald-800">
                  Admin Console
                </Link>
              </li>
              <li>
                <Link href="/signin" className="hover:text-emerald-800">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-900">
              Contact
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <HiEnvelope className="h-4 w-4 shrink-0 text-emerald-700" />
                support@whacademy.com
              </li>
              <li className="flex items-center gap-2">
                <HiPhone className="h-4 w-4 shrink-0 text-emerald-700" />
                +880 1700-000000
              </li>
              <li className="flex items-center gap-2">
                <HiMapPin className="h-4 w-4 shrink-0 text-emerald-700" />
                Dhaka, Bangladesh
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} WH Academy. All rights reserved.</p>
          <p>Next.js · Express 5 · MongoDB · Better Auth</p>
        </div>
      </div>
    </footer>
  );
}
