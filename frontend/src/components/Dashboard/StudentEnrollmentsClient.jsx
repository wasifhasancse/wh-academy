"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "@heroui/react";
import {
  HiCheckCircle,
  HiClipboardDocumentList,
  HiPlayCircle,
  HiTrash,
} from "react-icons/hi2";
import {
  DeleteEnrollmentAction,
  GetMyEnrollmentsAction,
  UpdateEnrollmentAction,
} from "@/lib/Action/CrudAction";
import {
  DEFAULT_COURSE_THUMBNAIL,
  formatDate,
  formatPrice,
} from "@/lib/constants";
import EmptyState from "@/components/Common/EmptyState";
import ConfirmDialog from "@/components/Common/ConfirmDialog";

export default function StudentEnrollmentsClient({ initialEnrollments = [] }) {
  const [enrollments, setEnrollments] = useState(initialEnrollments);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    const res = await GetMyEnrollmentsAction();
    if (res.success) setEnrollments(res.enrollments);
  };

  const toggleCompleted = async (enrollment) => {
    const nextStatus =
      enrollment.status === "completed" ? "active" : "completed";
    const res = await UpdateEnrollmentAction(enrollment.id, {
      status: nextStatus,
    });
    if (!res.success) {
      toast.danger(res.message || "Could not update enrollment.");
      return;
    }
    toast.success(`Marked as ${nextStatus}.`);
    await refresh();
  };

  const handleUnenroll = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      const res = await DeleteEnrollmentAction(deleting.id);
      if (!res.success) {
        toast.danger(res.message || "Could not remove enrollment.");
        return;
      }
      toast.success("Enrollment removed.");
      setDeleting(null);
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 border-b border-[#A8DF8E]/40 pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900">
            <HiClipboardDocumentList className="h-7 w-7 text-emerald-700" />
            My Enrolled Courses
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Continue watching your enrolled courses or manage your status.
          </p>
        </div>
        <Link href="/courses" className="btn-primary self-start text-xs sm:self-auto">
          Browse More Courses
        </Link>
      </div>

      {enrollments.length === 0 ? (
        <EmptyState
          icon={HiClipboardDocumentList}
          title="No enrollments yet"
          description="Explore the catalog and enroll in your first course to start learning."
          actionLabel="Explore Courses"
          actionHref="/courses"
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((item) => {
            const course = item.course;
            return (
              <article key={item.id} className="card-surface flex flex-col p-4">
                <div className="relative aspect-video overflow-hidden rounded-xl bg-[#F0FFDF]">
                  <img
                    src={course?.thumbnailUrl || DEFAULT_COURSE_THUMBNAIL}
                    alt={course?.title || "Enrolled course"}
                    className="h-full w-full object-cover"
                  />
                  <span
                    className={`absolute right-2.5 top-2.5 ${
                      item.status === "completed" ? "badge-green" : "badge-slate"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <h3 className="mt-3 line-clamp-2 text-base font-extrabold text-slate-900">
                  {course?.title || "Course removed"}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Enrolled {formatDate(item.enrolledAt)} ·{" "}
                  {formatPrice(item.pricePaid)}
                </p>
                {item.notes && (
                  <p className="mt-2 line-clamp-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    Note: {item.notes}
                  </p>
                )}

                <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  {course && (
                    <Link
                      href={`/courses/${course.id}`}
                      className="btn-primary flex-1 py-2! text-xs"
                    >
                      <HiPlayCircle className="h-4 w-4" /> Watch
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleCompleted(item)}
                    className="btn-secondary py-2! px-3! text-xs"
                    title="Toggle completion status"
                  >
                    <HiCheckCircle className="h-4 w-4 text-emerald-700" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(item)}
                    className="btn-danger py-2! px-3! text-xs"
                    title="Cancel enrollment"
                  >
                    <HiTrash className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        title="Cancel Enrollment?"
        message={`Remove "${deleting?.course?.title || "this course"}" from your enrolled list?`}
        confirmLabel="Remove"
        busy={busy}
        onClose={() => setDeleting(null)}
        onConfirm={handleUnenroll}
      />
    </div>
  );
}
