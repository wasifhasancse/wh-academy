"use client";

import { useState } from "react";
import { toast } from "@heroui/react";
import { HiTrash, HiUsers } from "react-icons/hi2";
import { DeleteEnrollmentAction } from "@/lib/Action/CrudAction";
import { formatDate, formatPrice } from "@/lib/constants";
import EmptyState from "@/components/Common/EmptyState";
import ConfirmDialog from "@/components/Common/ConfirmDialog";

export default function EnrollmentsTableClient({
  initialEnrollments = [],
  heading = "Enrolled Students",
  subheading = "Students currently enrolled in courses.",
  allowDelete = false,
}) {
  const [rows, setRows] = useState(initialEnrollments);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      const res = await DeleteEnrollmentAction(deleting.id);
      if (!res.success) {
        toast.danger(res.message || "Could not remove enrollment.");
        return;
      }
      setRows((prev) => prev.filter((item) => item.id !== deleting.id));
      toast.success("Enrollment removed.");
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#A8DF8E]/40 pb-4">
        <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900">
          <HiUsers className="h-7 w-7 text-emerald-700" />
          {heading}
        </h1>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">{subheading}</p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={HiUsers}
          title="No enrollments yet"
          description="Once students enroll in courses, their records will appear here."
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs sm:text-sm">
              <thead className="border-b border-[#A8DF8E]/40 bg-[#F0FFDF]/85 text-[11px] font-extrabold uppercase text-slate-700">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Enrolled</th>
                  {allowDelete && <th className="px-4 py-3 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F0FFDF]/30">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">
                        {row.studentName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {row.studentEmail}
                      </p>
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 font-semibold text-slate-800">
                      {row.courseTitle}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {formatPrice(row.pricePaid)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          row.status === "completed"
                            ? "badge-green"
                            : "badge-slate"
                        }
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(row.enrolledAt)}
                    </td>
                    {allowDelete && (
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleting(row)}
                          className="btn-danger py-1.5! px-2.5! text-xs"
                        >
                          <HiTrash className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        title="Remove Enrollment?"
        message={`Remove ${deleting?.studentName} from "${deleting?.courseTitle}"?`}
        confirmLabel="Remove"
        busy={busy}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
