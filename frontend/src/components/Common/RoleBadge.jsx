const ROLE_STYLES = {
  admin: "bg-[#FFD8DF] text-rose-900 border-[#FFAAB8]/70",
  instructor: "bg-[#F0FFDF] text-emerald-900 border-[#A8DF8E]",
  student: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function RoleBadge({ role = "student" }) {
  const normalized = ROLE_STYLES[role] ? role : "student";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${ROLE_STYLES[normalized]}`}
    >
      {normalized}
    </span>
  );
}
