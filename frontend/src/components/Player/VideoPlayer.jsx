"use client";

import { HiPlay, HiVideoCamera } from "react-icons/hi2";
import { getEmbedVideoUrl } from "@/lib/videoHelper";

export default function VideoPlayer({ lecture, posterUrl }) {
  const embedInfo = lecture ? getEmbedVideoUrl(lecture.videoUrl) : null;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-lg">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#A8DF8E] text-slate-900">
            <HiPlay className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Course Player
            </p>
            <p className="truncate text-sm font-bold text-white">
              {lecture?.title || "Select a lesson to watch"}
            </p>
          </div>
        </div>
        {lecture && (
          <span className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-slate-300">
            Lesson {lecture.orderIndex}
          </span>
        )}
      </div>

      <div className="relative flex aspect-video items-center justify-center bg-black">
        {lecture && embedInfo?.embedUrl ? (
          embedInfo.type === "direct" ? (
            <video
              key={lecture.id}
              src={embedInfo.embedUrl}
              controls
              preload="none"
              poster={posterUrl || undefined}
              playsInline
              className="h-full w-full object-contain"
            />
          ) : (
            <iframe
              key={lecture.id}
              src={embedInfo.embedUrl}
              title={lecture.title}
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full border-0"
            />
          )
        ) : (
          <div className="max-w-sm px-6 text-center text-slate-300">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#A8DF8E]">
              <HiVideoCamera className="h-7 w-7" />
            </span>
            <p className="mt-4 text-sm font-bold text-white">
              {lecture ? "Video unavailable" : "Your lessons are ready"}
            </p>
            <p className="mt-1.5 text-xs leading-5 text-slate-400">
              {lecture
                ? "This lecture does not have a valid video URL yet."
                : "Select a lecture from the course content list to start watching."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
