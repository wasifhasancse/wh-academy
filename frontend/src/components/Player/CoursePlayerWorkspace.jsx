"use client";

import { useState } from "react";
import { HiAcademicCap } from "react-icons/hi2";
import VideoPlayer from "./VideoPlayer";
import CurriculumList from "./CurriculumList";

export default function CoursePlayerWorkspace({ course, lectures = [] }) {
  const [activeLecture, setActiveLecture] = useState(lectures[0] || null);

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.75fr)_minmax(310px,0.95fr)]">
      <div className="min-w-0 space-y-5">
        <VideoPlayer lecture={activeLecture} posterUrl={course.thumbnailUrl} />

        {activeLecture && (
          <section className="card-surface border-slate-100 p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
              <span className="rounded-full bg-[#F0FFDF] px-3 py-1">
                Lesson {activeLecture.orderIndex}
              </span>
              {activeLecture.duration && (
                <span className="text-slate-500">{activeLecture.duration}</span>
              )}
            </div>
            <h2 className="mt-3 text-xl font-extrabold text-slate-900">
              {activeLecture.title}
            </h2>
            <p className="mt-2 whitespace-pre-line border-t border-slate-100 pt-3 text-sm leading-7 text-slate-600">
              {activeLecture.description ||
                "No additional description provided for this lecture."}
            </p>
          </section>
        )}

        <section className="card-surface border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFD8DF]/70 text-rose-900">
              <HiAcademicCap className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-800">
                Course Overview
              </p>
              <h2 className="text-lg font-extrabold text-slate-900">
                About this course
              </h2>
            </div>
          </div>
          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
            {course.description ||
              "Explore the structured video curriculum inside this course."}
          </p>
        </section>
      </div>

      <aside className="min-w-0">
        <CurriculumList
          lectures={lectures}
          activeLectureId={activeLecture?.id}
          onSelect={setActiveLecture}
        />
      </aside>
    </div>
  );
}
