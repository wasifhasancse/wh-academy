"use client";

import { useMemo, useState } from "react";
import { toast } from "@heroui/react";
import {
  HiBookOpen,
  HiMagnifyingGlass,
  HiPencilSquare,
  HiPlay,
  HiPlus,
  HiTrash,
  HiVideoCamera,
} from "react-icons/hi2";
import {
  DeleteLectureAction,
  GetManagedLecturesAction,
} from "@/lib/Action/CrudAction";
import { getEmbedVideoUrl } from "@/lib/videoHelper";
import EmptyState from "@/components/Common/EmptyState";
import ConfirmDialog from "@/components/Common/ConfirmDialog";
import LectureFormModal from "@/components/Forms/LectureFormModal";

export default function LecturesManagerClient({
  initialCourses = [],
  initialLectures = [],
  initialCourseFilter = "all",
  heading = "Lecture Management",
  subheading = "Add, edit, sequence, preview, and delete video lectures.",
}) {
  const [lectures, setLectures] = useState(initialLectures);
  const [prevInitial, setPrevInitial] = useState(initialLectures);
  if (prevInitial !== initialLectures) {
    setPrevInitial(initialLectures);
    setLectures(initialLectures);
  }
  const [courseFilter, setCourseFilter] = useState(initialCourseFilter);
  const [search, setSearch] = useState("");
  const [previewId, setPreviewId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingLecture, setEditingLecture] = useState(null);
  const [deletingLecture, setDeletingLecture] = useState(null);
  const [busy, setBusy] = useState(false);

  const refresh = async (nextCourse = courseFilter, nextSearch = search) => {
    const res = await GetManagedLecturesAction(nextCourse, nextSearch);
    if (res.success) setLectures(res.lectures);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lectures.filter((lecture) => {
      if (courseFilter !== "all" && lecture.courseId !== courseFilter) {
        return false;
      }
      if (q) {
        const hit =
          lecture.title.toLowerCase().includes(q) ||
          (lecture.description || "").toLowerCase().includes(q) ||
          (lecture.courseTitle || "").toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [lectures, courseFilter, search]);

  const handleDelete = async () => {
    if (!deletingLecture) return;
    setBusy(true);
    try {
      const res = await DeleteLectureAction(deletingLecture.id);
      if (!res.success) {
        toast.danger(res.message || "Failed to delete lecture.");
        return;
      }
      toast.success(res.message || "Lecture deleted.");
      setDeletingLecture(null);
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#A8DF8E]/40 pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900">
            <HiVideoCamera className="h-7 w-7 text-emerald-700" />
            {heading}
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">{subheading}</p>
        </div>

        <button
          type="button"
          disabled={initialCourses.length === 0}
          onClick={() => {
            setEditingLecture(null);
            setFormOpen(true);
          }}
          className="btn-primary self-start text-xs sm:self-auto"
        >
          <HiPlus className="h-4 w-4" /> Add Lecture
        </button>
      </div>

      <section className="card-surface grid gap-4 p-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lec-course-filter" className="form-label">
            Filter by Course
          </label>
          <select
            id="lec-course-filter"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="form-input font-semibold"
          >
            <option value="all">All Courses</option>
            {initialCourses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="lec-search" className="form-label">
            Search Lectures
          </label>
          <div className="relative">
            <HiMagnifyingGlass className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="lec-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or course..."
              className="form-input pl-10!"
            />
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          icon={HiVideoCamera}
          title="No lectures found"
          description={
            initialCourses.length === 0
              ? "Create a course first before adding video lectures."
              : "No lectures match your current filter. Add a lecture to get started."
          }
          actionLabel={initialCourses.length > 0 ? "Add Lecture" : undefined}
          onAction={
            initialCourses.length > 0
              ? () => {
                  setEditingLecture(null);
                  setFormOpen(true);
                }
              : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((lecture) => {
            const isPreviewing = previewId === lecture.id;
            const embed = getEmbedVideoUrl(lecture.videoUrl);
            return (
              <article key={lecture.id} className="card-surface space-y-3 p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="badge-green text-[10px]!">
                        <HiBookOpen className="h-3 w-3" />
                        {lecture.courseTitle || "Course"}
                      </span>
                      <span className="badge-slate text-[10px]!">
                        Order #{lecture.orderIndex}
                      </span>
                      {lecture.duration && (
                        <span className="text-[11px] font-semibold text-slate-400">
                          {lecture.duration}
                        </span>
                      )}
                    </div>
                    <h3 className="truncate text-sm font-extrabold text-slate-900 sm:text-base">
                      {lecture.title}
                    </h3>
                    <p className="line-clamp-2 text-xs text-slate-600">
                      {lecture.description || "No description provided."}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewId(isPreviewing ? null : lecture.id)
                      }
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                        isPreviewing
                          ? "border-[#FFAAB8] bg-[#FFD8DF] text-rose-900"
                          : "border-[#A8DF8E] bg-[#F0FFDF] text-emerald-900"
                      }`}
                    >
                      <HiPlay className="h-3.5 w-3.5" />
                      {isPreviewing ? "Close" : "Preview"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLecture(lecture);
                        setFormOpen(true);
                      }}
                      className="btn-secondary py-1.5! px-2.5! text-xs"
                    >
                      <HiPencilSquare className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingLecture(lecture)}
                      className="btn-danger py-1.5! px-2.5! text-xs"
                    >
                      <HiTrash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {isPreviewing && embed.embedUrl && (
                  <div className="aspect-video max-w-2xl overflow-hidden rounded-xl bg-black">
                    {embed.type === "direct" ? (
                      <video
                        src={embed.embedUrl}
                        controls
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <iframe
                        src={embed.embedUrl}
                        title={lecture.title}
                        className="h-full w-full border-0"
                        allowFullScreen
                      />
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {formOpen && (
        <LectureFormModal
          key={editingLecture?.id || "new-lecture"}
          isOpen={formOpen}
          courses={initialCourses}
          defaultCourseId={courseFilter !== "all" ? courseFilter : ""}
          editingLecture={editingLecture}
          onClose={() => setFormOpen(false)}
          onSaved={() => refresh()}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingLecture)}
        title="Delete Lecture?"
        message={`Permanently delete "${deletingLecture?.title}"?`}
        confirmLabel="Delete Lecture"
        busy={busy}
        onClose={() => setDeletingLecture(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
