import { Suspense } from "react";
import { redirect } from "next/navigation";
import { GetMeAction } from "@/lib/Action/CrudAction";
import { ROLE_DASHBOARD_PATH, safeRedirectPath } from "@/lib/constants";
import SignInForm from "@/components/Auth/SignInForm";
import LoadingSpinner from "@/components/Common/LoadingSpinner";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Sign In",
};

export default async function SignInPage({ searchParams }) {
  const params = await searchParams;
  const meRes = await GetMeAction();

  if (meRes.user && !meRes.blocked) {
    const roleDefault =
      ROLE_DASHBOARD_PATH[meRes.user.role] || "/dashboard/student";
    const target = safeRedirectPath(params?.redirect, roleDefault);
    redirect(target === "/signin" || target.startsWith("/signin?") ? roleDefault : target);
  }

  return (
    <section className="container-custom py-10 sm:py-14">
      <Suspense fallback={<LoadingSpinner label="Loading sign in..." />}>
        <SignInForm />
      </Suspense>
    </section>
  );
}
