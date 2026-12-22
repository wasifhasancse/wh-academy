"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  HiAdjustmentsHorizontal,
  HiMagnifyingGlass,
  HiXMark,
} from "react-icons/hi2";
import { COURSE_CATEGORIES } from "@/lib/constants";

export default function CourseFilters({ total = 0 }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentSearch = searchParams.get("search") || "";
  const currentCategory = searchParams.get("category") || "all";
  const currentPrice = searchParams.get("price") || "all";
  const currentSort = searchParams.get("sort") || "newest";

  const [searchInput, setSearchInput] = useState(currentSearch);

  const updateQuery = (updates) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "all") params.delete(key);
      else params.set(key, value);
    });
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/courses?${qs}` : "/courses");
  };

  const handleSearch = (event) => {
    event.preventDefault();
    updateQuery({ search: searchInput.trim() });
  };

  const handleClear = () => {
    setSearchInput("");
    router.push("/courses");
  };

  const hasFilters = Boolean(
    currentSearch ||
      currentCategory !== "all" ||
      currentPrice !== "all" ||
      currentSort !== "newest",
  );

  return (
    <section className="card-surface overflow-hidden border-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0FFDF] text-emerald-800">
            <HiAdjustmentsHorizontal className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Filter & Search Courses
            </h2>
            <p className="text-xs text-slate-500">
              {total} {total === 1 ? "course" : "courses"} matched
            </p>
          </div>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-rose-800 transition hover:bg-[#FFD8DF]/60"
          >
            <HiXMark className="h-4 w-4" />
            Clear Filters
          </button>
        )}
      </div>

      <div className="grid gap-4 p-5 lg:grid-cols-[minmax(220px,1.5fr)_repeat(3,minmax(140px,0.7fr))]">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <HiMagnifyingGlass className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search title or topic..."
              className="form-input pl-10!"
            />
          </div>
          <button type="submit" className="btn-primary shrink-0 px-4! text-xs">
            Search
          </button>
        </form>

        <select
          aria-label="Filter by category"
          value={currentCategory}
          onChange={(event) => updateQuery({ category: event.target.value })}
          className="form-input font-semibold"
        >
          <option value="all">All Categories</option>
          {COURSE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by price"
          value={currentPrice}
          onChange={(event) => updateQuery({ price: event.target.value })}
          className="form-input font-semibold"
        >
          <option value="all">All Prices</option>
          <option value="free">Free Courses</option>
          <option value="paid">Paid Courses</option>
        </select>

        <select
          aria-label="Sort courses"
          value={currentSort}
          onChange={(event) => updateQuery({ sort: event.target.value })}
          className="form-input font-semibold"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="title-asc">Title: A to Z</option>
        </select>
      </div>
    </section>
  );
}
