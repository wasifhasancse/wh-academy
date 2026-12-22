import { Suspense } from "react";
import { HiBookOpen } from "react-icons/hi2";
import { GetCoursesAction } from "@/lib/Action/CrudAction";
import CourseCard from "@/components/Course/CourseCard";
import CourseFilters from "@/components/Course/CourseFilters";
import CoursesPaginationClient from "@/components/Course/CoursesPaginationClient";
import EmptyState from "@/components/Common/EmptyState";
import ErrorState from "@/components/Common/ErrorState";
import LoadingSpinner from "@/components/Common/LoadingSpinner";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "All Courses",
  description:
    "Browse, search, filter, and sort courses available on WH Academy.",
};

export default async function CoursesPage({ searchParams }) {
  const params = await searchParams;
  const search = typeof params?.search === "string" ? params.search : "";
  const category =
    typeof params?.category === "string" ? params.category : "all";
  const price = typeof params?.price === "string" ? params.price : "all";
  const sort = typeof params?.sort === "string" ? params.sort : "newest";
  const page = Number(params?.page || 1) || 1;

  const result = await GetCoursesAction({
    search,
    category,
    price,
    sort,
    page,
    limit: 9,
  });

  return (
    <div className="container-custom space-y-8 py-10 sm:py-12">
      <header className="relative overflow-hidden rounded-3xl border border-[#A8DF8E]/50 bg-linear-to-r from-[#F0FFDF] via-white to-[#FFD8DF]/45 p-6 sm:p-8">
        <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-emerald-800">
          Course Catalog
        </span>
        <h1 className="mt-2 flex items-center gap-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-800 shadow-xs">
            <HiBookOpen className="h-6 w-6" />
          </span>
          Explore all courses
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Server-side search, filtering, sorting, and pagination powered by
          Express &amp; MongoDB.
        </p>
      </header>

      <Suspense fallback={<LoadingSpinner label="Loading filters..." />}>
        <CourseFilters total={result.pagination?.total || 0} />
      </Suspense>

      {!result.success ? (
        <ErrorState
          title="Could not load courses"
          message={result.message || "Make sure the backend server is running."}
        />
      ) : result.courses.length === 0 ? (
        <EmptyState
          icon={HiBookOpen}
          title="No courses match your filters"
          description="Try clearing your search or choosing a different category or price range."
          actionLabel="View All Courses"
          actionHref="/courses"
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
          <Suspense>
            <CoursesPaginationClient
              page={result.pagination.page}
              totalPages={result.pagination.totalPages}
            />
          </Suspense>
        </>
      )}
    </div>
  );
}
