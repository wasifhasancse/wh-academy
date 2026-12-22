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

const validateCoursePayload = (body, isPartial = false) => {
  const errors = {};
  const data = {};

  if (!isPartial || body.title !== undefined) {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) {
      errors.title = "Course title is required.";
    } else if (title.length < 3 || title.length > 160) {
      errors.title = "Title must be between 3 and 160 characters.";
    } else {
      data.title = title;
    }
  }

  if (!isPartial || body.description !== undefined) {
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    if (description.length > 3000) {
      errors.description = "Description cannot exceed 3000 characters.";
    } else {
      data.description = description;
    }
  }

  if (!isPartial || body.price !== undefined) {
    const parsedPrice = Number(body.price);
    if (
      body.price === "" ||
      body.price === null ||
      Number.isNaN(parsedPrice) ||
      !Number.isFinite(parsedPrice)
    ) {
      errors.price = "Please enter a valid numeric price.";
    } else if (parsedPrice < 0 || parsedPrice > 100000) {
      errors.price = "Price must be between 0 and 100000.";
    } else {
      data.price = Math.round(parsedPrice * 100) / 100;
    }
  }

  if (!isPartial || body.category !== undefined) {
    const category =
      typeof body.category === "string" && body.category.trim()
        ? body.category.trim()
        : "General";
    if (!ALLOWED_CATEGORIES.includes(category)) {
      errors.category = "Please select a valid category.";
    } else {
      data.category = category;
    }
  }

  if (!isPartial || body.level !== undefined) {
    const level =
      typeof body.level === "string" && body.level.trim()
        ? body.level.trim()
        : "All Levels";
    if (!ALLOWED_LEVELS.includes(level)) {
      errors.level = "Please select a valid difficulty level.";
    } else {
      data.level = level;
    }
  }

  if (!isPartial || body.thumbnailUrl !== undefined) {
    const thumbnailUrl =
      typeof body.thumbnailUrl === "string" ? body.thumbnailUrl.trim() : "";
    if (thumbnailUrl && !isValidUrl(thumbnailUrl)) {
      errors.thumbnailUrl = "Thumbnail URL must be a valid http(s) URL.";
    } else {
      data.thumbnailUrl = thumbnailUrl;
    }
  }

  return { errors, data };
};

const validateLecturePayload = (body, isPartial = false) => {
  const errors = {};
  const data = {};

  if (!isPartial || body.title !== undefined) {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) {
      errors.title = "Lecture title is required.";
    } else if (title.length < 2 || title.length > 180) {
      errors.title = "Lecture title must be between 2 and 180 characters.";
    } else {
      data.title = title;
    }
  }

  if (!isPartial || body.description !== undefined) {
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    if (description.length > 3000) {
      errors.description = "Description cannot exceed 3000 characters.";
    } else {
      data.description = description;
    }
  }

  if (!isPartial || body.videoUrl !== undefined) {
    const videoUrl =
      typeof body.videoUrl === "string" ? body.videoUrl.trim() : "";
    if (!videoUrl) {
      errors.videoUrl = "Video URL is required.";
    } else if (!isValidUrl(videoUrl)) {
      errors.videoUrl = "Video URL must be a valid http(s) URL.";
    } else {
      data.videoUrl = videoUrl;
    }
  }

  if (!isPartial || body.orderIndex !== undefined) {
    const parsedOrder = Number(body.orderIndex ?? 1);
    if (!Number.isInteger(parsedOrder) || parsedOrder < 1 || parsedOrder > 9999) {
      errors.orderIndex = "Order index must be a positive integer.";
    } else {
      data.orderIndex = parsedOrder;
    }
  }

  if (!isPartial || body.duration !== undefined) {
    const duration =
      typeof body.duration === "string" ? body.duration.trim() : "";
    if (duration.length > 40) {
      errors.duration = "Duration text is too long.";
    } else {
      data.duration = duration;
    }
  }

  return { errors, data };
};

// ── Database handles & auth middleware ───────────────────────────────────────

let database;
let usersCollection;
let jwksCollection;
let coursesCollection;
let lecturesCollection;
let enrollmentsCollection;

const verifyJwtWithDbFallback = async (token) => {
  // Tier 1: remote Better Auth JWKS endpoint
  if (remoteJWKS) {
    try {
      const verified = await jwtVerify(token, remoteJWKS);
      return verified.payload;
    } catch {
      // Fall through to shared MongoDB jwks collection
    }
  }

  // Tier 2: direct MongoDB jwks collection lookup
  const jwksDocs = await jwksCollection
    .find({})
    .sort({ createdAt: -1 })
    .toArray();
  for (const doc of jwksDocs) {
    if (!doc.publicKey) continue;
    try {
      const publicJwk =
        typeof doc.publicKey === "string"
          ? JSON.parse(doc.publicKey)
          : doc.publicKey;
      const key = await importJWK(publicJwk, publicJwk.alg || "EdDSA");
      const verified = await jwtVerify(token, key);
      return verified.payload;
    } catch {
      continue;
    }
  }

  throw new Error("Invalid or expired token");
};

const findUserByIdentifier = async (id, email) => {
  if (id) {
    if (isValidObjectId(id)) {
      const byObjectId = await usersCollection.findOne({ _id: new ObjectId(id) });
      if (byObjectId) return byObjectId;
    }
    const byStringId = await usersCollection.findOne({ _id: id });
    if (byStringId) return byStringId;
    const byIdField = await usersCollection.findOne({ id });
    if (byIdField) return byIdField;
  }
  if (email) {
    return usersCollection.findOne({ email });
  }
  return null;
};

const verifyToken = async (req, res, next) => {
  const authHeader = req?.headers?.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: Missing token" });
  }
  const token = authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "Unauthorized: Invalid header" });
  }

  try {
    const payload = await verifyJwtWithDbFallback(token);
    const tokenUserId = payload.sub || payload.id;
    const tokenEmail = payload.email;
    const dbUser = await findUserByIdentifier(tokenUserId, tokenEmail);

    if (!dbUser) {
      return res.status(401).json({ message: "Unauthorized: User not found" });
    }

    const sanitized = sanitizeUser(dbUser);
    if (sanitized.isBlocked) {
      return res
        .status(403)
        .json({ message: "Account is blocked. Contact an administrator." });
    }

    req.user = sanitized;
    return next();
  } catch (err) {
    return res
      .status(403)
      .json({ message: "Forbidden: Invalid or expired token" });
  }
};

