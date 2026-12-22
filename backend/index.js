const dns = require("node:dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const { createRemoteJWKSet, importJWK, jwtVerify } = require("jose-cjs");

const app = express();
const port = process.env.PORT || 5000;
const dbName = process.env.MONGODB_DB || "wh-academy";

const allowedOrigins = [
  process.env.NEXT_CLIENT_URL,
  "http://localhost:3000",
  "http://127.0.0.1:3000",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);
app.use(express.json({ limit: "2mb" }));

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("Missing MONGODB_URI environment variable.");
}

const client = new MongoClient(uri || "", {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

const ALLOWED_ROLES = ["student", "instructor", "admin"];
const ALLOWED_CATEGORIES = [
  "Web Development",
  "Backend & APIs",
  "Design",
  "Data Science",
  "Mobile Apps",
  "DevOps",
  "Business",
  "General",
];
const ALLOWED_LEVELS = ["Beginner", "Intermediate", "Advanced", "All Levels"];
const ALLOWED_ENROLLMENT_STATUS = ["active", "completed"];

let remoteJWKS = null;
if (process.env.NEXT_CLIENT_URL) {
  try {
    remoteJWKS = createRemoteJWKSet(
      new URL(`${process.env.NEXT_CLIENT_URL}/api/auth/jwks`),
    );
  } catch (err) {
    console.error("Invalid NEXT_CLIENT_URL for JWKS:", err.message);
  }
}

// ── Utility helpers ──────────────────────────────────────────────────────────

const isValidObjectId = (id) =>
  typeof id === "string" &&
  ObjectId.isValid(id) &&
  String(new ObjectId(id)) === id;

const isValidUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const sanitizeUser = (user) => {
  if (!user) return null;
  return {
    id: String(user._id),
    name: user.name || "Unnamed User",
    email: user.email || "",
    image: user.image || "",
    role: ALLOWED_ROLES.includes(user.role) ? user.role : "student",
    isBlocked: Boolean(user.isBlocked),
    emailVerified: Boolean(user.emailVerified),
    createdAt: user.createdAt || null,
  };
};

const serializeCourse = (course, extra = {}) => ({
  _id: String(course._id),
  id: String(course._id),
  title: course.title,
  description: course.description || "",
  price: Number(course.price || 0),
  category: course.category || "General",
  level: course.level || "All Levels",
  thumbnailUrl: course.thumbnailUrl || "",
  instructorId: course.instructorId || "",
  instructorName: course.instructorName || "WH Academy Instructor",
  instructorEmail: course.instructorEmail || "",
  createdAt: course.createdAt || null,
  updatedAt: course.updatedAt || null,
  ...extra,
});

const serializeLecture = (lecture, extra = {}) => ({
  _id: String(lecture._id),
  id: String(lecture._id),
  courseId: String(lecture.courseId),
  title: lecture.title,
  description: lecture.description || "",
  videoUrl: lecture.videoUrl || "",
  duration: lecture.duration || "",
  orderIndex: Number(lecture.orderIndex || 1),
  createdAt: lecture.createdAt || null,
  updatedAt: lecture.updatedAt || null,
  ...extra,
});

