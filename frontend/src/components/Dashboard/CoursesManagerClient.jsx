"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "@heroui/react";
import {
  HiBookOpen,
  HiEye,
  HiPencilSquare,
  HiPlus,
  HiSquares2X2,
  HiTableCells,
  HiTrash,
  HiVideoCamera,
} from "react-icons/hi2";
import {
  DeleteCourseAction,
  GetMyCoursesAction,
} from "@/lib/Action/CrudAction";
import { DEFAULT_COURSE_THUMBNAIL, formatPrice } from "@/lib/constants";
import EmptyState from "@/components/Common/EmptyState";
import ConfirmDialog from "@/components/Common/ConfirmDialog";
import CourseFormModal from "@/components/Forms/CourseFormModal";
import LectureFormModal from "@/components/Forms/LectureFormModal";

export default function CoursesManagerClient({
  initialCourses = [],
  basePath = "/dashboard/admin",
  heading = "Course Management",
  subheading = "Create, edit, and organize courses and video lectures.",
}) {
  const [courses, setCourses] = useState(initialCourses);
  const [prevInitial, setPrevInitial] = useState(initialCourses);
  if (prevInitial !== initialCourses) {
    setPrevInitial(initialCourses);
    setCourses(initialCourses);
  }
  const [viewMode, setViewMode] = useState("table");
  const [formOpen, setFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [deletingCourse, setDeletingCourse] = useState(null);
  const [quickLectureCourse, setQuickLectureCourse] = useState(null);
  const [busy, setBusy] = useState(false);

  const scope = basePath.includes("instructor") ? "mine" : "all";

  const refresh = async () => {
    const res = await GetMyCoursesAction(scope);
    if (res.success) setCourses(res.courses);
  };

  const handleDelete = async () => {
    if (!deletingCourse) return;
    setBusy(true);
    try {
      const res = await DeleteCourseAction(deletingCourse.id);
      if (!res.success) {
        toast.danger(res.message || "Failed to delete course.");
        return;
      }
      toast.success(res.message || "Course deleted.");
      setDeletingCourse(null);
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
            <HiBookOpen className="h-7 w-7 text-emerald-700" />
            {heading}
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">{subheading}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                viewMode === "table"
                  ? "bg-[#A8DF8E] text-slate-900"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <HiTableCells className="h-4 w-4" /> Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                viewMode === "grid"
                  ? "bg-[#A8DF8E] text-slate-900"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <HiSquares2X2 className="h-4 w-4" /> Cards
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingCourse(null);
              setFormOpen(true);
            }}
            className="btn-primary text-xs"
          >
            <HiPlus className="h-4 w-4" /> New Course
          </button>
        </div>
      </div>

      {courses.length === 0 ? (
        <EmptyState
          icon={HiBookOpen}
          title="No courses created yet"
          description="Create your first course to start adding video lectures."
          actionLabel="Create First Course"
          onAction={() => {
            setEditingCourse(null);
            setFormOpen(true);
          }}
        />
      ) : viewMode === "table" ? (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs sm:text-sm">
              <thead className="border-b border-[#A8DF8E]/40 bg-[#F0FFDF]/85 text-[11px] font-extrabold uppercase text-slate-700">
                <tr>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Students</th>
                  <th className="px-4 py-3">Lectures</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.map((course) => (
                  <tr key={course.id} className="hover:bg-[#F0FFDF]/35">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={course.thumbnailUrl || DEFAULT_COURSE_THUMBNAIL}
                          alt={course.title}
                          className="h-10 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                        />
                        <div className="min-w-0">
                          <p className="max-w-xs truncate font-bold text-slate-900">
                            {course.title}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {course.category} · {course.instructorName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {formatPrice(course.price)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-700">
                      {course.enrollmentCount ?? 0}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`${basePath}/lectures?courseId=${course.id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#A8DF8E] bg-[#F0FFDF] px-2.5 py-1.5 text-xs font-bold text-emerald-950 hover:bg-[#A8DF8E]/50"
                        >
                          <HiVideoCamera className="h-3.5 w-3.5" />
                          {course.lectureCount ?? 0} Lectures
                        </Link>
                        <button
                          type="button"
                          onClick={() => setQuickLectureCourse(course)}
                          title="Quick add lecture"
                          className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-emerald-800 hover:bg-[#F0FFDF]"
                        >
                          <HiPlus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="space-x-1.5 px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        href={`/courses/${course.id}`}
                        className="btn-secondary inline-flex py-1.5! px-2.5! text-xs"
                      >
                        <HiEye className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCourse(course);
                          setFormOpen(true);
                        }}
                        className="btn-secondary py-1.5! px-2.5! text-xs"
                      >
                        <HiPencilSquare className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingCourse(course)}
                        className="btn-danger py-1.5! px-2.5! text-xs"
                      >
                        <HiTrash className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <article key={course.id} className="card-surface flex flex-col p-4">
              <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-100">
                <img
                  src={course.thumbnailUrl || DEFAULT_COURSE_THUMBNAIL}
                  alt={course.title}
                  className="h-full w-full object-cover"
                />
                <span className="badge-pink absolute right-2.5 top-2.5">
                  {formatPrice(course.price)}
                </span>
              </div>
              <h3 className="mt-3 line-clamp-1 font-extrabold text-slate-900">
                {course.title}
              </h3>
              <p className="mt-1 line-clamp-2 flex-1 text-xs text-slate-600">
                {course.description || "No description provided."}
              </p>
              <Link
                href={`${basePath}/lectures?courseId=${course.id}`}
                className="mt-3 flex items-center justify-between rounded-xl border border-[#A8DF8E] bg-[#F0FFDF] px-3 py-2 text-xs font-bold text-emerald-950"
              >
                <span className="inline-flex items-center gap-1.5">
                  <HiVideoCamera className="h-4 w-4" />
                  Lectures
                </span>
                <span>{course.lectureCount ?? 0}</span>
              </Link>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setQuickLectureCourse(course)}
                  className="btn-secondary py-1.5! px-2! text-xs"
                >
                  <HiPlus className="h-3.5 w-3.5" /> Add
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCourse(course);
                    setFormOpen(true);
                  }}
                  className="btn-secondary py-1.5! px-2! text-xs"
                >
                  <HiPencilSquare className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingCourse(course)}
                  className="btn-danger py-1.5! px-2! text-xs"
                >
                  <HiTrash className="h-3.5 w-3.5" /> Del
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {formOpen && (
        <CourseFormModal
          key={editingCourse?.id || "new-course"}
          isOpen={formOpen}
          editingCourse={editingCourse}
          onClose={() => setFormOpen(false)}
          onSaved={refresh}
        />
      )}

      {quickLectureCourse && (
        <LectureFormModal
          key={`quick-${quickLectureCourse.id}`}
          isOpen={Boolean(quickLectureCourse)}
          courses={courses}
          defaultCourseId={quickLectureCourse.id}
          onClose={() => setQuickLectureCourse(null)}
          onSaved={refresh}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingCourse)}
        title="Delete Course?"
        message={`Delete "${deletingCourse?.title}" and all associated lectures and enrollments? This cannot be undone.`}
        confirmLabel="Delete Course"
        busy={busy}
        onClose={() => setDeletingCourse(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
