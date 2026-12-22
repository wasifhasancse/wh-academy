import { GetAllEnrollmentsAction } from "@/lib/Action/CrudAction";
import EnrollmentsTableClient from "@/components/Dashboard/EnrollmentsTableClient";

export const dynamic = "force-dynamic";

export default async function AdminEnrollmentsPage() {
  const res = await GetAllEnrollmentsAction("", 1);

  return (
    <EnrollmentsTableClient
      initialEnrollments={res.enrollments || []}
      heading="Platform Enrollments"
      subheading="View or manage every student enrollment across all courses."
      allowDelete
    />
  );
}
