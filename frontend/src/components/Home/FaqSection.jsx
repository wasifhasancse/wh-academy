import Link from "next/link";
import { HiArrowRight } from "react-icons/hi2";

const FAQS = [
  {
    question: "How do I find and enroll in a course?",
    answer:
      "Search or filter courses in the catalog, open a course details page, and click Enroll Now to confirm your enrollment through our Stripe-ready checkout page.",
  },
  {
    question: "Which video providers are supported?",
    answer:
      "The built-in player supports YouTube links, Vimeo links, direct MP4/WebM/OGG files, and standard embeddable iframe URLs.",
  },
  {
    question: "What can Instructors do on WH Academy?",
    answer:
      "Instructors can create, edit, and delete their own courses and lectures, and see students enrolled in those courses.",
  },
  {
    question: "What can Administrators manage?",
    answer:
      "Administrators have full visibility into users, roles, blocking status, all courses, lectures, enrollments, and platform statistics.",
  },
];

export default function FaqSection() {
  return (
    <section className="container-custom grid gap-8 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-emerald-800">
          Good to know
        </span>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
          Questions before you begin?
        </h2>
        <p className="mt-3 max-w-md text-sm leading-7 text-slate-600">
          Quick answers about browsing, enrolling, and managing courses on WH
          Academy.
        </p>
        <Link
          href="/courses"
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 hover:text-emerald-950"
        >
          Browse courses <HiArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="space-y-3">
        {FAQS.map(({ question, answer }) => (
          <details
            key={question}
            name="wh-faq"
            className="group rounded-2xl border border-slate-200 bg-white px-5 transition open:border-[#A8DF8E] open:bg-[#F0FFDF]/40"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-extrabold text-slate-900 [&::-webkit-details-marker]:hidden">
              {question}
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-base font-bold text-emerald-800 transition-transform group-open:rotate-45 group-open:bg-white">
                +
              </span>
            </summary>
            <p className="pb-4 pr-6 text-sm leading-6 text-slate-600">
              {answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
