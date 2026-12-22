import Link from "next/link";
import {
  HiAcademicCap,
  HiArrowRight,
  HiCircleStack,
  HiCodeBracket,
  HiRectangleStack,
  HiShieldCheck,
} from "react-icons/hi2";

export const metadata = {
  title: "About",
};

const STACK = [
  {
    icon: HiCodeBracket,
    title: "Next.js 16 & Tailwind CSS",
    description: "Responsive App Router frontend with modular reusable components.",
  },
  {
    icon: HiRectangleStack,
    title: "Express 5 Monolith",
    description: "Clean single-file API server with strict RBAC and validation.",
  },
  {
    icon: HiCircleStack,
    title: "MongoDB",
    description: "Document collections for users, courses, lectures, and enrollments.",
  },
  {
    icon: HiShieldCheck,
    title: "Better Auth & JWT",
    description: "Email/password, Google OAuth, and JWT verification via JWKS.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="bg-[#F0FFDF] py-16 sm:py-20">
        <div className="container-custom max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#A8DF8E] bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-emerald-900">
            <HiAcademicCap className="h-4 w-4" /> About WH Academy
          </span>
          <h1 className="mt-5 font-[family-name:var(--font-sora)] text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            A simpler way to teach, enroll, and{" "}
            <span className="text-emerald-800">keep learning.</span>
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600">
            WH Academy brings course discovery, enrollment tracking, embedded
            video learning, and role-based management into one focused platform.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/courses" className="btn-primary text-sm">
              Explore Courses <HiArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/signup" className="btn-secondary text-sm">
              Create Account
            </Link>
          </div>
        </div>
      </section>

      <section className="container-custom py-16">
        <h2 className="text-2xl font-extrabold text-slate-900">
          Technology Stack
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STACK.map(({ icon: Icon, title, description }) => (
            <article key={title} className="card-surface p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FFDF] text-emerald-800">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-sm font-extrabold text-slate-900">
                {title}
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">
                {description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
