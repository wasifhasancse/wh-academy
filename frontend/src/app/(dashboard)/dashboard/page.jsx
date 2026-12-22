import { redirect } from "next/navigation";
import { GetMeAction } from "@/lib/Action/CrudAction";
import { ROLE_DASHBOARD_PATH } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function DashboardRootPage() {
  const res = await GetMeAction();
  if (!res.user) {
    redirect("/signin?redirect=/dashboard");
  }
  const target = ROLE_DASHBOARD_PATH[res.user.role] || "/dashboard/student";
  redirect(target);
}
