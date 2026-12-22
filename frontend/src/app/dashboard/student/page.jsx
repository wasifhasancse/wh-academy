import Link from "next/link";
import {
  HiArrowRight,
  HiBookOpen,
  HiCheckCircle,
  HiCurrencyDollar,
  HiPlayCircle,
  HiVideoCamera,
} from "react-icons/hi2";
import { GetStudentStatsAction } from "@/lib/Action/CrudAction";
import { DEFAULT_COURSE_THUMBNAIL, formatDate } from "@/lib/constants";
import StatCard from "@/components/Common/StatCard";
import StatsBarChart from "@/components/Common/StatsBarChart";
import EmptyState from "@/components/Common/EmptyState";
import ErrorState from "@/components/Common/ErrorState";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const res = await GetStudentStatsAction();
  if (!res.success) {
    return (
      <ErrorState
        title="Could not load student overview"
        message={res.message || "Please try again."}
      />
    );
  }

  const {
    stats,
    enrollmentsByCategory = [],
    recentEnrollments = [],
  } = res;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#A8DF8E]/50 bg-linear-to-r from-[#F0FFDF] via-white to-[#FFD8DF]/40 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-emerald-800">
              Student Panel
            </p>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Your Learning Overview
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Resume your enrolled courses or discover something new today.
            </p>
          </div>
          <Link href="/courses" className="btn-primary text-xs">
            Browse Courses <HiArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Enrolled Courses"
          value={stats.enrolledCourses}
          description="Active & completed"
          icon={HiBookOpen}
        />
        <StatCard
          label="Completed"
          value={stats.completedCourses}
          description="Marked finished"
          icon={HiCheckCircle}
        />
        <StatCard
          label="Lessons Available"
          value={stats.totalLessons}
          description="In your courses"
          icon={HiVideoCamera}
          tone="pink"
        />
        <StatCard
          label="Course Value"
          value={`$${Number(stats.totalSpent || 0).toFixed(0)}`}
          description="Across enrollments"
          icon={HiCurrencyDollar}
          tone="pink"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <StatsBarChart
          title="My Topics"
          subtitle="Enrolled courses grouped by category"
          items={enrollmentsByCategory}
          emptyText="Enroll in a course to see your learning breakdown."
        />

        <div className="card-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-extrabold text-slate-900">
              Continue Learning
            </h2>
            <Link
              href="/dashboard/student/enrollments"
              className="text-xs font-bold text-emerald-800 hover:underline"
            >
              Manage all
            </Link>
          </div>

          {recentEnrollments.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={HiBookOpen}
                title="No courses enrolled yet"
                description="Pick a course from the catalog to start watching lessons."
                actionLabel="Explore Courses"
                actionHref="/courses"
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentEnrollments.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 px-5 py-3"
                >
                  <img
                    src={item.thumbnailUrl || DEFAULT_COURSE_THUMBNAIL}
                    alt={item.courseTitle}
                    className="h-11 w-16 shrink-0 rounded-lg object-cover bg-[#F0FFDF]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {item.courseTitle}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {item.lectureCount} lessons ·{" "}
                      {formatDate(item.enrolledAt)}
                    </p>
                  </div>
                  <Link
                    href={`/courses/${item.courseId}`}
                    className="btn-primary shrink-0 py-1.5! px-3! text-xs"
                  >
                    <HiPlayCircle className="h-4 w-4" /> Watch
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
