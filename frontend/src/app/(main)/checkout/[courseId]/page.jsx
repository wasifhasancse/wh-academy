import Link from "next/link";
import { redirect } from "next/navigation";
import { HiArrowLeft } from "react-icons/hi2";
import {
  CheckEnrollmentAction,
  GetCourseByIdAction,
  GetMeAction,
} from "@/lib/Action/CrudAction";
import ErrorState from "@/components/Common/ErrorState";
import CheckoutCard from "@/components/Course/CheckoutCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout & Enrollment",
};

export default async function CheckoutPage({ params }) {
  const { courseId } = await params;
  const meRes = await GetMeAction();
  if (!meRes.user) {
    redirect(`/signin?redirect=${encodeURIComponent(`/checkout/${courseId}`)}`);
  }

  const [courseRes, enrollRes] = await Promise.all([
    GetCourseByIdAction(courseId),
    CheckEnrollmentAction(courseId),
  ]);

  if (!courseRes.success || !courseRes.course) {
    return (
      <div className="container-custom py-14">
        <ErrorState
          title="Course not found"
          message={courseRes.message || "Unable to load checkout details."}
        />
        <div className="mt-6 text-center">
          <Link href="/courses" className="btn-primary text-sm">
            <HiArrowLeft className="h-4 w-4" /> Browse Courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-custom space-y-6 py-10">
      <Link
        href={`/courses/${courseId}`}
        className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-emerald-900"
      >
        <HiArrowLeft className="h-4 w-4 text-emerald-700" /> Back to Course
      </Link>
      <CheckoutCard
        course={courseRes.course}
        initialEnrolled={enrollRes.enrolled}
        userRole={meRes.user.role}
      />
    </div>
  );
}
