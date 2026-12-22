"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@heroui/react";
import {
  HiCheckCircle,
  HiCreditCard,
  HiLockClosed,
  HiShieldCheck,
} from "react-icons/hi2";
import { EnrollCourseAction } from "@/lib/Action/CrudAction";
import { DEFAULT_COURSE_THUMBNAIL, formatPrice } from "@/lib/constants";

export default function CheckoutCard({
  course,
  initialEnrolled = false,
  userRole = "student",
}) {
  const router = useRouter();
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [enrolled, setEnrolled] = useState(initialEnrolled);

  const isFree = Number(course.price || 0) <= 0;

  const handleFreeEnroll = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const res = await EnrollCourseAction(course.id, notes);
      if (!res.success) {
        toast.danger(res.message || "Enrollment failed.");
        return;
      }
      setEnrolled(true);
      toast.success("Enrolled in course successfully!");
      router.push("/dashboard/student/enrollments");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  if (enrolled) {
    return (
      <div className="card-surface mx-auto max-w-xl p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0FFDF] text-emerald-700">
          <HiCheckCircle className="h-8 w-8" />
        </span>
        <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
          Already enrolled
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          You already have access to <strong>{course.title}</strong>.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={`/courses/${course.id}`} className="btn-primary text-sm">
            Watch Lectures
          </Link>
          <Link
            href="/dashboard/student/enrollments"
            className="btn-secondary text-sm"
          >
            My Enrollments
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <form
        action={isFree ? undefined : "/api/payment"}
        method={isFree ? undefined : "POST"}
        onSubmit={
          isFree ? handleFreeEnroll : () => setSubmitting(true)
        }
        className="card-surface space-y-5 p-6 sm:p-8"
      >
        <input type="hidden" name="courseId" value={course.id} />

        <div>
          <span className="badge-green">Enrollment Checkout</span>
          <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
            Complete Your Enrollment
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isFree
              ? "This course is free. Confirm your enrollment below."
              : "You will be redirected to Stripe to complete payment securely."}
          </p>
        </div>

        {!isFree && (
          <div className="flex items-start gap-3 rounded-2xl border border-[#A8DF8E]/60 bg-[#F0FFDF]/60 p-4 text-xs leading-5 text-emerald-950">
            <HiCreditCard className="mt-0.5 h-5 w-5 shrink-0 text-emerald-800" />
            <div>
              <p className="font-extrabold">Stripe Checkout</p>
              <p className="mt-0.5 text-emerald-900/80">
                Pay safely with your card on Stripe&apos;s hosted checkout page.
                The final amount is verified server-side from MongoDB.
              </p>
            </div>
          </div>
        )}

        <div>
          <label htmlFor="enroll-notes" className="form-label">
            Learning Goal or Note (Optional)
          </label>
          <textarea
            id="enroll-notes"
            name="notes"
            rows={3}
            maxLength={500}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What do you hope to build or learn from this course?"
            className="form-input resize-y"
          />
        </div>

        {userRole === "instructor" ? (
          <p className="rounded-xl bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
            Instructors cannot enroll in courses. Please sign in with a student
            account.
          </p>
        ) : (
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full py-3! text-sm"
          >
            {isFree ? (
              submitting ? (
                "Confirming Enrollment..."
              ) : (
                "Enroll for Free"
              )
            ) : (
              <>
                <HiLockClosed className="h-4 w-4" />
                {submitting
                  ? "Redirecting to Stripe..."
                  : `Pay with Stripe · ${formatPrice(course.price)}`}
              </>
            )}
          </button>
        )}

        <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <HiShieldCheck className="h-4 w-4 text-emerald-700" />
          Price is verified server-side from MongoDB.
        </p>
      </form>

      <aside className="card-surface h-fit space-y-4 p-6">
        <div className="aspect-video overflow-hidden rounded-xl bg-[#F0FFDF]">
          <img
            src={course.thumbnailUrl || DEFAULT_COURSE_THUMBNAIL}
            alt={course.title}
            className="h-full w-full object-cover"
          />
        </div>
        <div>
          <span className="badge-pink">{course.category || "General"}</span>
          <h2 className="mt-2 text-lg font-extrabold text-slate-900">
            {course.title}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Instructor: {course.instructorName}
          </p>
        </div>
        <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Lessons included</span>
            <span className="font-bold text-slate-900">
              {course.lectureCount ?? 0}
            </span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Course price</span>
            <span className="font-extrabold text-emerald-800">
              {formatPrice(course.price)}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-extrabold text-slate-900">
            <span>Total due now</span>
            <span>{formatPrice(course.price)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
