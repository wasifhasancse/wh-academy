import { GetAdminUsersAction, GetMeAction } from "@/lib/Action/CrudAction";
import AdminUsersClient from "@/components/Dashboard/AdminUsersClient";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const [usersRes, meRes] = await Promise.all([
    GetAdminUsersAction({ page: 1, limit: 15 }),
    GetMeAction(),
  ]);

  return (
    <AdminUsersClient
      initialUsers={usersRes.users || []}
      initialPagination={
        usersRes.pagination || { total: 0, page: 1, totalPages: 1 }
      }
      currentAdminId={meRes.user?.id || ""}
    />
  );
}
