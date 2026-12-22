import { GetMyCoursesAction } from "@/lib/Action/CrudAction";
import CoursesManagerClient from "@/components/Dashboard/CoursesManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  const res = await GetMyCoursesAction("all");

  return (
    <CoursesManagerClient
      initialCourses={res.courses || []}
      basePath="/dashboard/admin"
      heading="All Courses Management"
      subheading="Create, edit, or delete any course across WH Academy."
    />
  );
}
