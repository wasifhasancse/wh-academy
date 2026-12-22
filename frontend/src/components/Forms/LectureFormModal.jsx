"use client";

import { useState } from "react";
import { toast } from "@heroui/react";
import Modal from "@/components/Common/Modal";
import { getEmbedVideoUrl } from "@/lib/videoHelper";
import {
  CreateLectureAction,
  UpdateLectureAction,
} from "@/lib/Action/CrudAction";

export default function LectureFormModal({
  isOpen,
  courses = [],
  defaultCourseId = "",
  editingLecture = null,
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState({
    courseId:
      editingLecture?.courseId || defaultCourseId || courses[0]?.id || "",
    title: editingLecture?.title || "",
    description: editingLecture?.description || "",
    videoUrl: editingLecture?.videoUrl || "",
    duration: editingLecture?.duration || "",
    orderIndex: editingLecture ? String(editingLecture.orderIndex) : "1",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validateClient = () => {
    const next = {};
    if (!form.courseId) next.courseId = "Select a course.";
    if (!form.title.trim() || form.title.trim().length < 2) {
      next.title = "Lecture title is required.";
    }
    if (!form.videoUrl.trim()) {
      next.videoUrl = "Video URL is required.";
    } else {
      try {
        const parsed = new URL(form.videoUrl.trim());
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          next.videoUrl = "Use an http or https URL.";
        }
      } catch {
        next.videoUrl = "Enter a valid URL.";
      }
    }
    const order = Number(form.orderIndex);
    if (!Number.isInteger(order) || order < 1) {
      next.orderIndex = "Order must be a positive integer.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateClient()) return;

    setSubmitting(true);
    try {
      const payload = {
        courseId: form.courseId,
        title: form.title.trim(),
        description: form.description.trim(),
        videoUrl: form.videoUrl.trim(),
        duration: form.duration.trim(),
        orderIndex: parseInt(form.orderIndex, 10),
      };
      const result = editingLecture
        ? await UpdateLectureAction(editingLecture.id, payload)
        : await CreateLectureAction(form.courseId, payload);

      if (!result.success) {
        if (result.errors) setErrors(result.errors);
        toast.danger(result.message || "Could not save lecture.");
        return;
      }

      toast.success(result.message || "Lecture saved.");
      onSaved?.();
      onClose?.();
    } finally {
      setSubmitting(false);
    }
  };

  const preview = form.videoUrl.trim() ? getEmbedVideoUrl(form.videoUrl) : null;

  return (
    <Modal
      isOpen={isOpen}
      title={editingLecture ? "Edit Lecture" : "Add New Lecture"}
      onClose={onClose}
      busy={submitting}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="lecture-course" className="form-label">
            Associated Course *
          </label>
          <select
            id="lecture-course"
            className="form-input pr-9! truncate font-semibold"
            value={form.courseId}
            onChange={(e) => setForm({ ...form, courseId: e.target.value })}
          >
            <option value="">-- Select Course --</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
          {errors.courseId && (
            <p className="mt-1 text-xs text-rose-600">{errors.courseId}</p>
          )}
        </div>

        <div>
          <label htmlFor="lecture-title" className="form-label">
            Lecture Title *
          </label>
          <input
            id="lecture-title"
            className="form-input"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. 1. Project Setup & Overview"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-rose-600">{errors.title}</p>
          )}
        </div>

        <div>
          <label htmlFor="lecture-desc" className="form-label">
            Description
          </label>
          <textarea
            id="lecture-desc"
            rows={3}
            className="form-input resize-y"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Topics covered, notes, or references..."
          />
        </div>

        <div>
          <label htmlFor="lecture-video" className="form-label">
            Video URL *
          </label>
          <input
            id="lecture-video"
            type="url"
            className="form-input"
            value={form.videoUrl}
            onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
            placeholder="https://www.youtube.com/watch?v=... or Vimeo / MP4 URL"
          />
          {errors.videoUrl && (
            <p className="mt-1 text-xs text-rose-600">{errors.videoUrl}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="lecture-order" className="form-label">
              Order *
            </label>
            <input
              id="lecture-order"
              type="number"
              min="1"
              className="form-input"
              value={form.orderIndex}
              onChange={(e) => setForm({ ...form, orderIndex: e.target.value })}
            />
            {errors.orderIndex && (
              <p className="mt-1 text-xs text-rose-600">{errors.orderIndex}</p>
            )}
          </div>
          <div>
            <label htmlFor="lecture-duration" className="form-label">
              Duration
            </label>
            <input
              id="lecture-duration"
              className="form-input"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              placeholder="12:30"
            />
          </div>
        </div>

        {preview?.embedUrl && (
          <details className="rounded-2xl border border-[#A8DF8E]/60 bg-[#F0FFDF]/60 p-3">
            <summary className="cursor-pointer text-xs font-bold text-emerald-900">
              Preview Video Embed
            </summary>
            <div className="mt-3 aspect-video overflow-hidden rounded-xl bg-black">
              {preview.type === "direct" ? (
                <video
                  src={preview.embedUrl}
                  controls
                  className="h-full w-full object-contain"
                />
              ) : (
                <iframe
                  src={preview.embedUrl}
                  title="Video Preview"
                  className="h-full w-full border-0"
                  allowFullScreen
                />
              )}
            </div>
          </details>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="btn-secondary text-xs"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary text-xs"
          >
            {submitting
              ? "Saving..."
              : editingLecture
                ? "Save Changes"
                : "Add Lecture"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
