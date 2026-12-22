import Link from "next/link";
import { HiArrowRight, HiBookOpen } from "react-icons/hi2";
import CourseCard from "@/components/Course/CourseCard";
import EmptyState from "@/components/Common/EmptyState";

export default function FeaturedCourses({ courses = [] }) {
  return (
    <section className="container-custom py-16 sm:py-20">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-emerald-800">
            Learn something new
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Explore our courses
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-slate-600">
            Browse the latest published courses and start watching lessons right
            away.
          </p>
        </div>
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 hover:text-emerald-950"
        >
          Browse all courses
          <HiArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {courses.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.slice(0, 6).map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={HiBookOpen}
          title="Courses are on the way"
          description="No courses have been published yet. Instructors and admins can add courses from their dashboard."
          actionLabel="Open Dashboard"
          actionHref="/dashboard"
        />
      )}
    </section>
  );
}
