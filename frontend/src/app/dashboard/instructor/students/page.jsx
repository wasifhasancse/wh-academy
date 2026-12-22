import { GetInstructorEnrollmentsAction } from "@/lib/Action/CrudAction";
import EnrollmentsTableClient from "@/components/Dashboard/EnrollmentsTableClient";

export const dynamic = "force-dynamic";

export default async function InstructorStudentsPage() {
  const res = await GetInstructorEnrollmentsAction();

  return (
    <EnrollmentsTableClient
      initialEnrollments={res.enrollments || []}
      heading="Enrolled Students"
      subheading="Students who have enrolled in your courses."
    />
  );
}
