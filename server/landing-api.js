import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Datastore from "nedb-promises";

const app = express();
const PORT = Number(process.env.API_PORT || 3002);
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

app.use(cors());
app.use(express.json());

const usersDb = Datastore.create({ filename: "./data/users.db", autoload: true });
const leadsDb = Datastore.create({ filename: "./data/leads.db", autoload: true });

await usersDb.ensureIndex({ fieldName: "email", unique: true });

const adminExists = await usersDb.findOne({ email: "admin@landing.local" });
if (!adminExists) {
  const passwordHash = await bcrypt.hash("admin123", 10);
  await usersDb.insert({
    email: "admin@landing.local",
    passwordHash,
    role: "admin",
    createdAt: new Date().toISOString()
  });
}

function signToken(user) {
  return jwt.sign({ sub: user._id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: "12h"
  });
}

function auth(requiredRoles = []) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ error: "Missing token" });

    try {
      const payload = jwt.verify(token, JWT_SECRET);
      if (requiredRoles.length > 0 && !requiredRoles.includes(payload.role)) {
        return res.status(403).json({ error: "Forbidden" });
      }
      req.user = payload;
      return next();
    } catch {
      return res.status(401).json({ error: "Invalid token" });
    }
  };
}

app.get("/health", (_, res) => res.json({ ok: true }));

app.post("/auth/register", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) return res.status(400).json({ error: "email and password required" });

  const passwordHash = await bcrypt.hash(password, 10);
  try {
    const user = await usersDb.insert({
      email: String(email).toLowerCase(),
      passwordHash,
      role: "user",
      createdAt: new Date().toISOString()
    });
    return res.status(201).json({ token: signToken(user), role: user.role });
  } catch {
    return res.status(409).json({ error: "User already exists" });
  }
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = await usersDb.findOne({ email: String(email || "").toLowerCase() });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const valid = await bcrypt.compare(String(password || ""), user.passwordHash);
  if (!valid) return res.status(401).json({ error: "Invalid credentials" });

  return res.json({ token: signToken(user), role: user.role });
});

app.get("/auth/me", auth(["user", "admin"]), async (req, res) => {
  return res.json({ email: req.user.email, role: req.user.role });
});

app.post("/leads", async (req, res) => {
  const { name, email, message } = req.body ?? {};
  if (!name || !email) return res.status(400).json({ error: "name and email required" });
  const lead = await leadsDb.insert({
    name,
    email,
    message: message || "",
    createdAt: new Date().toISOString()
  });
  return res.status(201).json({ id: lead._id, status: "saved" });
});

app.get("/admin/leads", auth(["admin"]), async (_, res) => {
  const leads = await leadsDb.find({}).sort({ createdAt: -1 });
  return res.json({ total: leads.length, leads });
});

app.listen(PORT, () => {
  console.log(`[Landing API] running on port ${PORT}`);
});
