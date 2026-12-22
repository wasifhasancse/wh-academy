import { Suspense } from "react";
import SignUpForm from "@/components/Auth/SignUpForm";
import LoadingSpinner from "@/components/Common/LoadingSpinner";

export const metadata = {
  title: "Create Account",
};

export default function SignUpPage() {
  return (
    <section className="container-custom py-10 sm:py-14">
      <Suspense fallback={<LoadingSpinner label="Loading registration..." />}>
        <SignUpForm />
      </Suspense>
    </section>
  );
}
