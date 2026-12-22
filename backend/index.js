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

const verifyAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Forbidden: Administrator access required" });
  }
  return next();
};

const verifyInstructorOrAdmin = (req, res, next) => {
  if (
    !req.user ||
    (req.user.role !== "instructor" && req.user.role !== "admin")
  ) {
    return res
      .status(403)
      .json({ message: "Forbidden: Instructor or Admin access required" });
  }
  return next();
};

const getCourseCountsMap = async (courseIds) => {
  const stringIds = courseIds.map(String);
  if (stringIds.length === 0) {
    return { lectureCounts: new Map(), enrollmentCounts: new Map() };
  }

  const [lectureAgg, enrollmentAgg] = await Promise.all([
    lecturesCollection
      .aggregate([
        { $match: { courseId: { $in: stringIds } } },
        { $group: { _id: "$courseId", count: { $sum: 1 } } },
      ])
      .toArray(),
    enrollmentsCollection
      .aggregate([
        { $match: { courseId: { $in: stringIds } } },
        { $group: { _id: "$courseId", count: { $sum: 1 } } },
      ])
      .toArray(),
  ]);

  const lectureCounts = new Map(
    lectureAgg.map((item) => [String(item._id), item.count]),
  );
  const enrollmentCounts = new Map(
    enrollmentAgg.map((item) => [String(item._id), item.count]),
  );
  return { lectureCounts, enrollmentCounts };
};

// ── Route registration ───────────────────────────────────────────────────────

let initPromise = null;
const ensureInitialized = async () => {
  if (!initPromise) {
    initPromise = (async () => {
      database = client.db(dbName);
      usersCollection = database.collection("user");
      jwksCollection = database.collection("jwks");
      coursesCollection = database.collection("courses");
      lecturesCollection = database.collection("lectures");
      enrollmentsCollection = database.collection("enrollments");
    })();
  }
  return initPromise;
};

app.use(async (req, res, next) => {
  try {
    await ensureInitialized();
    return next();
  } catch (err) {
    console.error("Database initialization failed:", err);
    return res.status(500).json({ message: "Database connection failed" });
  }
});

app.get("/", (req, res) => {
  res.json({ message: "Welcome to WH Academy Server!", status: "ok" });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", database: dbName });
});

app.get("/me", verifyToken, (req, res) => {
  res.json({ user: req.user });
});

// ── Courses (Public + Instructor/Admin CRUD) ─────────────────────────────────

app.get("/courses/trending", async (req, res) => {
  try {
    const rawCourses = await coursesCollection
      .find({})
      .sort({ createdAt: -1 })
      .limit(6)
      .toArray();
    const { lectureCounts, enrollmentCounts } = await getCourseCountsMap(
      rawCourses.map((c) => c._id),
    );
    const courses = rawCourses.map((course) =>
      serializeCourse(course, {
        lectureCount: lectureCounts.get(String(course._id)) || 0,
        enrollmentCount: enrollmentCounts.get(String(course._id)) || 0,
      }),
    );
    res.json({ courses });
  } catch (err) {
    console.error("GET /courses/trending error:", err);
    res.status(500).json({ message: "Failed to load trending courses." });
  }
});

app.get("/courses", async (req, res) => {
  try {
    const {
      search = "",
      category = "",
      price = "all",
      level = "",
      sort = "newest",
      page = "1",
      limit = "9",
    } = req.query;

    const filter = {};
    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      const rx = { $regex: escapeRegex(trimmedSearch), $options: "i" };
      filter.$or = [{ title: rx }, { description: rx }, { category: rx }];
    }

    const trimmedCategory = String(category).trim();
    if (trimmedCategory && trimmedCategory !== "all") {
      filter.category = trimmedCategory;
    }

    const trimmedLevel = String(level).trim();
    if (trimmedLevel && trimmedLevel !== "all") {
      filter.level = trimmedLevel;
    }

    if (price === "free") {
      filter.price = 0;
    } else if (price === "paid") {
      filter.price = { $gt: 0 };
    }

    let sortSpec = { createdAt: -1 };
    if (sort === "oldest") sortSpec = { createdAt: 1 };
    else if (sort === "price-asc") sortSpec = { price: 1, createdAt: -1 };
    else if (sort === "price-desc") sortSpec = { price: -1, createdAt: -1 };
    else if (sort === "title-asc") sortSpec = { title: 1 };

    const safePage = Math.max(1, parseInt(String(page), 10) || 1);
    const safeLimit = Math.min(
      50,
      Math.max(1, parseInt(String(limit), 10) || 9),
    );
    const skip = (safePage - 1) * safeLimit;

    const [total, rawCourses] = await Promise.all([
      coursesCollection.countDocuments(filter),
      coursesCollection
        .find(filter)
        .sort(sortSpec)
        .skip(skip)
        .limit(safeLimit)
        .toArray(),
    ]);

    const { lectureCounts, enrollmentCounts } = await getCourseCountsMap(
      rawCourses.map((c) => c._id),
    );

    const courses = rawCourses.map((course) =>
      serializeCourse(course, {
        lectureCount: lectureCounts.get(String(course._id)) || 0,
        enrollmentCount: enrollmentCounts.get(String(course._id)) || 0,
      }),
    );

    const totalPages = Math.max(1, Math.ceil(total / safeLimit));

    res.json({
      courses,
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages,
      },
      categories: ALLOWED_CATEGORIES,
    });
  } catch (err) {
    console.error("GET /courses error:", err);
    res.status(500).json({ message: "Failed to load courses." });
  }
});

app.get("/my-courses", verifyToken, verifyInstructorOrAdmin, async (req, res) => {
  try {
    const filter =
      req.user.role === "admin" && req.query.scope !== "mine"
        ? {}
        : { instructorId: req.user.id };

    const rawCourses = await coursesCollection
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();
    const { lectureCounts, enrollmentCounts } = await getCourseCountsMap(
      rawCourses.map((c) => c._id),
    );
    const courses = rawCourses.map((course) =>
      serializeCourse(course, {
        lectureCount: lectureCounts.get(String(course._id)) || 0,
        enrollmentCount: enrollmentCounts.get(String(course._id)) || 0,
      }),
    );
    res.json({ courses });
  } catch (err) {
    console.error("GET /my-courses error:", err);
    res.status(500).json({ message: "Failed to load your courses." });
  }
});

app.get("/courses/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid course ID." });
    }
    const course = await coursesCollection.findOne({ _id: new ObjectId(id) });
    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }
    const [lectureCount, enrollmentCount] = await Promise.all([
      lecturesCollection.countDocuments({ courseId: String(course._id) }),
      enrollmentsCollection.countDocuments({ courseId: String(course._id) }),
    ]);
    res.json({
      course: serializeCourse(course, { lectureCount, enrollmentCount }),
    });
  } catch (err) {
    console.error("GET /courses/:id error:", err);
    res.status(500).json({ message: "Failed to load course." });
  }
});

app.post("/courses", verifyToken, verifyInstructorOrAdmin, async (req, res) => {
  try {
    const { errors, data } = validateCoursePayload(req.body || {}, false);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const now = new Date().toISOString();
    const doc = {
      ...data,
      instructorId: req.user.id,
      instructorName: req.user.name,
      instructorEmail: req.user.email,
      createdAt: now,
      updatedAt: now,
    };

    const result = await coursesCollection.insertOne(doc);
    res.status(201).json({
      message: "Course created successfully.",
      insertedId: String(result.insertedId),
      course: serializeCourse(
        { ...doc, _id: result.insertedId },
        { lectureCount: 0, enrollmentCount: 0 },
      ),
    });
  } catch (err) {
    console.error("POST /courses error:", err);
    res.status(500).json({ message: "Failed to create course." });
  }
});

app.patch("/courses/:id", verifyToken, verifyInstructorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid course ID." });
    }

    const existing = await coursesCollection.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return res.status(404).json({ message: "Course not found." });
    }

    if (
      req.user.role !== "admin" &&
      String(existing.instructorId) !== req.user.id
    ) {
      return res
        .status(403)
        .json({ message: "Forbidden: You can only edit your own courses." });
    }

    const { errors, data } = validateCoursePayload(req.body || {}, true);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Validation failed", errors });
    }
    if (Object.keys(data).length === 0) {
      return res.status(400).json({ message: "No valid fields to update." });
    }

    data.updatedAt = new Date().toISOString();
    await coursesCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: data },
    );

    const updated = await coursesCollection.findOne({ _id: new ObjectId(id) });
    const [lectureCount, enrollmentCount] = await Promise.all([
      lecturesCollection.countDocuments({ courseId: id }),
      enrollmentsCollection.countDocuments({ courseId: id }),
    ]);

    res.json({
      message: "Course updated successfully.",
      course: serializeCourse(updated, { lectureCount, enrollmentCount }),
    });
  } catch (err) {
    console.error("PATCH /courses/:id error:", err);
    res.status(500).json({ message: "Failed to update course." });
  }
});

app.delete("/courses/:id", verifyToken, verifyInstructorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid course ID." });
    }

    const existing = await coursesCollection.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return res.status(404).json({ message: "Course not found." });
    }

    if (
      req.user.role !== "admin" &&
      String(existing.instructorId) !== req.user.id
    ) {
      return res
        .status(403)
        .json({ message: "Forbidden: You can only delete your own courses." });
    }

    await Promise.all([
      lecturesCollection.deleteMany({ courseId: id }),
      enrollmentsCollection.deleteMany({ courseId: id }),
      coursesCollection.deleteOne({ _id: new ObjectId(id) }),
    ]);

    res.json({
      message: "Course and associated lectures deleted successfully.",
      deletedCount: 1,
    });
  } catch (err) {
    console.error("DELETE /courses/:id error:", err);
    res.status(500).json({ message: "Failed to delete course." });
  }
});

// ── Lectures (Public read + Instructor/Admin CRUD with ownership) ────────────

app.get("/courses/:courseId/lectures", async (req, res) => {
  try {
    const { courseId } = req.params;
    if (!isValidObjectId(courseId)) {
      return res.status(400).json({ message: "Invalid course ID." });
    }
    const rawLectures = await lecturesCollection
      .find({ courseId })
      .sort({ orderIndex: 1, createdAt: 1 })
      .toArray();
    res.json({
      lectures: rawLectures.map((lecture) => serializeLecture(lecture)),
    });
  } catch (err) {
    console.error("GET /courses/:courseId/lectures error:", err);
    res.status(500).json({ message: "Failed to load lectures." });
  }
});

app.get("/lectures", verifyToken, verifyInstructorOrAdmin, async (req, res) => {
  try {
    const { courseId = "", search = "" } = req.query;

    const courseFilter =
      req.user.role === "admin" ? {} : { instructorId: req.user.id };
    const accessibleCourses = await coursesCollection
      .find(courseFilter)
      .toArray();
    const courseMap = new Map(
      accessibleCourses.map((c) => [String(c._id), c]),
    );
    const accessibleIds = Array.from(courseMap.keys());

    if (accessibleIds.length === 0) {
      return res.json({ lectures: [] });
    }

    const lectureFilter = { courseId: { $in: accessibleIds } };
    if (courseId && courseId !== "all") {
      if (!accessibleIds.includes(String(courseId))) {
        return res.json({ lectures: [] });
      }
      lectureFilter.courseId = String(courseId);
    }

    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      const rx = { $regex: escapeRegex(trimmedSearch), $options: "i" };
      lectureFilter.$or = [{ title: rx }, { description: rx }];
    }

    const rawLectures = await lecturesCollection
      .find(lectureFilter)
      .sort({ courseId: 1, orderIndex: 1, createdAt: 1 })
      .toArray();

    const lectures = rawLectures.map((lecture) => {
      const parent = courseMap.get(String(lecture.courseId));
      return serializeLecture(lecture, {
        courseTitle: parent?.title || "Unknown Course",
      });
    });

    res.json({ lectures });
  } catch (err) {
    console.error("GET /lectures error:", err);
    res.status(500).json({ message: "Failed to load lectures." });
  }
});

app.get("/lectures/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid lecture ID." });
    }
    const lecture = await lecturesCollection.findOne({ _id: new ObjectId(id) });
    if (!lecture) {
      return res.status(404).json({ message: "Lecture not found." });
    }
    res.json({ lecture: serializeLecture(lecture) });
  } catch (err) {
    console.error("GET /lectures/:id error:", err);
    res.status(500).json({ message: "Failed to load lecture." });
  }
});

app.post(
  "/courses/:courseId/lectures",
  verifyToken,
  verifyInstructorOrAdmin,
  async (req, res) => {
    try {
      const { courseId } = req.params;
      if (!isValidObjectId(courseId)) {
        return res.status(400).json({ message: "Invalid course ID." });
      }

      const course = await coursesCollection.findOne({
        _id: new ObjectId(courseId),
      });
      if (!course) {
        return res.status(404).json({ message: "Associated course not found." });
      }

      if (
        req.user.role !== "admin" &&
        String(course.instructorId) !== req.user.id
      ) {
        return res.status(403).json({
          message: "Forbidden: You can only add lectures to your own courses.",
        });
      }

      const { errors, data } = validateLecturePayload(req.body || {}, false);
      if (Object.keys(errors).length > 0) {
        return res.status(400).json({ message: "Validation failed", errors });
      }

      const now = new Date().toISOString();
      const doc = {
        ...data,
        courseId,
        createdBy: req.user.id,
        createdAt: now,
        updatedAt: now,
      };
      const result = await lecturesCollection.insertOne(doc);

      res.status(201).json({
        message: "Lecture created successfully.",
        insertedId: String(result.insertedId),
        lecture: serializeLecture(
          { ...doc, _id: result.insertedId },
          { courseTitle: course.title },
        ),
      });
    } catch (err) {
      console.error("POST /courses/:courseId/lectures error:", err);
      res.status(500).json({ message: "Failed to create lecture." });
    }
  },
);

app.patch(
  "/lectures/:id",
  verifyToken,
  verifyInstructorOrAdmin,
  async (req, res) => {
    try {
      const { id } = req.params;
      if (!isValidObjectId(id)) {
        return res.status(400).json({ message: "Invalid lecture ID." });
      }

      const existing = await lecturesCollection.findOne({
        _id: new ObjectId(id),
      });
      if (!existing) {
        return res.status(404).json({ message: "Lecture not found." });
      }

      const parentCourse = isValidObjectId(existing.courseId)
        ? await coursesCollection.findOne({
            _id: new ObjectId(existing.courseId),
          })
        : null;

      if (
        req.user.role !== "admin" &&
        (!parentCourse || String(parentCourse.instructorId) !== req.user.id)
      ) {
        return res.status(403).json({
          message: "Forbidden: You can only edit lectures in your own courses.",
        });
      }

      const { errors, data } = validateLecturePayload(req.body || {}, true);
      if (Object.keys(errors).length > 0) {
        return res.status(400).json({ message: "Validation failed", errors });
      }

      if (
        req.body.courseId &&
        String(req.body.courseId) !== String(existing.courseId)
      ) {
        const nextCourseId = String(req.body.courseId);
        if (!isValidObjectId(nextCourseId)) {
          return res.status(400).json({ message: "Invalid target course ID." });
        }
        const nextCourse = await coursesCollection.findOne({
          _id: new ObjectId(nextCourseId),
        });
        if (!nextCourse) {
          return res.status(404).json({ message: "Target course not found." });
        }
        if (
          req.user.role !== "admin" &&
          String(nextCourse.instructorId) !== req.user.id
        ) {
          return res.status(403).json({
            message: "Forbidden: Cannot move lecture to another instructor's course.",
          });
        }
        data.courseId = nextCourseId;
      }

      if (Object.keys(data).length === 0) {
        return res.status(400).json({ message: "No valid fields to update." });
      }

      data.updatedAt = new Date().toISOString();
      await lecturesCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: data },
      );

      const updated = await lecturesCollection.findOne({
        _id: new ObjectId(id),
      });
      res.json({
        message: "Lecture updated successfully.",
        lecture: serializeLecture(updated),
      });
    } catch (err) {
      console.error("PATCH /lectures/:id error:", err);
      res.status(500).json({ message: "Failed to update lecture." });
    }
  },
);

app.delete(
  "/lectures/:id",
  verifyToken,
  verifyInstructorOrAdmin,
  async (req, res) => {
    try {
      const { id } = req.params;
      if (!isValidObjectId(id)) {
        return res.status(400).json({ message: "Invalid lecture ID." });
      }

      const existing = await lecturesCollection.findOne({
        _id: new ObjectId(id),
      });
      if (!existing) {
        return res.status(404).json({ message: "Lecture not found." });
      }

      const parentCourse = isValidObjectId(existing.courseId)
        ? await coursesCollection.findOne({
            _id: new ObjectId(existing.courseId),
          })
        : null;

      if (
        req.user.role !== "admin" &&
        (!parentCourse || String(parentCourse.instructorId) !== req.user.id)
      ) {
        return res.status(403).json({
          message:
            "Forbidden: You can only delete lectures in your own courses.",
        });
      }

      await lecturesCollection.deleteOne({ _id: new ObjectId(id) });
      res.json({ message: "Lecture deleted successfully.", deletedCount: 1 });
    } catch (err) {
      console.error("DELETE /lectures/:id error:", err);
      res.status(500).json({ message: "Failed to delete lecture." });
    }
  },
);

// ── Enrollments Payment ──────────────────────────────────────────────────────

app.post("/payment", verifyToken, async (req, res) => {
  try {
    if (req.user.role === "instructor") {
      return res.status(403).json({
        message: "Instructors cannot enroll in courses. Use a student account.",
      });
    }

    const { sessionId, courseId, amountPaid, notes = "" } = req.body || {};
    const safeSessionId = typeof sessionId === "string" ? sessionId.trim() : "";
    const safeCourseId = String(courseId || "").trim();

    if (!safeSessionId || !safeSessionId.startsWith("cs_")) {
      return res.status(400).json({ message: "A valid Stripe sessionId is required." });
    }
    if (!isValidObjectId(safeCourseId)) {
      return res.status(400).json({ message: "A valid courseId is required." });
    }

    // Idempotent check by Stripe session ID
    const existingBySession = await enrollmentsCollection.findOne({
      stripeSessionId: safeSessionId,
    });
    if (existingBySession) {
      return res.json({
        message: "Payment already recorded.",
        alreadyRecorded: true,
        enrollment: {
          ...existingBySession,
          _id: String(existingBySession._id),
          id: String(existingBySession._id),
        },
      });
    }

    const course = await coursesCollection.findOne({
      _id: new ObjectId(safeCourseId),
    });
    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    // If student already had an enrollment record for this course, mark it paid
    const existingEnrollment = await enrollmentsCollection.findOne({
      courseId: safeCourseId,
      studentId: req.user.id,
    });

    const verifiedAmount =
      Number.isFinite(Number(amountPaid)) && Number(amountPaid) >= 0
        ? Math.round(Number(amountPaid) * 100) / 100
        : Number(course.price || 0);

    if (existingEnrollment) {
      await enrollmentsCollection.updateOne(
        { _id: existingEnrollment._id },
        {
          $set: {
            stripeSessionId: safeSessionId,
            pricePaid: verifiedAmount,
            paymentStatus: "paid",
            status: existingEnrollment.status || "active",
            updatedAt: new Date().toISOString(),
          },
        },
      );
      const updated = await enrollmentsCollection.findOne({
        _id: existingEnrollment._id,
      });
      return res.json({
        message: "Payment recorded and enrollment updated.",
        alreadyRecorded: false,
        enrollment: {
          ...updated,
          _id: String(updated._id),
          id: String(updated._id),
        },
      });
    }

    const safeNotes = typeof notes === "string" ? notes.trim().slice(0, 500) : "";
    const doc = {
      courseId: safeCourseId,
      courseTitle: course.title,
      instructorId: String(course.instructorId || ""),
      studentId: req.user.id,
      studentName: req.user.name,
      studentEmail: req.user.email,
      pricePaid: verifiedAmount,
      paymentStatus: "paid",
      stripeSessionId: safeSessionId,
      status: "active",
      notes: safeNotes,
      enrolledAt: new Date().toISOString(),
    };

    const result = await enrollmentsCollection.insertOne(doc);
    return res.status(201).json({
      message: "Payment successful! Enrollment confirmed.",
      alreadyRecorded: false,
      enrollment: {
        ...doc,
        _id: String(result.insertedId),
        id: String(result.insertedId),
      },
    });
  } catch (err) {
    console.error("POST /payment error:", err);
    return res.status(500).json({ message: "Failed to record payment." });
  }
});

// ── Enrollments CRUD ─────────────────────────────────────────────────────────

app.get("/enrollments/my", verifyToken, async (req, res) => {
  try {
    const rawEnrollments = await enrollmentsCollection
      .find({ studentId: req.user.id })
      .sort({ enrolledAt: -1 })
      .toArray();

    const courseIds = rawEnrollments
      .map((e) => e.courseId)
      .filter((id) => isValidObjectId(id));

    const courses =
      courseIds.length > 0
        ? await coursesCollection
            .find({ _id: { $in: courseIds.map((id) => new ObjectId(id)) } })
            .toArray()
        : [];
    const courseMap = new Map(courses.map((c) => [String(c._id), c]));
    const { lectureCounts } = await getCourseCountsMap(courseIds);

    const enrollments = rawEnrollments.map((enrollment) => {
      const course = courseMap.get(String(enrollment.courseId));
      return {
        _id: String(enrollment._id),
        id: String(enrollment._id),
        courseId: String(enrollment.courseId),
        studentId: enrollment.studentId,
        studentName: enrollment.studentName,
        studentEmail: enrollment.studentEmail,
        pricePaid: Number(enrollment.pricePaid || 0),
        paymentStatus: enrollment.paymentStatus || "pending_stripe",
        status: enrollment.status || "active",
        notes: enrollment.notes || "",
        enrolledAt: enrollment.enrolledAt,
        course: course
          ? serializeCourse(course, {
              lectureCount: lectureCounts.get(String(course._id)) || 0,
            })
          : null,
      };
    });

    res.json({ enrollments });
  } catch (err) {
    console.error("GET /enrollments/my error:", err);
    res.status(500).json({ message: "Failed to load your enrollments." });
  }
});

app.get("/enrollments/check/:courseId", verifyToken, async (req, res) => {
  try {
    const { courseId } = req.params;
    if (!isValidObjectId(courseId)) {
      return res.status(400).json({ message: "Invalid course ID." });
    }
    const existing = await enrollmentsCollection.findOne({
      courseId,
      studentId: req.user.id,
    });
    res.json({
      enrolled: Boolean(existing),
      enrollment: existing
        ? {
            _id: String(existing._id),
            id: String(existing._id),
            status: existing.status,
            paymentStatus: existing.paymentStatus,
            enrolledAt: existing.enrolledAt,
          }
        : null,
    });
  } catch (err) {
    console.error("GET /enrollments/check/:courseId error:", err);
    res.status(500).json({ message: "Failed to check enrollment." });
  }
});

app.get(
  "/enrollments/instructor",
  verifyToken,
  verifyInstructorOrAdmin,
  async (req, res) => {
    try {
      const courseFilter =
        req.user.role === "admin" ? {} : { instructorId: req.user.id };
      const courses = await coursesCollection.find(courseFilter).toArray();
      const courseMap = new Map(courses.map((c) => [String(c._id), c]));
      const courseIds = Array.from(courseMap.keys());

      if (courseIds.length === 0) {
        return res.json({ enrollments: [] });
      }

      const rawEnrollments = await enrollmentsCollection
        .find({ courseId: { $in: courseIds } })
        .sort({ enrolledAt: -1 })
        .toArray();

      const enrollments = rawEnrollments.map((enrollment) => {
        const course = courseMap.get(String(enrollment.courseId));
        return {
          _id: String(enrollment._id),
          id: String(enrollment._id),
          courseId: String(enrollment.courseId),
          courseTitle: course?.title || enrollment.courseTitle || "Deleted Course",
          studentId: enrollment.studentId,
          studentName: enrollment.studentName,
          studentEmail: enrollment.studentEmail,
          pricePaid: Number(enrollment.pricePaid || 0),
          paymentStatus: enrollment.paymentStatus || "pending_stripe",
          status: enrollment.status || "active",
          notes: enrollment.notes || "",
          enrolledAt: enrollment.enrolledAt,
        };
      });

      res.json({ enrollments });
    } catch (err) {
      console.error("GET /enrollments/instructor error:", err);
      res.status(500).json({ message: "Failed to load enrolled students." });
    }
  },
);

app.get("/enrollments", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { search = "", page = "1", limit = "20" } = req.query;
    const filter = {};
    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      const rx = { $regex: escapeRegex(trimmedSearch), $options: "i" };
      filter.$or = [
        { studentName: rx },
        { studentEmail: rx },
        { courseTitle: rx },
      ];
    }

    const safePage = Math.max(1, parseInt(String(page), 10) || 1);
    const safeLimit = Math.min(
      50,
      Math.max(1, parseInt(String(limit), 10) || 20),
    );
    const skip = (safePage - 1) * safeLimit;

    const [total, rawEnrollments] = await Promise.all([
      enrollmentsCollection.countDocuments(filter),
      enrollmentsCollection
        .find(filter)
        .sort({ enrolledAt: -1 })
        .skip(skip)
        .limit(safeLimit)
        .toArray(),
    ]);

    const enrollments = rawEnrollments.map((enrollment) => ({
      _id: String(enrollment._id),
      id: String(enrollment._id),
      courseId: String(enrollment.courseId),
      courseTitle: enrollment.courseTitle || "Course",
      instructorId: enrollment.instructorId || "",
      studentId: enrollment.studentId,
      studentName: enrollment.studentName,
      studentEmail: enrollment.studentEmail,
      pricePaid: Number(enrollment.pricePaid || 0),
      paymentStatus: enrollment.paymentStatus || "pending_stripe",
      status: enrollment.status || "active",
      notes: enrollment.notes || "",
      enrolledAt: enrollment.enrolledAt,
    }));

    res.json({
      enrollments,
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
    });
  } catch (err) {
    console.error("GET /enrollments error:", err);
    res.status(500).json({ message: "Failed to load enrollments." });
  }
});

app.post("/enrollments", verifyToken, async (req, res) => {
  try {
    if (req.user.role === "instructor") {
      return res.status(403).json({
        message: "Instructors cannot enroll in courses. Use a student account.",
      });
    }

    const { courseId, notes = "" } = req.body || {};
    if (!isValidObjectId(String(courseId || ""))) {
      return res.status(400).json({ message: "A valid courseId is required." });
    }

    const safeCourseId = String(courseId);
    const course = await coursesCollection.findOne({
      _id: new ObjectId(safeCourseId),
    });
    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    const duplicate = await enrollmentsCollection.findOne({
      courseId: safeCourseId,
      studentId: req.user.id,
    });
    if (duplicate) {
      return res
        .status(409)
        .json({ message: "You are already enrolled in this course." });
    }

    // Authoritative server-side price lookup (never trust client price)
    const authoritativePrice = Number(course.price || 0);
    const safeNotes =
      typeof notes === "string" ? notes.trim().slice(0, 500) : "";

    const doc = {
      courseId: safeCourseId,
      courseTitle: course.title,
      instructorId: String(course.instructorId || ""),
      studentId: req.user.id,
      studentName: req.user.name,
      studentEmail: req.user.email,
      pricePaid: authoritativePrice,
      paymentStatus: authoritativePrice === 0 ? "free" : "pending_stripe",
      status: "active",
      notes: safeNotes,
      enrolledAt: new Date().toISOString(),
    };

    const result = await enrollmentsCollection.insertOne(doc);
    res.status(201).json({
      message: "Enrolled in course successfully.",
      insertedId: String(result.insertedId),
      enrollment: {
        ...doc,
        _id: String(result.insertedId),
        id: String(result.insertedId),
      },
    });
  } catch (err) {
    console.error("POST /enrollments error:", err);
    res.status(500).json({ message: "Failed to enroll in course." });
  }
});

app.patch("/enrollments/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid enrollment ID." });
    }

    const existing = await enrollmentsCollection.findOne({
      _id: new ObjectId(id),
    });
    if (!existing) {
      return res.status(404).json({ message: "Enrollment not found." });
    }

    if (
      req.user.role !== "admin" &&
      String(existing.studentId) !== req.user.id
    ) {
      return res
        .status(403)
        .json({ message: "Forbidden: You can only edit your own enrollments." });
    }

    const update = {};
    if (typeof req.body.notes === "string") {
      update.notes = req.body.notes.trim().slice(0, 500);
    }
    if (req.body.status !== undefined) {
      if (!ALLOWED_ENROLLMENT_STATUS.includes(req.body.status)) {
        return res.status(400).json({ message: "Invalid enrollment status." });
      }
      update.status = req.body.status;
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: "No valid fields to update." });
    }

    update.updatedAt = new Date().toISOString();
    await enrollmentsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: update },
    );

    const updated = await enrollmentsCollection.findOne({
      _id: new ObjectId(id),
    });
    res.json({
      message: "Enrollment updated successfully.",
      enrollment: {
        ...updated,
        _id: String(updated._id),
        id: String(updated._id),
      },
    });
  } catch (err) {
    console.error("PATCH /enrollments/:id error:", err);
    res.status(500).json({ message: "Failed to update enrollment." });
  }
});

app.delete("/enrollments/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid enrollment ID." });
    }

    const existing = await enrollmentsCollection.findOne({
      _id: new ObjectId(id),
    });
    if (!existing) {
      return res.status(404).json({ message: "Enrollment not found." });
    }

    if (
      req.user.role !== "admin" &&
      String(existing.studentId) !== req.user.id
    ) {
      return res.status(403).json({
        message: "Forbidden: You can only remove your own enrollments.",
      });
    }

    await enrollmentsCollection.deleteOne({ _id: new ObjectId(id) });
    res.json({ message: "Enrollment removed successfully.", deletedCount: 1 });
  } catch (err) {
    console.error("DELETE /enrollments/:id error:", err);
    res.status(500).json({ message: "Failed to remove enrollment." });
  }
});

// ── Admin User Management ────────────────────────────────────────────────────

app.get("/admin/users", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const {
      search = "",
      role = "all",
      status = "all",
      page = "1",
      limit = "15",
    } = req.query;

    const filter = {};
    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      const rx = { $regex: escapeRegex(trimmedSearch), $options: "i" };
      filter.$or = [{ name: rx }, { email: rx }];
    }

    if (role !== "all" && ALLOWED_ROLES.includes(String(role))) {
      if (role === "student") {
        filter.$and = [
          ...(filter.$and || []),
          {
            $or: [
              { role: "student" },
              { role: { $exists: false } },
              { role: null },
            ],
          },
        ];
      } else {
        filter.role = String(role);
      }
    }

    if (status === "blocked") {
      filter.isBlocked = true;
    } else if (status === "active") {
      filter.$and = [
        ...(filter.$and || []),
        {
          $or: [
            { isBlocked: false },
            { isBlocked: { $exists: false } },
            { isBlocked: null },
          ],
        },
      ];
    }

    const safePage = Math.max(1, parseInt(String(page), 10) || 1);
    const safeLimit = Math.min(
      50,
      Math.max(1, parseInt(String(limit), 10) || 15),
    );
    const skip = (safePage - 1) * safeLimit;

    const [total, rawUsers] = await Promise.all([
      usersCollection.countDocuments(filter),
      usersCollection
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit)
        .toArray(),
    ]);

    res.json({
      users: rawUsers.map(sanitizeUser),
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
    });
  } catch (err) {
    console.error("GET /admin/users error:", err);
    res.status(500).json({ message: "Failed to load users." });
  }
});

app.patch("/admin/users/:id/role", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body || {};

    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        message: "Invalid role. Allowed values: student, instructor, admin.",
      });
    }

    const target = await findUserByIdentifier(id, null);
    if (!target) {
      return res.status(404).json({ message: "User not found." });
    }

    if (String(target._id) === req.user.id && role !== "admin") {
      return res
        .status(400)
        .json({ message: "You cannot remove your own admin role." });
    }

    await usersCollection.updateOne(
      { _id: target._id },
      { $set: { role, updatedAt: new Date() } },
    );

    const updated = await usersCollection.findOne({ _id: target._id });
    res.json({
      message: `User role updated to ${role}.`,
      user: sanitizeUser(updated),
    });
  } catch (err) {
    console.error("PATCH /admin/users/:id/role error:", err);
    res.status(500).json({ message: "Failed to update user role." });
  }
});

app.patch(
  "/admin/users/:id/block",
  verifyToken,
  verifyAdmin,
  async (req, res) => {
    try {
      const { id } = req.params;
      const target = await findUserByIdentifier(id, null);
      if (!target) {
        return res.status(404).json({ message: "User not found." });
      }

      if (String(target._id) === req.user.id) {
        return res
          .status(400)
          .json({ message: "You cannot block your own account." });
      }

      const nextBlocked =
        typeof req.body?.isBlocked === "boolean"
          ? req.body.isBlocked
          : !Boolean(target.isBlocked);

      await usersCollection.updateOne(
        { _id: target._id },
        { $set: { isBlocked: nextBlocked, updatedAt: new Date() } },
      );

      const updated = await usersCollection.findOne({ _id: target._id });
      res.json({
        message: nextBlocked
          ? "User account blocked."
          : "User account unblocked.",
        user: sanitizeUser(updated),
      });
    } catch (err) {
      console.error("PATCH /admin/users/:id/block error:", err);
      res.status(500).json({ message: "Failed to update user status." });
    }
  },
);

// ── Role Dashboard Stats (Real MongoDB data) ─────────────────────────────────

app.get("/stats/admin", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const [
      allUsers,
      allCourses,
      lectureCount,
      allEnrollments,
    ] = await Promise.all([
      usersCollection.find({}).toArray(),
      coursesCollection.find({}).sort({ createdAt: -1 }).toArray(),
      lecturesCollection.countDocuments({}),
      enrollmentsCollection.find({}).sort({ enrolledAt: -1 }).toArray(),
    ]);

    const roleCounts = { student: 0, instructor: 0, admin: 0 };
    let blockedUsers = 0;
    for (const user of allUsers) {
      const role = ALLOWED_ROLES.includes(user.role) ? user.role : "student";
      roleCounts[role] += 1;
      if (user.isBlocked) blockedUsers += 1;
    }

    const totalRevenue = allEnrollments.reduce(
      (sum, item) => sum + Number(item.pricePaid || 0),
      0,
    );

    const categoryMap = new Map();
    for (const course of allCourses) {
      const cat = course.category || "General";
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
    }
    const coursesByCategory = Array.from(categoryMap.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);

    const recentCoursesRaw = allCourses.slice(0, 5);
    const { lectureCounts, enrollmentCounts } = await getCourseCountsMap(
      recentCoursesRaw.map((c) => c._id),
    );

    res.json({
      stats: {
        totalUsers: allUsers.length,
        blockedUsers,
        roleCounts,
        totalCourses: allCourses.length,
        freeCourses: allCourses.filter((c) => Number(c.price || 0) === 0).length,
        paidCourses: allCourses.filter((c) => Number(c.price || 0) > 0).length,
        totalLectures: lectureCount,
        totalEnrollments: allEnrollments.length,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
      },
      coursesByCategory,
      recentCourses: recentCoursesRaw.map((c) =>
        serializeCourse(c, {
          lectureCount: lectureCounts.get(String(c._id)) || 0,
          enrollmentCount: enrollmentCounts.get(String(c._id)) || 0,
        }),
      ),
      recentEnrollments: allEnrollments.slice(0, 5).map((e) => ({
        id: String(e._id),
        courseTitle: e.courseTitle || "Course",
        studentName: e.studentName,
        studentEmail: e.studentEmail,
        pricePaid: Number(e.pricePaid || 0),
        status: e.status || "active",
        enrolledAt: e.enrolledAt,
      })),
    });
  } catch (err) {
    console.error("GET /stats/admin error:", err);
    res.status(500).json({ message: "Failed to load admin statistics." });
  }
});

app.get(
  "/stats/instructor",
  verifyToken,
  verifyInstructorOrAdmin,
  async (req, res) => {
    try {
      const myCourses = await coursesCollection
        .find({ instructorId: req.user.id })
        .sort({ createdAt: -1 })
        .toArray();
      const courseIds = myCourses.map((c) => String(c._id));

      const [lectureCount, enrollments] = await Promise.all([
        courseIds.length > 0
          ? lecturesCollection.countDocuments({ courseId: { $in: courseIds } })
          : 0,
        courseIds.length > 0
          ? enrollmentsCollection
              .find({ courseId: { $in: courseIds } })
              .sort({ enrolledAt: -1 })
              .toArray()
          : [],
      ]);

      const { lectureCounts, enrollmentCounts } = await getCourseCountsMap(
        courseIds,
      );

      const totalRevenue = enrollments.reduce(
        (sum, e) => sum + Number(e.pricePaid || 0),
        0,
      );
      const uniqueStudents = new Set(enrollments.map((e) => e.studentId)).size;

      const enrollmentsByCourse = myCourses
        .map((c) => ({
          label: c.title.length > 26 ? `${c.title.slice(0, 26)}…` : c.title,
          value: enrollmentCounts.get(String(c._id)) || 0,
        }))
        .slice(0, 6);

      res.json({
        stats: {
          myCourses: myCourses.length,
          myLectures: lectureCount,
          totalEnrollments: enrollments.length,
          uniqueStudents,
          totalRevenue: Math.round(totalRevenue * 100) / 100,
        },
        enrollmentsByCourse,
        recentCourses: myCourses.slice(0, 5).map((c) =>
          serializeCourse(c, {
            lectureCount: lectureCounts.get(String(c._id)) || 0,
            enrollmentCount: enrollmentCounts.get(String(c._id)) || 0,
          }),
        ),
        recentEnrollments: enrollments.slice(0, 5).map((e) => ({
          id: String(e._id),
          courseTitle: e.courseTitle || "Course",
          studentName: e.studentName,
          studentEmail: e.studentEmail,
          pricePaid: Number(e.pricePaid || 0),
          enrolledAt: e.enrolledAt,
        })),
      });
    } catch (err) {
      console.error("GET /stats/instructor error:", err);
      res.status(500).json({ message: "Failed to load instructor statistics." });
    }
  },
);

app.get("/stats/student", verifyToken, async (req, res) => {
  try {
    const myEnrollments = await enrollmentsCollection
      .find({ studentId: req.user.id })
      .sort({ enrolledAt: -1 })
      .toArray();

    const courseIds = myEnrollments
      .map((e) => e.courseId)
      .filter((id) => isValidObjectId(id));

    const [courses, lectureCountsData] = await Promise.all([
      courseIds.length > 0
        ? coursesCollection
            .find({ _id: { $in: courseIds.map((id) => new ObjectId(id)) } })
            .toArray()
        : [],
      getCourseCountsMap(courseIds),
    ]);

    const courseMap = new Map(courses.map((c) => [String(c._id), c]));
    let totalLessons = 0;
    for (const id of courseIds) {
      totalLessons += lectureCountsData.lectureCounts.get(String(id)) || 0;
    }

    const totalSpent = myEnrollments.reduce(
      (sum, e) => sum + Number(e.pricePaid || 0),
      0,
    );
    const completedCourses = myEnrollments.filter(
      (e) => e.status === "completed",
    ).length;

    const categoryMap = new Map();
    for (const course of courses) {
      const cat = course.category || "General";
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
    }

    res.json({
      stats: {
        enrolledCourses: myEnrollments.length,
        completedCourses,
        totalLessons,
        totalSpent: Math.round(totalSpent * 100) / 100,
      },
      enrollmentsByCategory: Array.from(categoryMap.entries()).map(
        ([label, value]) => ({ label, value }),
      ),
      recentEnrollments: myEnrollments.slice(0, 6).map((e) => {
        const course = courseMap.get(String(e.courseId));
        return {
          id: String(e._id),
          courseId: String(e.courseId),
          courseTitle: course?.title || e.courseTitle || "Course",
          thumbnailUrl: course?.thumbnailUrl || "",
          pricePaid: Number(e.pricePaid || 0),
          status: e.status || "active",
          paymentStatus: e.paymentStatus || "pending_stripe",
          lectureCount:
            lectureCountsData.lectureCounts.get(String(e.courseId)) || 0,
          enrolledAt: e.enrolledAt,
        };
      }),
    });
  } catch (err) {
    console.error("GET /stats/student error:", err);
    res.status(500).json({ message: "Failed to load student statistics." });
  }
});

// ── Server startup ───────────────────────────────────────────────────────────

if (!process.env.VERCEL) {
  ensureInitialized()
    .then(() => {
      app.listen(port, () => {
        console.log(`WH Academy server listening on port ${port}`);
      });
    })
    .catch((err) => {
      console.error("Failed to start server:", err);
      process.exit(1);
    });
}

module.exports = app;
