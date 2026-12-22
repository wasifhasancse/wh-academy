import Link from "next/link";
import { HiAcademicCap } from "react-icons/hi2";

export default function Logo({ subtitle = "Online Learning Platform", onClick }) {
  return (
    <Link href="/" onClick={onClick} className="inline-flex items-center gap-2.5 group">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#A8DF8E] text-slate-900 shadow-sm transition-transform group-hover:scale-105">
        <HiAcademicCap className="h-6 w-6" />
      </span>
      <span className="leading-tight">
        <span className="block font-[family-name:var(--font-sora)] text-lg font-extrabold tracking-tight text-slate-900">
          WH <span className="text-emerald-800">Academy</span>
        </span>
        {subtitle && (
          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 sm:block">
            {subtitle}
          </span>
        )}
      </span>
    </Link>
  );
}
