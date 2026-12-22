import { redirect } from "next/navigation";
import { GetMeAction } from "@/lib/Action/CrudAction";
import DashboardShell from "@/components/Dashboard/DashboardShell";

export const dynamic = "force-dynamic";

export default async function StudentLayout({ children }) {
  const res = await GetMeAction();
  if (!res.user) {
    redirect("/signin?redirect=/dashboard/student");
  }

  return (
    <DashboardShell user={res.user} role="student">
      {children}
    </DashboardShell>
  );
}
