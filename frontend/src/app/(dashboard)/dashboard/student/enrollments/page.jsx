import { GetMyEnrollmentsAction } from "@/lib/Action/CrudAction";
import StudentEnrollmentsClient from "@/components/Dashboard/StudentEnrollmentsClient";

export const dynamic = "force-dynamic";

export default async function StudentEnrollmentsPage() {
  const res = await GetMyEnrollmentsAction();

  return (
    <StudentEnrollmentsClient initialEnrollments={res.enrollments || []} />
  );
}
