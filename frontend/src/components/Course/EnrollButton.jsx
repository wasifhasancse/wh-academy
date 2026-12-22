import Link from "next/link";
import { HiCheckCircle, HiShoppingCart } from "react-icons/hi2";
import { formatPrice } from "@/lib/constants";

export default function EnrollButton({
  courseId,
  price,
  isEnrolled = false,
  userRole = null,
}) {
  if (isEnrolled) {
    return (
      <Link
        href="/dashboard/student/enrollments"
        className="inline-flex items-center gap-2 rounded-xl border border-[#A8DF8E] bg-[#F0FFDF] px-5 py-2.5 text-sm font-extrabold text-emerald-900"
      >
        <HiCheckCircle className="h-5 w-5 text-emerald-700" />
        Enrolled — View in Dashboard
      </Link>
    );
  }

  if (userRole === "instructor") {
    return (
      <span className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-600">
        Switch to a student account to enroll
      </span>
    );
  }

  return (
    <Link href={`/checkout/${courseId}`} className="btn-primary text-sm">
      <HiShoppingCart className="h-4 w-4" />
      Enroll Now · {formatPrice(price)}
    </Link>
  );
}
