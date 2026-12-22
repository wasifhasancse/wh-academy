"use client";

import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";

export default function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-center gap-3 pt-4"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-[#A8DF8E] hover:bg-[#F0FFDF] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        <HiChevronLeft className="h-4 w-4" />
        Previous
      </button>
      <span className="rounded-xl bg-[#F0FFDF] px-4 py-2 text-xs font-bold text-emerald-900">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-[#A8DF8E] hover:bg-[#F0FFDF] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        Next
        <HiChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
