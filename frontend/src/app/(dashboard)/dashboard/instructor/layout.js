import { redirect } from "next/navigation";
import { GetMeAction } from "@/lib/Action/CrudAction";
import { ROLE_DASHBOARD_PATH } from "@/lib/constants";
import DashboardShell from "@/components/Dashboard/DashboardShell";

export const dynamic = "force-dynamic";

export default async function InstructorLayout({ children }) {
  const res = await GetMeAction();
  if (!res.user) {
    redirect("/signin?redirect=/dashboard/instructor");
  }
  if (res.user.role !== "instructor" && res.user.role !== "admin") {
    redirect(ROLE_DASHBOARD_PATH[res.user.role] || "/dashboard/student");
  }

  return (
    <DashboardShell user={res.user} role="instructor">
      {children}
    </DashboardShell>
  );
}
