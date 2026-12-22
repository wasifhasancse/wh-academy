import { GetMyCoursesAction } from "@/lib/Action/CrudAction";
import CoursesManagerClient from "@/components/Dashboard/CoursesManagerClient";

export const dynamic = "force-dynamic";

export default async function InstructorCoursesPage() {
  const res = await GetMyCoursesAction("mine");

  return (
    <CoursesManagerClient
      initialCourses={res.courses || []}
      basePath="/dashboard/instructor"
      heading="My Courses"
      subheading="Create, update, or remove courses you own."
    />
  );
}
