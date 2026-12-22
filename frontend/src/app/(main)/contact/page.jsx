"use client";

import { useState } from "react";
import { toast } from "@heroui/react";
import {
  HiChatBubbleBottomCenterText,
  HiEnvelope,
  HiMapPin,
  HiPaperAirplane,
  HiPhone,
} from "react-icons/hi2";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const handleSubmit = (event) => {
    event.preventDefault();
    toast.success("Thanks for reaching out! Inquiry form preview submitted.");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="container-custom grid gap-8 py-14 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#A8DF8E] bg-[#F0FFDF] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-emerald-900">
          <HiChatBubbleBottomCenterText className="h-4 w-4" /> Contact
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Get in touch with WH Academy
        </h1>
        <p className="text-sm leading-6 text-slate-600">
          Questions about courses, instructor access, or enrollment? Reach out
          using the details below.
        </p>

        <div className="card-surface space-y-4 p-5 text-sm text-slate-700">
          <p className="flex items-center gap-3">
            <HiEnvelope className="h-5 w-5 text-emerald-700" />
            support@whacademy.com
          </p>
          <p className="flex items-center gap-3">
            <HiPhone className="h-5 w-5 text-emerald-700" />
            +880 1700-000000
          </p>
          <p className="flex items-center gap-3">
            <HiMapPin className="h-5 w-5 text-emerald-700" />
            Dhaka, Bangladesh
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card-surface space-y-4 p-6 sm:p-8">
        <h2 className="text-xl font-extrabold text-slate-900">
          Send a Message
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="c-name" className="form-label">
              Name
            </label>
            <input
              id="c-name"
              required
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
            />
          </div>
          <div>
            <label htmlFor="c-email" className="form-label">
              Email
            </label>
            <input
              id="c-email"
              type="email"
              required
              className="form-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </div>
        </div>
        <div>
          <label htmlFor="c-message" className="form-label">
            Message
          </label>
          <textarea
            id="c-message"
            rows={5}
            required
            className="form-input resize-y"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Write your message..."
          />
        </div>
        <button type="submit" className="btn-primary text-sm">
          <HiPaperAirplane className="h-4 w-4" /> Send Message
        </button>
      </form>
    </div>
  );
}
