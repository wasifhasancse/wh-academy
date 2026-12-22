import {
  GetManagedLecturesAction,
  GetMyCoursesAction,
} from "@/lib/Action/CrudAction";
import LecturesManagerClient from "@/components/Dashboard/LecturesManagerClient";

export const dynamic = "force-dynamic";

export default async function InstructorLecturesPage({ searchParams }) {
  const params = await searchParams;
  const courseId =
    typeof params?.courseId === "string" ? params.courseId : "all";

  const [coursesRes, lecturesRes] = await Promise.all([
    GetMyCoursesAction("mine"),
    GetManagedLecturesAction("all", ""),
  ]);

  return (
    <LecturesManagerClient
      initialCourses={coursesRes.courses || []}
      initialLectures={lecturesRes.lectures || []}
      initialCourseFilter={courseId}
      heading="My Course Lectures"
      subheading="Manage video lessons for courses you own."
    />
  );
}
