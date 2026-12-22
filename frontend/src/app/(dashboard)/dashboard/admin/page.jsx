import Link from "next/link";
import {
  HiArrowRight,
  HiBookOpen,
  HiClipboardDocumentList,
  HiCurrencyDollar,
  HiUsers,
  HiVideoCamera,
} from "react-icons/hi2";
import { GetAdminStatsAction } from "@/lib/Action/CrudAction";
import { formatDate, formatPrice } from "@/lib/constants";
import StatCard from "@/components/Common/StatCard";
import StatsBarChart from "@/components/Common/StatsBarChart";
import ErrorState from "@/components/Common/ErrorState";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const res = await GetAdminStatsAction();
  if (!res.success) {
    return (
      <ErrorState
        title="Could not load admin overview"
        message={res.message || "Please verify the backend server is running."}
      />
    );
  }

  const {
    stats,
    coursesByCategory = [],
    recentCourses = [],
    recentEnrollments = [],
  } = res;

  const roleChartItems = [
    { label: "Students", value: stats.roleCounts?.student || 0 },
    { label: "Instructors", value: stats.roleCounts?.instructor || 0 },
    { label: "Admins", value: stats.roleCounts?.admin || 0 },
    { label: "Blocked", value: stats.blockedUsers || 0 },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#A8DF8E]/50 bg-linear-to-r from-[#F0FFDF] via-white to-[#FFD8DF]/40 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-emerald-800">
              Admin Console
            </p>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Platform Overview
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Real-time metrics across users, courses, lectures, and enrollments.
            </p>
          </div>
          <Link href="/dashboard/admin/courses" className="btn-primary text-xs">
            Manage Courses <HiArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Users"
          value={stats.totalUsers}
          description={`${stats.blockedUsers} blocked`}
          icon={HiUsers}
        />
        <StatCard
          label="Total Courses"
          value={stats.totalCourses}
          description={`${stats.freeCourses} free · ${stats.paidCourses} paid`}
          icon={HiBookOpen}
        />
        <StatCard
          label="Total Lectures"
          value={stats.totalLectures}
          description="Video lessons"
          icon={HiVideoCamera}
          tone="pink"
        />
        <StatCard
          label="Enrollments"
          value={stats.totalEnrollments}
          description="All-time seats"
          icon={HiClipboardDocumentList}
        />
        <StatCard
          label="Order Value"
          value={`$${Number(stats.totalRevenue || 0).toFixed(0)}`}
          description="Stripe-ready total"
          icon={HiCurrencyDollar}
          tone="pink"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <StatsBarChart
          title="Courses by Category"
          subtitle="Distribution across published topics"
          items={coursesByCategory}
        />
        <StatsBarChart
          title="Users by Role"
          subtitle="Live account breakdown from MongoDB"
          items={roleChartItems}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="card-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-extrabold text-slate-900">
              Recent Courses
            </h2>
            <Link
              href="/dashboard/admin/courses"
              className="text-xs font-bold text-emerald-800 hover:underline"
            >
              View all
            </Link>
          </div>
          {recentCourses.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-500">
              No courses yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentCourses.map((course) => (
                <div
                  key={course.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">
                      {course.title}
                    </p>
                    <p className="text-slate-500">
                      {course.lectureCount} lectures · {course.enrollmentCount}{" "}
                      enrolled
                    </p>
                  </div>
                  <span className="badge-pink shrink-0">
                    {formatPrice(course.price)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-extrabold text-slate-900">
              Recent Enrollments
            </h2>
            <Link
              href="/dashboard/admin/enrollments"
              className="text-xs font-bold text-emerald-800 hover:underline"
            >
              View all
            </Link>
          </div>
          {recentEnrollments.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-500">
              No enrollments yet.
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
