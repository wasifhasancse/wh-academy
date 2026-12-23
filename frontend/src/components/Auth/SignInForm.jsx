"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "@heroui/react";
import { FcGoogle } from "react-icons/fc";
import { HiAcademicCap, HiArrowRightOnRectangle } from "react-icons/hi2";
import { authClient } from "@/lib/auth-client";
import { safeRedirectPath } from "@/lib/constants";
import LoadingSpinner from "@/components/Common/LoadingSpinner";

export default function SignInForm() {
  const searchParams = useSearchParams();
  const explicitRedirect = searchParams.get("redirect");
  const redirectTo = safeRedirectPath(
    explicitRedirect,
    "/dashboard",
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const { error: authError } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError(authError.message || "Invalid email or password.");
        toast.danger(authError.message || "Sign in failed.");
        return;
      }
      toast.success("Signed in successfully!");
      // Full navigation ensures the fresh HttpOnly session cookie is sent on SSR
      window.location.assign(redirectTo);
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
    <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-3xl border border-[#A8DF8E]/50 bg-white shadow-xl lg:grid-cols-[0.95fr_1.05fr]">
      <div className="flex flex-col justify-between bg-linear-to-br from-[#F0FFDF] via-[#f8fff2] to-[#FFD8DF]/45 p-8 lg:p-10">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#A8DF8E] bg-white/80 px-3.5 py-1 text-xs font-bold text-emerald-900">
            <HiAcademicCap className="h-4 w-4" /> WH Academy
          </span>
          <h1 className="mt-5 font-[family-name:var(--font-sora)] text-3xl font-extrabold leading-tight text-slate-900">
            Welcome back to your{" "}
            <span className="text-emerald-800">learning hub.</span>
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Sign in to access your role dashboard, enrolled courses, lectures,
            and management tools.
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <div className="rounded-2xl border border-white bg-white/80 p-4">
            <p className="text-xs font-extrabold text-emerald-900">Students</p>
            <p className="mt-0.5 text-xs text-slate-600">
              Enroll in courses and watch lectures anytime.
            </p>
          </div>
          <div className="rounded-2xl border border-white bg-white/80 p-4">
            <p className="text-xs font-extrabold text-rose-900">
              Instructors & Admins
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              Manage courses, video lessons, users, and enrollments.
            </p>
          </div>
        </div>
      </div>

      <div className="p-8 lg:p-10">
        <h2 className="text-2xl font-extrabold text-slate-900">Sign In</h2>
        <p className="mt-1 text-sm text-slate-500">
          Enter your credentials to continue.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
          >
            {error}
          </p>
        )}

        <div className="mt-6 space-y-4">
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="signin-email" className="form-label">
                Email Address
              </label>
              <input
                id="signin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="form-input"
              />
            </div>

            <div>
              <label htmlFor="signin-password" className="form-label">
                Password
              </label>
              <input
                id="signin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="form-input"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || googleLoading}
              className="btn-primary w-full py-3! text-sm"
            >
              {submitting ? (
                <LoadingSpinner inline label="Signing in" />
              ) : (
                <>
                  <HiArrowRightOnRectangle className="h-4 w-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <p className="pt-2 text-center text-sm text-slate-600">
            New to WH Academy?{" "}
            <Link
              href={
                explicitRedirect
                  ? `/signup?redirect=${encodeURIComponent(redirectTo)}`
                  : "/signup"
              }
              className="font-bold text-emerald-800 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
