import { redirect } from "next/navigation";
import { GetMeAction } from "@/lib/Action/CrudAction";
import ProfileCard from "@/components/Auth/ProfileCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Profile",
};

export default async function ProfilePage() {
  const meRes = await GetMeAction();
  if (!meRes.user) {
    redirect("/signin?redirect=/profile");
  }

  return (
    <section className="container-custom py-10 sm:py-14">
      <ProfileCard user={meRes.user} />
    </section>
  );
}
