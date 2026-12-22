"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  HiAcademicCap,
  HiBookOpen,
  HiMagnifyingGlass,
  HiPlayCircle,
  HiShieldCheck,
  HiVideoCamera,
} from "react-icons/hi2";
import { DEFAULT_COURSE_THUMBNAIL } from "@/lib/constants";

export default function HeroSection({ courseCount = 0, featuredCourse = null }) {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const query = search.trim();
    router.push(
      query ? `/courses?search=${encodeURIComponent(query)}` : "/courses",
    );
  };

  return (
    <section className="relative overflow-hidden bg-linear-to-br from-[#F0FFDF] via-[#f8fff2] to-[#ffeef1]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-32 h-80 w-80 rounded-full bg-[#A8DF8E]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-0 h-80 w-80 rounded-full bg-[#FFAAB8]/25 blur-3xl"
      />
      <div className="container-custom relative grid min-h-[520px] items-center gap-12 py-14 lg:grid-cols-[1.08fr_0.92fr] lg:py-20">
        <div className="max-w-2xl">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#A8DF8E] bg-white/80 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-emerald-900 shadow-xs">
            <HiAcademicCap className="h-4 w-4" />
            Practical Online Learning
          </span>
          <h1 className="font-[family-name:var(--font-sora)] text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem]">
            Learn skills that move your{" "}
            <span className="text-emerald-800">future forward.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
            Browse curated courses, enroll with one click, and follow structured
            video lessons from experienced instructors at WH Academy.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 flex max-w-xl gap-2 rounded-2xl border border-white bg-white p-2 shadow-[0_12px_35px_rgba(27,65,41,0.1)] focus-within:ring-2 focus-within:ring-emerald-700"
          >
            <label htmlFor="hero-course-search" className="sr-only">
              Search courses
            </label>
            <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
              <HiMagnifyingGlass className="h-5 w-5 shrink-0 text-slate-400" />
              <input
                id="hero-course-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="What would you like to learn?"
                className="w-full bg-transparent py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />
            </div>
            <button type="submit" className="btn-primary shrink-0 px-4! text-xs sm:text-sm">
              Find Course
            </button>
          </form>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm font-semibold text-slate-600">
            <span className="inline-flex items-center gap-2">
              <HiBookOpen className="h-4 w-4 text-emerald-700" />
              {courseCount} courses
            </span>
            <span className="inline-flex items-center gap-2">
              <HiVideoCamera className="h-4 w-4 text-emerald-700" />
              Embedded video lessons
            </span>
            <span className="inline-flex items-center gap-2">
              <HiShieldCheck className="h-4 w-4 text-emerald-700" />
              Role-based dashboards
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl pb-6 pr-3 sm:pr-6">
          <div
            aria-hidden="true"
            className="absolute inset-4 translate-x-3 translate-y-3 rounded-[2.5rem] bg-[#A8DF8E]/55"
          />
          <div className="relative overflow-hidden rounded-4xl border border-white bg-white p-3 shadow-[0_24px_70px_rgba(31,41,55,0.12)]">
            <img
              src={featuredCourse?.thumbnailUrl || DEFAULT_COURSE_THUMBNAIL}
              alt={featuredCourse?.title || "Online learning workspace"}
              className="aspect-3/2 w-full rounded-3xl object-cover"
            />
          </div>

          {featuredCourse ? (
            <Link
              href={`/courses/${featuredCourse.id}`}
              className="absolute -bottom-1 left-4 right-6 flex items-center gap-3 rounded-2xl border border-white bg-white px-4 py-3 shadow-[0_12px_35px_rgba(31,41,55,0.14)] transition hover:-translate-y-0.5 sm:left-8 sm:right-auto sm:max-w-[85%]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0FFDF] text-emerald-800">
                <HiPlayCircle className="h-6 w-6" />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-extrabold text-emerald-800">
                  Featured course
                </span>
                <span className="block truncate text-xs font-bold text-slate-800">
                  {featuredCourse.title}
                </span>
              </span>
            </Link>
          ) : (
            <div className="absolute -bottom-1 left-4 flex items-center gap-3 rounded-2xl border border-white bg-white px-4 py-3 shadow-[0_12px_35px_rgba(31,41,55,0.14)] sm:left-8">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FFDF] text-emerald-800">
                <HiPlayCircle className="h-6 w-6" />
              </span>
              <span>
                <span className="block text-xs font-extrabold text-slate-900">
                  Learn at your pace
                </span>
                <span className="block text-xs text-slate-500">
                  Watch lessons anytime
                </span>
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
