import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getStripe } from "@/lib/stripe";
import { auth } from "@/lib/auth";

const API_BASE =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";

export async function POST(request) {
  try {
    const headersList = await headers();
    const origin =
      headersList.get("origin") ||
      process.env.BETTER_AUTH_URL ||
      "http://localhost:3000";

    const userSession = await auth.api.getSession({ headers: headersList });
    const user = userSession?.user;

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to proceed with payment." },
        { status: 401 },
      );
    }

    if (user.role === "instructor") {
      return NextResponse.json(
        { error: "Instructors cannot enroll in courses." },
        { status: 403 },
      );
    }

    const formData = await request.formData();
    const courseId = String(
      formData.get("courseId") || formData.get("productId") || "",
    ).trim();
    const notes = String(formData.get("notes") || "").trim().slice(0, 500);

    if (!courseId) {
      return NextResponse.json(
        { error: "Course ID is required." },
        { status: 400 },
      );
    }

    // Look up authoritative course price and title from backend
    const courseRes = await fetch(`${API_BASE}/courses/${courseId}`, {
      cache: "no-store",
    });
    if (!courseRes.ok) {
      return NextResponse.json(
        { error: "Course not found." },
        { status: 404 },
      );
    }
    const { course } = await courseRes.json();
    if (!course) {
      return NextResponse.json(
        { error: "Course not found." },
        { status: 404 },
      );
    }

    const unitAmount = Math.round(Number(course.price || 0) * 100);
    if (unitAmount <= 0) {
      return NextResponse.json(
        { error: "This course is free and does not require Stripe checkout." },
        { status: 400 },
      );
    }

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      customer_email: user.email,
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: unitAmount,
            product_data: {
              name: course.title,
              description: course.category || "WH Academy Course",
              ...(course.thumbnailUrl ? { images: [course.thumbnailUrl] } : {}),
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        courseId: course.id,
        courseTitle: course.title,
        price: String(course.price),
        userId: user.id,
        userEmail: user.email,
        notes,
      },
      mode: "payment",
      success_url: `${origin}/checkout/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/${course.id}`,
    });

    return NextResponse.redirect(session.url, 303);
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to create Stripe checkout session." },
      { status: err.statusCode || 500 },
    );
  }
}
