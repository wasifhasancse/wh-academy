import {
  GetManagedLecturesAction,
  GetMyCoursesAction,
} from "@/lib/Action/CrudAction";
import LecturesManagerClient from "@/components/Dashboard/LecturesManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminLecturesPage({ searchParams }) {
  const params = await searchParams;
  const courseId =
    typeof params?.courseId === "string" ? params.courseId : "all";

  const [coursesRes, lecturesRes] = await Promise.all([
    GetMyCoursesAction("all"),
    GetManagedLecturesAction("all", ""),
  ]);

  return (
    <LecturesManagerClient
      initialCourses={coursesRes.courses || []}
      initialLectures={lecturesRes.lectures || []}
      initialCourseFilter={courseId}
      heading="All Lectures Management"
      subheading="Manage video lectures for every course on the platform."
    />
  );
}
