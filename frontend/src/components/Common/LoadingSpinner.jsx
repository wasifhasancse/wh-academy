export default function LoadingSpinner({ label = "Loading...", inline = false }) {
  if (inline) {
    return (
      <span
        role="status"
        aria-label={label}
        className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-[#A8DF8E] border-t-emerald-800"
      />
    );
  }
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-8">
      <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#A8DF8E]/50 border-t-emerald-800" />
      <p className="text-xs font-semibold text-slate-500">{label}</p>
    </div>
  );
}
