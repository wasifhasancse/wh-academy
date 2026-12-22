import Link from "next/link";
import { HiAcademicCap, HiArrowLeft } from "react-icons/hi2";

export default function NotFound() {
  return (
    <section className="container-custom flex min-h-[65vh] items-center justify-center py-16">
      <div className="card-surface w-full max-w-xl border-dashed border-[#A8DF8E] bg-[#F0FFDF]/40 px-8 py-14 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#A8DF8E] text-slate-900">
          <HiAcademicCap className="h-7 w-7" />
        </span>
        <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.2em] text-emerald-800">
          404 Error
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          The page you are looking for may have moved or does not exist.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary text-sm">
            <HiArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link href="/courses" className="btn-secondary text-sm">
            Browse Courses
          </Link>
        </div>
      </div>
    </section>
  );
}
