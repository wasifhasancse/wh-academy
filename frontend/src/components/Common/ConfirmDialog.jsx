"use client";

import { HiTrash } from "react-icons/hi2";
import Modal from "./Modal";

export default function ConfirmDialog({
  isOpen,
  title = "Confirm Action",
  message,
  confirmLabel = "Confirm Delete",
  onConfirm,
  onClose,
  busy = false,
}) {
  return (
    <Modal
      isOpen={isOpen}
      title={title}
      onClose={onClose}
      busy={busy}
      maxWidth="max-w-md"
    >
      <div className="text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFD8DF] text-rose-700">
          <HiTrash className="h-6 w-6" />
        </span>
        <p className="mt-4 text-sm leading-6 text-slate-600">{message}</p>
        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="btn-secondary flex-1 text-xs font-bold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
          >
            {busy ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
