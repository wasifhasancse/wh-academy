"use server";

import { headers } from "next/headers";
import { auth } from "../auth";

const API_BASE =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";

export const payment = async (data) => {
  try {
    const reqHeaders = await headers();
    const tokenResult = await auth.api.getToken({ headers: reqHeaders });
    const token = tokenResult?.token;

    if (!token) {
      return {
        success: false,
        message: "Please sign in to confirm your payment.",
      };
    }

    const res = await fetch(`${API_BASE}/payment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
      cache: "no-store",
    });

    let resData = null;
    try {
      resData = await res.json();
    } catch {
      resData = null;
    }

    if (!res.ok) {
      return {
        success: false,
        message: resData?.message || "Failed to record payment.",
      };
    }

    return {
      success: true,
      message: resData?.message || "Payment recorded.",
      alreadyRecorded: Boolean(resData?.alreadyRecorded),
      enrollment: resData?.enrollment || null,
    };
  } catch (err) {
    return {
      success: false,
      message: err?.message || "Could not connect to payment server.",
    };
  }
};
