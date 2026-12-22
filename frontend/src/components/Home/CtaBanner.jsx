import Link from "next/link";
import { HiArrowRight } from "react-icons/hi2";

export default function CtaBanner() {
  return (
    <section className="container-custom pb-16">
      <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-[#006045] px-7 py-10 text-white sm:flex-row sm:items-center sm:px-10">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#A8DF8E]">
            Start learning today
          </p>
          <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            Ready to find your next course?
          </h2>
          <p className="mt-1.5 text-sm text-emerald-100/85">
            Explore the catalog, enroll effortlessly, and watch lessons anytime.
          </p>
        </div>
        <Link
          href="/courses"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#A8DF8E] px-5 py-3 text-sm font-extrabold text-slate-900 transition hover:bg-[#b9e8a4]"
        >
          Browse Courses
          <HiArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
