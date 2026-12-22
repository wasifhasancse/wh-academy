import { Suspense } from "react";
import SignInForm from "@/components/Auth/SignInForm";
import LoadingSpinner from "@/components/Common/LoadingSpinner";

export const metadata = {
  title: "Sign In",
};

export default function SignInPage() {
  return (
    <section className="container-custom py-10 sm:py-14">
      <Suspense fallback={<LoadingSpinner label="Loading sign in..." />}>
        <SignInForm />
      </Suspense>
    </section>
  );
}
