import Link from "next/link";
import { HiAcademicCap, HiArrowLeft, HiVideoCamera } from "react-icons/hi2";
import {
  CheckEnrollmentAction,
  GetCourseByIdAction,
  GetCourseLecturesAction,
  GetMeAction,
} from "@/lib/Action/CrudAction";
import { DEFAULT_COURSE_THUMBNAIL, formatPrice } from "@/lib/constants";
import ErrorState from "@/components/Common/ErrorState";
import EnrollButton from "@/components/Course/EnrollButton";
import CoursePlayerWorkspace from "@/components/Player/CoursePlayerWorkspace";

export const dynamic = "force-dynamic";

export default async function CourseDetailsPage({ params }) {
  const { id } = await params;

  const [courseRes, lecturesRes, meRes, enrollRes] = await Promise.all([
    GetCourseByIdAction(id),
    GetCourseLecturesAction(id),
    GetMeAction(),
    CheckEnrollmentAction(id),
  ]);

  if (!courseRes.success || !courseRes.course) {
    return (
      <div className="container-custom py-14">
        <ErrorState
          title="Course unavailable"
          message={courseRes.message || "This course could not be found."}
        />
        <div className="mt-6 text-center">
          <Link href="/courses" className="btn-primary text-sm">
            <HiArrowLeft className="h-4 w-4" /> Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  const course = courseRes.course;
  const lectures = lecturesRes.lectures || [];

  return (
    <div className="container-custom space-y-7 py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 transition hover:text-emerald-900"
        >
          <HiArrowLeft className="h-4 w-4 text-emerald-700" /> All Courses
        </Link>
        <p className="text-xs font-medium text-slate-500">
          Catalog / <span className="font-bold text-slate-700">{course.title}</span>
        </p>
      </div>

      <section className="card-surface grid overflow-hidden border-slate-100 p-3 sm:grid-cols-[minmax(240px,0.78fr)_1.22fr] sm:gap-6 sm:p-5">
        <div className="relative min-h-52 overflow-hidden rounded-2xl bg-[#F0FFDF]">
          <img
            src={course.thumbnailUrl || DEFAULT_COURSE_THUMBNAIL}
            alt={course.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <span className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-slate-800 shadow-xs">
            <HiVideoCamera className="h-4 w-4 text-emerald-800" />
            {lectures.length} {lectures.length === 1 ? "lecture" : "lectures"}
          </span>
        </div>

        <div className="flex flex-col justify-center px-2 py-4 sm:px-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge-green">
              <HiAcademicCap className="h-3.5 w-3.5" /> {course.category}
            </span>
            <span className="badge-pink">{formatPrice(course.price)}</span>
            <span className="badge-slate">{course.level}</span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
            {course.title}
          </h1>
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
            {course.description ||
              "Explore the structured video lessons included in this course."}
          </p>
          <p className="mt-3 text-xs font-semibold text-slate-500">
            Instructor: {course.instructorName} · {course.enrollmentCount ?? 0}{" "}
            enrolled
          </p>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <EnrollButton
              courseId={course.id}
              price={course.price}
              isEnrolled={enrollRes.enrolled}
              userRole={meRes.user?.role || null}
            />
          </div>
        </div>
      </section>

      <CoursePlayerWorkspace course={course} lectures={lectures} />
    </div>
  );
}
