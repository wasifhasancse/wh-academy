"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "@heroui/react";
import {
  HiBolt,
  HiBookOpen,
  HiChevronDown,
  HiClipboardDocumentList,
  HiPlusCircle,
  HiUserCircle,
  HiUsers,
  HiVideoCamera,
} from "react-icons/hi2";
import { GetMyCoursesAction } from "@/lib/Action/CrudAction";
import CourseFormModal from "@/components/Forms/CourseFormModal";
import LectureFormModal from "@/components/Forms/LectureFormModal";

export default function QuickActionsMenu({ role = "student" }) {
  const router = useRouter();
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [lectureModalOpen, setLectureModalOpen] = useState(false);
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  const canManage = role === "admin" || role === "instructor";

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const openCourseModal = () => {
    setOpen(false);
    setCourseModalOpen(true);
  };

  const openLectureModal = async () => {
    setOpen(false);
    setLoadingCourses(true);
    try {
      const scope = role === "instructor" ? "mine" : "all";
      const res = await GetMyCoursesAction(scope);
      if (!res.success) {
        toast.danger(res.message || "Could not load courses.");
        return;
      }
      if (!res.courses || res.courses.length === 0) {
        toast.info("Create a course first before adding a lecture.");
        setCourseModalOpen(true);
        return;
      }
      setCourses(res.courses);
      setLectureModalOpen(true);
    } finally {
      setLoadingCourses(false);
    }
  };

  const handleSaved = () => {
    router.refresh();
  };

  const linkItems =
    role === "admin"
      ? [
          {
            href: "/dashboard/admin/users",
            label: "Manage Users",
            description: "Roles and account status",
            icon: HiUsers,
          },
          {
            href: "/dashboard/admin/enrollments",
            label: "View Enrollments",
            description: "All student seats",
            icon: HiClipboardDocumentList,
          },
          {
            href: "/courses",
            label: "Public Catalog",
            description: "Open learner storefront",
            icon: HiBookOpen,
          },
        ]
      : role === "instructor"
        ? [
            {
              href: "/dashboard/instructor/students",
              label: "Enrolled Students",
              description: "Students in your courses",
              icon: HiUsers,
            },
            {
              href: "/courses",
              label: "Public Catalog",
              description: "Preview published courses",
              icon: HiBookOpen,
            },
          ]
        : [
            {
              href: "/courses",
              label: "Browse Courses",
              description: "Discover new topics",
              icon: HiBookOpen,
            },
            {
              href: "/dashboard/student/enrollments",
              label: "My Enrollments",
              description: "Resume your lessons",
              icon: HiClipboardDocumentList,
            },
            {
              href: "/profile",
              label: "Profile Settings",
              description: "Update name and avatar",
              icon: HiUserCircle,
            },
          ];

  return (
    <>
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          disabled={loadingCourses}
          aria-haspopup="menu"
          aria-expanded={open}
          className="btn-primary py-1.5! px-3! text-xs sm:px-3.5!"
        >
          <HiBolt className="h-4 w-4 shrink-0" />
          <span>{loadingCourses ? "Loading..." : "Quick Actions"}</span>
          <HiChevronDown
            className={`h-3.5 w-3.5 shrink-0 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {open && (
          <div
            role="menu"
            className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-[#A8DF8E]/50 bg-white p-2 shadow-xl"
          >
            {canManage && (
              <>
                <p className="px-3 pb-1 pt-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                  Create
                </p>
                <button
                  type="button"
                  role="menuitem"
                  onClick={openCourseModal}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[#F0FFDF]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0FFDF] text-emerald-800">
                    <HiPlusCircle className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-extrabold text-slate-900">
                      Add New Course
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      Publish to the catalog
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={openLectureModal}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[#FFD8DF]/40"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFD8DF]/70 text-rose-900">
                    <HiVideoCamera className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-extrabold text-slate-900">
                      Add New Lecture
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      Attach a video lesson
                    </span>
                  </span>
                </button>

                <div className="my-1.5 h-px bg-slate-100" />
              </>
            )}

            <p className="px-3 pb-1 pt-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
              Navigate
            </p>
            {linkItems.map(({ href, label, description, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-slate-50"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-slate-800">
                    {label}
                  </span>
                  <span className="block text-[11px] text-slate-500">
                    {description}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {courseModalOpen && (
        <CourseFormModal
          key="topbar-new-course"
          isOpen={courseModalOpen}
          editingCourse={null}
          onClose={() => setCourseModalOpen(false)}
          onSaved={handleSaved}
        />
      )}

      {lectureModalOpen && (
        <LectureFormModal
          key="topbar-new-lecture"
          isOpen={lectureModalOpen}
          courses={courses}
          editingLecture={null}
          onClose={() => setLectureModalOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </>
  );
}
