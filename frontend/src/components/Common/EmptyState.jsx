import Link from "next/link";
import { HiInbox } from "react-icons/hi2";

export default function EmptyState({
  icon: Icon = HiInbox,
  title = "Nothing here yet",
  description = "There are no items to display at the moment.",
  actionLabel,
  actionHref,
  onAction,
}) {
  return (
    <div className="card-surface w-full border-dashed border-[#A8DF8E] bg-linear-to-r from-[#F0FFDF]/60 via-white to-[#FFD8DF]/25 px-6 py-12 text-center sm:py-16">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-emerald-800 shadow-sm ring-1 ring-[#A8DF8E]/50">
        <Icon className="h-7 w-7" />
      </span>
      <h3 className="mt-4 text-lg font-extrabold text-slate-900">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        {description}
      </p>
      {actionLabel && actionHref && (
        <Link href={actionHref} className="btn-primary mt-6 text-sm">
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionHref && onAction && (
        <button type="button" onClick={onAction} className="btn-primary mt-6 text-sm">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
