import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import {
  HiArrowRight,
  HiBookOpen,
  HiCheckBadge,
  HiClipboardDocumentList,
  HiEnvelope,
  HiExclamationTriangle,
  HiPlayCircle,
  HiReceiptPercent,
} from "react-icons/hi2";
import { auth } from "@/lib/auth";
import { payment } from "@/lib/Action/PaymentAction";
import { getStripe } from "@/lib/stripe";
import { formatPrice } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Payment Successful",
};

export default async function PaymentSuccessPage({ searchParams }) {
  const { session_id: sessionId } = await searchParams;

  if (!sessionId || typeof sessionId !== "string") {
    return (
      <section className="container-custom py-14 sm:py-20">
        <div className="card-surface mx-auto max-w-xl p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFD8DF] text-rose-800">
            <HiExclamationTriangle className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            Missing payment session
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            We could not find a Stripe checkout session ID in the URL.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/courses" className="btn-primary text-sm">
              Browse Courses
            </Link>
            <Link href="/dashboard/student" className="btn-secondary text-sm">
              Go to Dashboard
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const reqHeaders = await headers();
  const userSession = await auth.api.getSession({ headers: reqHeaders });
  if (!userSession?.user) {
    redirect(
      `/signin?redirect=${encodeURIComponent(
        `/checkout/payment-success?session_id=${sessionId}`,
      )}`,
    );
  }

  let checkoutSession;
  try {
    const stripe = getStripe();
    checkoutSession = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["line_items", "payment_intent"],
    });
  } catch {
    return (
      <section className="container-custom py-14 sm:py-20">
        <div className="card-surface mx-auto max-w-xl p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFD8DF] text-rose-800">
            <HiExclamationTriangle className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            Invalid checkout session
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            We could not verify this Stripe session. Please check your
            enrollments or contact support.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard/student/enrollments"
              className="btn-primary text-sm"
            >
              My Enrollments
            </Link>
            <Link href="/courses" className="btn-secondary text-sm">
              Browse Courses
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (checkoutSession.status === "open") {
    const courseId = checkoutSession.metadata?.courseId;
    return redirect(courseId ? `/checkout/${courseId}` : "/courses");
  }

  const metadata = checkoutSession.metadata || {};
  const sessionOwnerId = metadata.userId;

  if (sessionOwnerId && sessionOwnerId !== userSession.user.id) {
    return (
      <section className="container-custom py-14 sm:py-20">
        <div className="card-surface mx-auto max-w-xl p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFD8DF] text-rose-800">
            <HiExclamationTriangle className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            Access denied
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            This payment receipt belongs to a different account.
          </p>
          <Link href="/dashboard" className="btn-primary mt-6 text-sm">
            Return to Dashboard
          </Link>
        </div>
      </section>
    );
  }

  const isPaid =
    checkoutSession.status === "complete" &&
    checkoutSession.payment_status === "paid";

  if (!isPaid) {
    return (
      <section className="container-custom py-14 sm:py-20">
        <div className="card-surface mx-auto max-w-xl p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
            <HiExclamationTriangle className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            Payment not completed
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Current payment status: {checkoutSession.payment_status || "unpaid"}.
          </p>
          <Link href="/courses" className="btn-primary mt-6 text-sm">
            Back to Courses
          </Link>
        </div>
      </section>
    );
  }

  const amountPaid = (Number(checkoutSession.amount_total || 0)) / 100;
  const courseId = metadata.courseId || "";
  const courseTitle =
    metadata.courseTitle ||
    checkoutSession.line_items?.data?.[0]?.description ||
    "WH Academy Course";
  const customerEmail =
    checkoutSession.customer_details?.email || userSession.user.email;

  const recordResult = await payment({
    sessionId,
    courseId,
    amountPaid,
    notes: metadata.notes || "",
  });

  const shortRef =
    sessionId.length > 18
      ? `${sessionId.slice(0, 10)}…${sessionId.slice(-6)}`
      : sessionId;

  return (
    <section className="relative overflow-hidden bg-linear-to-br from-[#F0FFDF]/70 via-white to-[#FFD8DF]/35 py-12 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#A8DF8E]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[#FFAAB8]/20 blur-3xl"
      />

      <div className="container-custom relative">
        <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-[#A8DF8E]/60 bg-white shadow-xl">
          <div className="bg-linear-to-r from-[#F0FFDF] via-white to-[#FFD8DF]/45 px-6 py-10 text-center sm:px-10">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#A8DF8E] text-emerald-950 shadow-sm ring-8 ring-[#F0FFDF]">
              <HiCheckBadge className="h-9 w-9" />
            </span>
            <span className="badge-green mt-5">Payment Confirmed</span>
            <h1 className="mt-3 font-[family-name:var(--font-sora)] text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              You&apos;re enrolled!
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              Your payment was processed successfully via Stripe and your course
              is now ready to watch.
            </p>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            {!recordResult.success && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900"
              >
                <HiExclamationTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-extrabold">
                    Payment succeeded, but enrollment sync had an issue
                  </p>
                  <p className="mt-0.5">
                    {recordResult.message ||
                      "Please refresh this page in a moment or contact support."}
                  </p>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-5">
              <div className="mb-4 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-900">
                <HiReceiptPercent className="h-4 w-4" />
                Order Receipt
              </div>
              <dl className="divide-y divide-slate-200/70 text-sm">
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-slate-500">Course</dt>
                  <dd className="max-w-[65%] text-right font-bold text-slate-900">
                    {courseTitle}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-slate-500">Amount Paid</dt>
                  <dd className="font-extrabold text-emerald-800">
                    {formatPrice(amountPaid)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-slate-500">Receipt Email</dt>
                  <dd className="flex items-center gap-1.5 font-semibold text-slate-800">
                    <HiEnvelope className="h-4 w-4 text-slate-400" />
                    {customerEmail}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-slate-500">Reference</dt>
                  <dd className="rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
                    {shortRef}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-slate-500">Status</dt>
                  <dd>
                    <span className="badge-green">Paid</span>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              {courseId && (
                <Link
                  href={`/courses/${courseId}`}
                  className="btn-primary flex-1 py-3! text-sm"
                >
                  <HiPlayCircle className="h-5 w-5" />
                  Start Watching
                </Link>
              )}
              <Link
                href="/dashboard/student/enrollments"
                className="btn-secondary flex-1 py-3! text-sm"
              >
                <HiClipboardDocumentList className="h-5 w-5 text-emerald-800" />
                My Enrollments
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <span>
                Questions? Email{" "}
                <a
                  href="mailto:support@whacademy.com"
                  className="font-bold text-emerald-800 hover:underline"
                >
                  support@whacademy.com
                </a>
              </span>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1 font-bold text-slate-700 hover:text-emerald-800"
              >
                <HiBookOpen className="h-4 w-4" />
                Browse More
                <HiArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
