"use client";

import { HiArrowRight, HiInformationCircle, HiPlay, HiVideoCamera } from "react-icons/hi2";

export default function CurriculumList({
  lectures = [],
  activeLectureId,
  onSelect,
}) {
  return (
    <section className="card-surface overflow-hidden border-slate-100 lg:sticky lg:top-24">
      <div className="border-b border-slate-100 bg-linear-to-r from-[#F0FFDF]/80 to-white px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-800">
              Course Curriculum
            </p>
            <h2 className="mt-0.5 text-lg font-extrabold text-slate-900">
              Course Content
            </h2>
            <p className="text-xs text-slate-500">
              {lectures.length} {lectures.length === 1 ? "lecture" : "lectures"}
            </p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-800 shadow-xs">
            <HiVideoCamera className="h-5 w-5" />
          </span>
        </div>
      </div>

      {lectures.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <HiInformationCircle className="mx-auto h-9 w-9 text-slate-300" />
          <p className="mt-3 text-sm font-bold text-slate-700">
            Lessons coming soon
          </p>
          <p className="mt-1 text-xs text-slate-500">
            No lectures have been added to this course yet.
          </p>
        </div>
      ) : (
        <div className="max-h-[65vh] space-y-2 overflow-y-auto p-3.5">
          {lectures.map((lecture, index) => {
            const isActive = lecture.id === activeLectureId;
            return (
              <button
                key={lecture.id}
                type="button"
                onClick={() => onSelect(lecture)}
                aria-current={isActive ? "true" : undefined}
                className={`group flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3 text-left transition ${
                  isActive
                    ? "border-[#A8DF8E] bg-[#F0FFDF] text-slate-900 shadow-xs"
                    : "border-slate-100 bg-white text-slate-700 hover:border-[#A8DF8E]/70 hover:bg-[#F0FFDF]/50"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                    isActive
                      ? "bg-[#A8DF8E] text-emerald-950"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm font-bold leading-5">
                    {lecture.title}
                  </span>
                  <span className="mt-0.5 block text-[11px] font-medium text-slate-500">
                    Lesson {lecture.orderIndex}
                    {lecture.duration ? ` · ${lecture.duration}` : ""}
                  </span>
                </span>
                {isActive ? (
                  <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-emerald-800">
                    <HiPlay className="h-3.5 w-3.5" />
                  </span>
                ) : (
                  <HiArrowRight className="mt-2 h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald-800" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
