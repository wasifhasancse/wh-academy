export default function StatCard({
  label,
  value,
  description,
  icon: Icon,
  tone = "green",
}) {
  const toneClass =
    tone === "pink"
      ? "bg-[#FFD8DF] text-rose-900"
      : tone === "slate"
        ? "bg-slate-100 text-slate-700"
        : "bg-[#F0FFDF] text-emerald-800";

  return (
    <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:border-[#A8DF8E]/70">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            {value}
          </p>
        </div>
        {Icon && (
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${toneClass}`}
          >
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
      {description && (
        <p className="mt-3 text-xs text-slate-500">{description}</p>
      )}
    </article>
  );
}
