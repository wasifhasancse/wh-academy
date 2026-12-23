"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "@heroui/react";
import { FcGoogle } from "react-icons/fc";
import { HiAcademicCap, HiUserPlus } from "react-icons/hi2";
import { authClient } from "@/lib/auth-client";
import { safeRedirectPath } from "@/lib/constants";
import LoadingSpinner from "@/components/Common/LoadingSpinner";

export default function SignUpForm() {
  const searchParams = useSearchParams();
  const explicitRedirect = searchParams.get("redirect");
  const redirectTo = safeRedirectPath(
    explicitRedirect,
    "/dashboard/student",
  );

  const [form, setForm] = useState({
    name: "",
    image: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.name.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const { data, error: authError } = await authClient.signUp.email({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        image: form.image.trim() || undefined,
      });
      if (authError) {
        setError(authError.message || "Could not create account.");
        toast.danger(authError.message || "Registration failed.");
        return;
      }

      toast.success("Account created! Redirecting...");
      const target =
        data?.user && redirectTo === "/dashboard"
          ? "/dashboard/student"
          : redirectTo;
      // Full navigation ensures the fresh HttpOnly session cookie is sent on SSR
      window.location.assign(target);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      const { error: authError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: redirectTo,
      });
      if (authError) {
        setError(authError.message || "Google sign in failed.");
        setGoogleLoading(false);
      }
    } catch {
      setError("Could not start Google sign in.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-3xl border border-[#A8DF8E]/50 bg-white shadow-xl lg:grid-cols-[0.9fr_1.1fr]">
      <div className="flex flex-col justify-between bg-linear-to-br from-[#F0FFDF] via-[#f8fff2] to-[#FFD8DF]/45 p-8 lg:p-10">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#A8DF8E] bg-white/80 px-3.5 py-1 text-xs font-bold text-emerald-900">
            <HiAcademicCap className="h-4 w-4" /> Join WH Academy
          </span>
          <h1 className="mt-5 font-[family-name:var(--font-sora)] text-3xl font-extrabold leading-tight text-slate-900">
            Start learning with{" "}
            <span className="text-emerald-800">structured courses.</span>
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Create your free student account to enroll in courses and watch
            video lectures. Admins can upgrade accounts to Instructor or Admin
            roles anytime.
          </p>
        </div>
        <p className="mt-8 rounded-2xl border border-white bg-white/80 p-4 text-xs font-medium text-slate-600">
          New registrations start with the <strong>Student</strong> role for
          security.
        </p>
      </div>

      <div className="p-8 lg:p-10">
        <h2 className="text-2xl font-extrabold text-slate-900">
          Create Account
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Fill in your details to get started.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
          >
            {error}
          </p>
        )}

        <div className="mt-5 space-y-4">
          <button
            type="button"
            disabled={googleLoading || submitting}
            onClick={handleGoogle}
            className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {googleLoading ? (
              <LoadingSpinner inline label="Connecting Google" />
            ) : (
              <>
                <FcGoogle className="h-5 w-5" />
                Continue with Google
              </>
            )}
          </button>

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              or
            </span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="signup-name" className="form-label">
                Full Name *
              </label>
              <input
                id="signup-name"
                required
                className="form-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your full name"
              />
            </div>

            <div>
              <label htmlFor="signup-email" className="form-label">
                Email Address *
              </label>
              <input
                id="signup-email"
                type="email"
                required
                className="form-input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="signup-image" className="form-label">
                Avatar URL (Optional)
              </label>
              <input
                id="signup-image"
                type="url"
                className="form-input"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://example.com/avatar.jpg"
              />
            </div>

            <div>
              <label htmlFor="signup-password" className="form-label">
                Password *
              </label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={6}
                className="form-input"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || googleLoading}
              className="btn-primary w-full py-3! text-sm"
            >
              {submitting ? (
                <LoadingSpinner inline label="Creating account" />
              ) : (
                <>
                  <HiUserPlus className="h-4 w-4" />
                  Create Account
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link
              href={
                explicitRedirect
                  ? `/signin?redirect=${encodeURIComponent(redirectTo)}`
                  : "/signin"
              }
              className="font-bold text-emerald-800 hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
