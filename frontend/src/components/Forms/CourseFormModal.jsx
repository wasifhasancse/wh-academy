"use client";

import { useState } from "react";
import { toast } from "@heroui/react";
import Modal from "@/components/Common/Modal";
import {
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  DEFAULT_COURSE_THUMBNAIL,
} from "@/lib/constants";
import {
  CreateCourseAction,
  UpdateCourseAction,
} from "@/lib/Action/CrudAction";

export default function CourseFormModal({
  isOpen,
  editingCourse,
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState({
    title: editingCourse?.title || "",
    description: editingCourse?.description || "",
    price: editingCourse ? String(editingCourse.price) : "0",
    category: editingCourse?.category || "Web Development",
    level: editingCourse?.level || "All Levels",
    thumbnailUrl: editingCourse?.thumbnailUrl || DEFAULT_COURSE_THUMBNAIL,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validateClient = () => {
    const next = {};
    if (!form.title.trim() || form.title.trim().length < 3) {
      next.title = "Title must be at least 3 characters.";
    }
    const numericPrice = Number(form.price);
    if (form.price === "" || Number.isNaN(numericPrice) || numericPrice < 0) {
      next.price = "Enter a valid price (0 or higher).";
    }
    if (form.thumbnailUrl.trim()) {
      try {
        const parsed = new URL(form.thumbnailUrl.trim());
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          next.thumbnailUrl = "Use an http or https URL.";
        }
      } catch {
        next.thumbnailUrl = "Enter a valid image URL.";
      }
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
        title: form.title.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category,
        level: form.level,
        thumbnailUrl: form.thumbnailUrl.trim(),
      };
      const result = editingCourse
        ? await UpdateCourseAction(editingCourse.id, payload)
        : await CreateCourseAction(payload);

      if (!result.success) {
        if (result.errors) setErrors(result.errors);
        toast.danger(result.message || "Could not save course.");
        return;
      }

      toast.success(result.message || "Course saved.");
      onSaved?.();
      onClose?.();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={editingCourse ? "Edit Course" : "Create New Course"}
      onClose={onClose}
      busy={submitting}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="course-title" className="form-label">
            Course Title *
          </label>
          <input
            id="course-title"
            className="form-input"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Modern Full-Stack Web Development"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-rose-600">{errors.title}</p>
          )}
        </div>

        <div>
          <label htmlFor="course-desc" className="form-label">
            Description
          </label>
          <textarea
            id="course-desc"
            rows={3}
            className="form-input resize-y"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Summarize what students will learn..."
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="course-price" className="form-label">
              Price (USD) *
            </label>
            <input
              id="course-price"
              type="number"
              min="0"
              step="0.01"
              className="form-input"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            {errors.price && (
              <p className="mt-1 text-xs text-rose-600">{errors.price}</p>
            )}
          </div>

          <div>
            <label htmlFor="course-cat" className="form-label">
              Category
            </label>
            <select
              id="course-cat"
              className="form-input font-semibold"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {COURSE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="course-level" className="form-label">
              Level
            </label>
            <select
              id="course-level"
              className="form-input font-semibold"
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
            >
              {COURSE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="course-thumb" className="form-label">
            Thumbnail URL
          </label>
          <input
            id="course-thumb"
            type="url"
            className="form-input"
            value={form.thumbnailUrl}
            onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
            placeholder="https://images.unsplash.com/..."
          />
          {errors.thumbnailUrl && (
            <p className="mt-1 text-xs text-rose-600">{errors.thumbnailUrl}</p>
          )}
        </div>

        {form.thumbnailUrl && !errors.thumbnailUrl && (
          <div className="flex items-center gap-3 rounded-2xl border border-[#A8DF8E]/50 bg-[#F0FFDF]/60 p-3">
            <img
              src={form.thumbnailUrl}
              alt="Preview"
              className="h-14 w-24 shrink-0 rounded-lg object-cover bg-white"
            />
            <p className="text-xs font-medium text-slate-600">
              Thumbnail preview shown on catalog cards and course details.
            </p>
          </div>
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
              : editingCourse
                ? "Save Changes"
                : "Create Course"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
