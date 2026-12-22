export default function StatsBarChart({
  title,
  subtitle,
  items = [],
  emptyText = "No chart data available yet.",
}) {
  const maxValue = Math.max(1, ...items.map((item) => Number(item.value || 0)));

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-extrabold text-slate-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-xs font-medium text-slate-500">
          {emptyText}
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => {
            const pct = Math.max(
              4,
              Math.round((Number(item.value || 0) / maxValue) * 100),
            );
            const barColor =
              idx % 2 === 0 ? "bg-[#A8DF8E]" : "bg-[#FFAAB8]";
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-slate-700">
                    {item.label}
                  </span>
                  <span className="shrink-0 font-extrabold text-slate-900">
                    {item.value}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
