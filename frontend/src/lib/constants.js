export const COURSE_CATEGORIES = [
  "Web Development",
  "Backend & APIs",
  "Design",
  "Data Science",
  "Mobile Apps",
  "DevOps",
  "Business",
  "General",
];

export const COURSE_LEVELS = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "All Levels",
];

export const USER_ROLES = ["student", "instructor", "admin"];

export const ROLE_LABELS = {
  admin: "Administrator",
  instructor: "Instructor",
  student: "Student",
};

export const ROLE_DASHBOARD_PATH = {
  admin: "/dashboard/admin",
  instructor: "/dashboard/instructor",
  student: "/dashboard/student",
};

export const DEFAULT_COURSE_THUMBNAIL =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80";

export function formatPrice(price) {
  const value = Number(price || 0);
  return value === 0 ? "Free" : `$${value.toFixed(2)}`;
}

export function formatDate(dateValue) {
  if (!dateValue) return "—";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function safeRedirectPath(value, fallback = "/dashboard") {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return fallback;
  return trimmed;
}
