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

