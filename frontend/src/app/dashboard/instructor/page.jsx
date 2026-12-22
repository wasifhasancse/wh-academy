import Link from "next/link";
import {
  HiArrowRight,
  HiBookOpen,
  HiCurrencyDollar,
  HiUsers,
  HiVideoCamera,
} from "react-icons/hi2";
import { GetInstructorStatsAction } from "@/lib/Action/CrudAction";
import { formatDate, formatPrice } from "@/lib/constants";
import StatCard from "@/components/Common/StatCard";
import StatsBarChart from "@/components/Common/StatsBarChart";
import ErrorState from "@/components/Common/ErrorState";

export const dynamic = "force-dynamic";

export default async function InstructorDashboardPage() {
  const res = await GetInstructorStatsAction();
  if (!res.success) {
    return (
      <ErrorState
        title="Could not load instructor overview"
        message={res.message || "Please try again."}
      />
    );
  }

  const {
    stats,
    enrollmentsByCourse = [],
    recentEnrollments = [],
  } = res;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#A8DF8E]/50 bg-linear-to-r from-[#F0FFDF] via-white to-[#FFD8DF]/40 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-emerald-800">
              Instructor Workspace
            </p>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Your Teaching Summary
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Manage your own courses, video lectures, and enrolled students.
            </p>
          </div>
          <Link
            href="/dashboard/instructor/courses"
            className="btn-primary text-xs"
          >
            Manage My Courses <HiArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="My Courses"
          value={stats.myCourses}
          description="Published by you"
          icon={HiBookOpen}
        />
        <StatCard
          label="My Lectures"
          value={stats.myLectures}
          description="Across your courses"
          icon={HiVideoCamera}
          tone="pink"
        />
        <StatCard
          label="Enrolled Students"
          value={stats.uniqueStudents}
          description={`${stats.totalEnrollments} total enrollments`}
          icon={HiUsers}
        />
        <StatCard
          label="Course Value"
          value={`$${Number(stats.totalRevenue || 0).toFixed(0)}`}
          description="Stripe-ready total"
          icon={HiCurrencyDollar}
          tone="pink"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <StatsBarChart
          title="Enrollments per Course"
          subtitle="Live student counts in your courses"
          items={enrollmentsByCourse}
          emptyText="Create a course to start tracking student enrollments."
        />

        <div className="card-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-extrabold text-slate-900">
              Recent Enrolled Students
            </h2>
            <Link
              href="/dashboard/instructor/students"
              className="text-xs font-bold text-emerald-800 hover:underline"
            >
              View all
            </Link>
          </div>
          {recentEnrollments.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-500">
              No students enrolled yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentEnrollments.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">
                      {item.studentName}
                    </p>
                    <p className="truncate text-slate-500">
                      {item.courseTitle} · {formatDate(item.enrolledAt)}
                    </p>
                  </div>
                  <span className="badge-green shrink-0">
                    {formatPrice(item.pricePaid)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
