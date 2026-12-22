"use client";

import Link from "next/link";
import { useState } from "react";
import {
  HiAcademicCap,
  HiArrowRight,
  HiPlayCircle,
  HiVideoCamera,
} from "react-icons/hi2";
import { formatPrice } from "@/lib/constants";

export default function CourseCard({ course }) {
  const [imgError, setImgError] = useState(false);
  const lectureCount = Number(course.lectureCount ?? 0);

  return (
    <article className="card-surface group flex h-full flex-col overflow-hidden border-slate-100 hover:-translate-y-1">
      <div className="relative aspect-16/10 w-full overflow-hidden bg-[#F0FFDF]">
        {course.thumbnailUrl && !imgError ? (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-linear-to-br from-[#F0FFDF] to-[#FFD8DF] text-emerald-800">
            <HiAcademicCap className="h-14 w-14" />
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-slate-950/45 via-transparent to-slate-950/10" />
        <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-emerald-900 shadow-xs">
          <HiVideoCamera className="h-3.5 w-3.5" />
          {lectureCount} {lectureCount === 1 ? "lesson" : "lessons"}
        </span>
        <span className="absolute bottom-3.5 right-3.5 rounded-full bg-[#FFD8DF] px-3 py-1 text-xs font-extrabold text-rose-950 shadow-xs">
          {formatPrice(course.price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="badge-green text-[10px]!">
            {course.category || "General"}
          </span>
          <span className="text-[11px] font-semibold text-slate-400">
            {course.level || "All Levels"}
          </span>
        </div>

        <h3 className="line-clamp-2 text-lg font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-emerald-800">
          {course.title}
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-slate-600">
          {course.description ||
            "Explore the lessons and build practical skills with this course."}
        </p>

        <p className="mt-3 text-xs font-semibold text-slate-500">
          By {course.instructorName || "WH Academy Instructor"}
        </p>

        <div className="mt-4 border-t border-slate-100 pt-4">
          <Link
            href={`/courses/${course.id}`}
            className="flex w-full items-center justify-between rounded-xl bg-[#F0FFDF] px-4 py-2.5 text-sm font-bold text-emerald-950 transition hover:bg-[#A8DF8E]"
          >
            <span className="inline-flex items-center gap-2">
              <HiPlayCircle className="h-5 w-5" />
              View course
            </span>
            <HiArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
