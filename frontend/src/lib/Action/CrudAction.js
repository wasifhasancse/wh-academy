"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "../auth";

const API_BASE =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";

async function getAuthContext() {
  const reqHeaders = await headers();
  const session = await auth.api.getSession({ headers: reqHeaders });
  if (!session?.user) {
    return { session: null, token: null };
  }
  const tokenResult = await auth.api.getToken({ headers: reqHeaders });
  return { session, token: tokenResult?.token || null };
}

async function parseResponse(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      message: payload?.message || `Request failed (${response.status}).`,
      errors: payload?.errors || null,
    };
  }
  return { ok: true, status: response.status, data: payload };
}

// ── Public Course Queries ────────────────────────────────────────────────────

export async function GetCoursesAction(params = {}) {
  try {
    const query = new URLSearchParams();
    if (params.search) query.set("search", params.search);
    if (params.category && params.category !== "all")
      query.set("category", params.category);
    if (params.price && params.price !== "all")
      query.set("price", params.price);
    if (params.level && params.level !== "all")
      query.set("level", params.level);
    if (params.sort) query.set("sort", params.sort);
    query.set("page", String(params.page || 1));
    query.set("limit", String(params.limit || 9));

    const res = await fetch(`${API_BASE}/courses?${query.toString()}`, {
      cache: "no-store",
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return {
        success: false,
        message: parsed.message,
        courses: [],
        pagination: { total: 0, page: 1, limit: 9, totalPages: 1 },
      };
    }
    return {
      success: true,
      courses: parsed.data?.courses || [],
      pagination: parsed.data?.pagination || {
        total: 0,
        page: 1,
        limit: 9,
        totalPages: 1,
      },
      categories: parsed.data?.categories || [],
    };
  } catch (err) {
    return {
      success: false,
      message: err?.message || "Could not reach the backend server.",
      courses: [],
      pagination: { total: 0, page: 1, limit: 9, totalPages: 1 },
    };
  }
}

export async function GetTrendingCoursesAction() {
  try {
    const res = await fetch(`${API_BASE}/courses/trending`, {
      cache: "no-store",
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return { success: false, message: parsed.message, courses: [] };
    }
    return { success: true, courses: parsed.data?.courses || [] };
  } catch (err) {
    return {
      success: false,
      message: err?.message || "Could not reach the backend server.",
      courses: [],
    };
  }
}

export async function GetCourseByIdAction(courseId) {
  try {
    const res = await fetch(`${API_BASE}/courses/${courseId}`, {
      cache: "no-store",
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return { success: false, message: parsed.message, course: null };
    }
    return { success: true, course: parsed.data?.course || null };
  } catch (err) {
    return {
      success: false,
      message: err?.message || "Could not reach the backend server.",
      course: null,
    };
  }
}

export async function GetCourseLecturesAction(courseId) {
  try {
    const res = await fetch(`${API_BASE}/courses/${courseId}/lectures`, {
      cache: "no-store",
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return { success: false, message: parsed.message, lectures: [] };
    }
    return { success: true, lectures: parsed.data?.lectures || [] };
  } catch (err) {
    return {
      success: false,
      message: err?.message || "Could not reach the backend server.",
      lectures: [],
    };
  }
}

// ── Authenticated Current User ───────────────────────────────────────────────

export async function GetMeAction() {
  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (!session?.user) {
      return { success: false, user: null };
    }

    const sessionUser = {
      id: session.user.id,
      name: session.user.name || "User",
      email: session.user.email || "",
      image: session.user.image || "",
      role: session.user.role || "student",
      isBlocked: Boolean(session.user.isBlocked),
      createdAt: session.user.createdAt || null,
    };

    try {
      const tokenResult = await auth.api.getToken({ headers: reqHeaders });
      const token = tokenResult?.token || null;
      if (!token) {
        return { success: true, user: sessionUser, fromSessionFallback: true };
      }

      const res = await fetch(`${API_BASE}/me`, {
        headers: { authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const parsed = await parseResponse(res);
      if (!parsed.ok) {
        const isBlocked =
          parsed.status === 403 &&
          String(parsed.message || "").toLowerCase().includes("blocked");
        if (isBlocked) {
          return {
            success: false,
            message: parsed.message,
            status: 403,
            blocked: true,
            user: null,
          };
        }
        return {
          success: true,
          user: sessionUser,
          message: parsed.message,
          fromSessionFallback: true,
        };
      }
      return { success: true, user: parsed.data?.user || sessionUser };
    } catch {
      return { success: true, user: sessionUser, fromSessionFallback: true };
    }
  } catch (err) {
    return { success: false, message: err?.message, user: null };
  }
}

// ── Courses CRUD (Instructor / Admin) ────────────────────────────────────────

export async function GetMyCoursesAction(scope = "all") {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Unauthorized", courses: [] };
    const res = await fetch(`${API_BASE}/my-courses?scope=${scope}`, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return { success: false, message: parsed.message, courses: [] };
    }
    return { success: true, courses: parsed.data?.courses || [] };
  } catch (err) {
    return { success: false, message: err?.message, courses: [] };
  }
}

export async function CreateCourseAction(payload) {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Please sign in first." };
    const res = await fetch(`${API_BASE}/courses`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return {
        success: false,
        message: parsed.message,
        errors: parsed.errors,
      };
    }
    revalidatePath("/");
    revalidatePath("/courses");
    revalidatePath("/dashboard/admin/courses");
    revalidatePath("/dashboard/instructor/courses");
    return {
      success: true,
      message: parsed.data?.message || "Course created.",
      course: parsed.data?.course,
    };
  } catch (err) {
    return { success: false, message: err?.message || "Request failed." };
  }
}

export async function UpdateCourseAction(courseId, payload) {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Please sign in first." };
    const res = await fetch(`${API_BASE}/courses/${courseId}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return {
        success: false,
        message: parsed.message,
        errors: parsed.errors,
      };
    }
    revalidatePath("/");
    revalidatePath("/courses");
    revalidatePath(`/courses/${courseId}`);
    revalidatePath("/dashboard/admin/courses");
    revalidatePath("/dashboard/instructor/courses");
    return {
      success: true,
      message: parsed.data?.message || "Course updated.",
      course: parsed.data?.course,
    };
  } catch (err) {
    return { success: false, message: err?.message || "Request failed." };
  }
}

export async function DeleteCourseAction(courseId) {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Please sign in first." };
    const res = await fetch(`${API_BASE}/courses/${courseId}`, {
      method: "DELETE",
      headers: { authorization: `Bearer ${token}` },
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return { success: false, message: parsed.message };
    }
    revalidatePath("/");
    revalidatePath("/courses");
    revalidatePath("/dashboard/admin/courses");
    revalidatePath("/dashboard/instructor/courses");
    return {
      success: true,
      message: parsed.data?.message || "Course deleted.",
    };
  } catch (err) {
    return { success: false, message: err?.message || "Request failed." };
  }
}

// ── Lectures CRUD (Instructor / Admin) ───────────────────────────────────────

export async function GetManagedLecturesAction(courseId = "all", search = "") {
  try {
    const { token } = await getAuthContext();
    if (!token)
      return { success: false, message: "Unauthorized", lectures: [] };
    const query = new URLSearchParams();
    if (courseId && courseId !== "all") query.set("courseId", courseId);
    if (search.trim()) query.set("search", search.trim());

    const res = await fetch(`${API_BASE}/lectures?${query.toString()}`, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return { success: false, message: parsed.message, lectures: [] };
    }
    return { success: true, lectures: parsed.data?.lectures || [] };
  } catch (err) {
    return { success: false, message: err?.message, lectures: [] };
  }
}

export async function CreateLectureAction(courseId, payload) {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Please sign in first." };
    const res = await fetch(`${API_BASE}/courses/${courseId}/lectures`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return {
        success: false,
        message: parsed.message,
        errors: parsed.errors,
      };
    }
    revalidatePath(`/courses/${courseId}`);
    revalidatePath("/dashboard/admin/lectures");
    revalidatePath("/dashboard/instructor/lectures");
    return {
      success: true,
      message: parsed.data?.message || "Lecture added.",
      lecture: parsed.data?.lecture,
    };
  } catch (err) {
    return { success: false, message: err?.message || "Request failed." };
  }
}

export async function UpdateLectureAction(lectureId, payload) {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Please sign in first." };
    const res = await fetch(`${API_BASE}/lectures/${lectureId}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return {
        success: false,
        message: parsed.message,
        errors: parsed.errors,
      };
    }
    if (payload.courseId) revalidatePath(`/courses/${payload.courseId}`);
    revalidatePath("/dashboard/admin/lectures");
    revalidatePath("/dashboard/instructor/lectures");
    return {
      success: true,
      message: parsed.data?.message || "Lecture updated.",
      lecture: parsed.data?.lecture,
    };
  } catch (err) {
    return { success: false, message: err?.message || "Request failed." };
  }
}

export async function DeleteLectureAction(lectureId) {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Please sign in first." };
    const res = await fetch(`${API_BASE}/lectures/${lectureId}`, {
      method: "DELETE",
      headers: { authorization: `Bearer ${token}` },
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return { success: false, message: parsed.message };
    }
    revalidatePath("/dashboard/admin/lectures");
    revalidatePath("/dashboard/instructor/lectures");
    return {
      success: true,
      message: parsed.data?.message || "Lecture deleted.",
    };
  } catch (err) {
    return { success: false, message: err?.message || "Request failed." };
  }
}

// ── Enrollments CRUD ─────────────────────────────────────────────────────────

export async function EnrollCourseAction(courseId, notes = "") {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Please sign in to enroll." };
    const res = await fetch(`${API_BASE}/enrollments`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ courseId, notes }),
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return { success: false, message: parsed.message };
    }
    revalidatePath(`/courses/${courseId}`);
    revalidatePath("/dashboard/student");
    revalidatePath("/dashboard/student/enrollments");
    return {
      success: true,
      message: parsed.data?.message || "Enrolled successfully.",
      enrollment: parsed.data?.enrollment,
    };
  } catch (err) {
    return { success: false, message: err?.message || "Request failed." };
  }
}

export async function CheckEnrollmentAction(courseId) {
  try {
    const { token } = await getAuthContext();
    if (!token) return { enrolled: false, enrollment: null };
    const res = await fetch(`${API_BASE}/enrollments/check/${courseId}`, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) return { enrolled: false, enrollment: null };
    return {
      enrolled: Boolean(parsed.data?.enrolled),
      enrollment: parsed.data?.enrollment || null,
    };
  } catch {
    return { enrolled: false, enrollment: null };
  }
}

export async function GetMyEnrollmentsAction() {
  try {
    const { token } = await getAuthContext();
    if (!token)
      return { success: false, message: "Unauthorized", enrollments: [] };
    const res = await fetch(`${API_BASE}/enrollments/my`, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return { success: false, message: parsed.message, enrollments: [] };
    }
    return { success: true, enrollments: parsed.data?.enrollments || [] };
  } catch (err) {
    return { success: false, message: err?.message, enrollments: [] };
  }
}

export async function GetInstructorEnrollmentsAction() {
  try {
    const { token } = await getAuthContext();
    if (!token)
      return { success: false, message: "Unauthorized", enrollments: [] };
    const res = await fetch(`${API_BASE}/enrollments/instructor`, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return { success: false, message: parsed.message, enrollments: [] };
    }
    return { success: true, enrollments: parsed.data?.enrollments || [] };
  } catch (err) {
    return { success: false, message: err?.message, enrollments: [] };
  }
}

export async function GetAllEnrollmentsAction(search = "", page = 1) {
  try {
    const { token } = await getAuthContext();
    if (!token)
      return {
        success: false,
        message: "Unauthorized",
        enrollments: [],
        pagination: { total: 0, page: 1, limit: 20, totalPages: 1 },
      };
    const query = new URLSearchParams({
      search,
      page: String(page),
      limit: "20",
    });
    const res = await fetch(`${API_BASE}/enrollments?${query.toString()}`, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return {
        success: false,
        message: parsed.message,
        enrollments: [],
        pagination: { total: 0, page: 1, limit: 20, totalPages: 1 },
      };
    }
    return {
      success: true,
      enrollments: parsed.data?.enrollments || [],
      pagination: parsed.data?.pagination,
    };
  } catch (err) {
    return {
      success: false,
      message: err?.message,
      enrollments: [],
      pagination: { total: 0, page: 1, limit: 20, totalPages: 1 },
    };
  }
}

export async function UpdateEnrollmentAction(enrollmentId, payload) {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Please sign in first." };
    const res = await fetch(`${API_BASE}/enrollments/${enrollmentId}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return { success: false, message: parsed.message };
    }
    revalidatePath("/dashboard/student");
    revalidatePath("/dashboard/student/enrollments");
    return {
      success: true,
      message: parsed.data?.message || "Enrollment updated.",
      enrollment: parsed.data?.enrollment,
    };
  } catch (err) {
    return { success: false, message: err?.message || "Request failed." };
  }
}

export async function DeleteEnrollmentAction(enrollmentId) {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Please sign in first." };
    const res = await fetch(`${API_BASE}/enrollments/${enrollmentId}`, {
      method: "DELETE",
      headers: { authorization: `Bearer ${token}` },
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return { success: false, message: parsed.message };
    }
    revalidatePath("/dashboard/student");
    revalidatePath("/dashboard/student/enrollments");
    revalidatePath("/dashboard/admin/enrollments");
    return {
      success: true,
      message: parsed.data?.message || "Enrollment removed.",
    };
  } catch (err) {
    return { success: false, message: err?.message || "Request failed." };
  }
}

// ── Admin User Management ────────────────────────────────────────────────────

export async function GetAdminUsersAction(params = {}) {
  try {
    const { token } = await getAuthContext();
    if (!token) {
      return {
        success: false,
        message: "Unauthorized",
        users: [],
        pagination: { total: 0, page: 1, limit: 15, totalPages: 1 },
      };
    }
    const query = new URLSearchParams();
    if (params.search) query.set("search", params.search);
    if (params.role && params.role !== "all") query.set("role", params.role);
    if (params.status && params.status !== "all")
      query.set("status", params.status);
    query.set("page", String(params.page || 1));
    query.set("limit", String(params.limit || 15));

    const res = await fetch(`${API_BASE}/admin/users?${query.toString()}`, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return {
        success: false,
        message: parsed.message,
        users: [],
        pagination: { total: 0, page: 1, limit: 15, totalPages: 1 },
      };
    }
    return {
      success: true,
      users: parsed.data?.users || [],
      pagination: parsed.data?.pagination,
    };
  } catch (err) {
    return {
      success: false,
      message: err?.message,
      users: [],
      pagination: { total: 0, page: 1, limit: 15, totalPages: 1 },
    };
  }
}

export async function UpdateUserRoleAction(userId, role) {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Unauthorized" };
    const res = await fetch(`${API_BASE}/admin/users/${userId}/role`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ role }),
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return { success: false, message: parsed.message };
    }
    revalidatePath("/dashboard/admin/users");
    return {
      success: true,
      message: parsed.data?.message || "User role updated.",
      user: parsed.data?.user,
    };
  } catch (err) {
    return { success: false, message: err?.message || "Request failed." };
  }
}

export async function ToggleBlockUserAction(userId, isBlocked) {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Unauthorized" };
    const res = await fetch(`${API_BASE}/admin/users/${userId}/block`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ isBlocked }),
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) {
      return { success: false, message: parsed.message };
    }
    revalidatePath("/dashboard/admin/users");
    return {
      success: true,
      message: parsed.data?.message || "User status updated.",
      user: parsed.data?.user,
    };
  } catch (err) {
    return { success: false, message: err?.message || "Request failed." };
  }
}

// ── Dashboard Stats ──────────────────────────────────────────────────────────

export async function GetAdminStatsAction() {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Unauthorized" };
    const res = await fetch(`${API_BASE}/stats/admin`, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) return { success: false, message: parsed.message };
    return { success: true, ...parsed.data };
  } catch (err) {
    return { success: false, message: err?.message };
  }
}

export async function GetInstructorStatsAction() {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Unauthorized" };
    const res = await fetch(`${API_BASE}/stats/instructor`, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) return { success: false, message: parsed.message };
    return { success: true, ...parsed.data };
  } catch (err) {
    return { success: false, message: err?.message };
  }
}

export async function GetStudentStatsAction() {
  try {
    const { token } = await getAuthContext();
    if (!token) return { success: false, message: "Unauthorized" };
    const res = await fetch(`${API_BASE}/stats/student`, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const parsed = await parseResponse(res);
    if (!parsed.ok) return { success: false, message: parsed.message };
    return { success: true, ...parsed.data };
  } catch (err) {
    return { success: false, message: err?.message };
  }
}
