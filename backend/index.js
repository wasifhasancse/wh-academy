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

