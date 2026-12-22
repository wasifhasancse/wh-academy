import {
  HiBookOpen,
  HiMagnifyingGlass,
  HiPlayCircle,
  HiShieldCheck,
  HiVideoCamera,
} from "react-icons/hi2";

const PILLARS = [
  {
    icon: HiBookOpen,
    title: "Clear course structure",
    description:
      "Every course groups its lectures in order with clear notes and previews.",
  },
  {
    icon: HiVideoCamera,
    title: "Built-in video player",
    description:
      "Watch YouTube, Vimeo, or direct video lessons inside a clean responsive player.",
  },
  {
    icon: HiShieldCheck,
    title: "Role-based workflows",
    description:
      "Dedicated panels for Students, Instructors, and Administrators with real stats.",
  },
];

const STEPS = [
  {
    number: "01",
    icon: HiMagnifyingGlass,
    title: "Choose a course",
    description: "Search by topic, filter by category or price, and compare lessons.",
  },
  {
    number: "02",
    icon: HiBookOpen,
    title: "Enroll in one click",
    description: "Confirm your seat via our Stripe-ready enrollment checkout page.",
  },
  {
    number: "03",
    icon: HiPlayCircle,
    title: "Learn at your pace",
    description: "Stream lectures anytime and track enrollments inside your dashboard.",
  },
];

export default function HowItWorks({ totalCourses = 0, totalLessons = 0 }) {
  return (
    <>
      <section className="border-y border-slate-100 bg-slate-50">
        <div className="container-custom grid gap-6 py-14 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F0FFDF] text-emerald-800">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-extrabold text-slate-900">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="container-custom py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-emerald-800">
              Simple by design
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              A clear path from discovery to learning.
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Find a course that matches your goals, enroll cleanly, and revisit
              your lessons whenever you want.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <div className="rounded-2xl border border-[#A8DF8E]/60 bg-[#F0FFDF] px-5 py-4">
                <p className="text-2xl font-extrabold text-slate-900">
                  {totalCourses}
                </p>
                <p className="text-xs font-semibold text-slate-600">
                  Available courses
                </p>
              </div>
              <div className="rounded-2xl border border-[#FFAAB8]/60 bg-[#FFD8DF]/50 px-5 py-4">
                <p className="text-2xl font-extrabold text-slate-900">
                  {totalLessons}
                </p>
                <p className="text-xs font-semibold text-slate-600">
                  Video lessons
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {STEPS.map(({ number, icon: Icon, title, description }) => (
              <article
                key={number}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FFDF] text-emerald-800">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-extrabold tracking-widest text-slate-300">
                    {number}
                  </span>
                </div>
                <h3 className="mt-4 text-sm font-extrabold text-slate-900">
                  {title}
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-slate-600">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
