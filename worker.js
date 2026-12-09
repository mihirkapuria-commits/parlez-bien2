const SESSION_DAYS = 7;
const DEFAULT_TRIAL_MINUTES = 5;
let schemaReady;

async function ensureSchema(db) {
  if (!schemaReady) {
    schemaReady = db.batch([
      db.prepare(`CREATE TABLE IF NOT EXISTS students (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL COLLATE NOCASE UNIQUE,
        phone TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        password_salt TEXT NOT NULL,
        explanation_language TEXT NOT NULL DEFAULT 'English',
        objective TEXT NOT NULL DEFAULT 'general',
        proficiency TEXT NOT NULL DEFAULT 'A1',
        role TEXT NOT NULL DEFAULT 'student',
        created_at INTEGER NOT NULL,
        trial_started_at INTEGER,
        trial_duration_minutes INTEGER NOT NULL DEFAULT 5,
        trial_used INTEGER NOT NULL DEFAULT 0,
        paid_until INTEGER,
        is_active INTEGER NOT NULL DEFAULT 1
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        expires_at INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS app_settings (
        setting_key TEXT PRIMARY KEY,
        setting_value TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      )`),
      db.prepare(`INSERT OR IGNORE INTO app_settings (setting_key, setting_value, updated_at)
        VALUES ('trial_duration_minutes', '5', unixepoch())`)
    ]).catch((error) => {
      schemaReady = undefined;
      throw error;
    });
  }
  await schemaReady;
}

function json(data, status = 200, headers = {}) {
  return Response.json(data, { status, headers });
}

function bytesToHex(bytes) {
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
}

function randomToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

async function sha256(value) {
  return bytesToHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

async function hashPassword(password, saltHex) {
  const salt = Uint8Array.from(saltHex.match(/.{2}/g).map(v => parseInt(v, 16)));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 120000 }, key, 256);
  return bytesToHex(bits);
}

function cookieHeader(token, maxAge) {
  return `pb_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}

function readCookie(request, name) {
  const cookies = request.headers.get("Cookie") || "";
  const part = cookies.split(";").map(v => v.trim()).find(v => v.startsWith(name + "="));
  return part ? part.slice(name.length + 1) : null;
}

function publicUser(row, now) {
  const trialStart = row.trial_started_at || 0;
  const trialExpiry = trialStart + (row.trial_duration_minutes || DEFAULT_TRIAL_MINUTES) * 60000;
  const paidActive = !!row.paid_until && row.paid_until > now;
  const trialActive = !!row.trial_used && trialExpiry > now && !paidActive;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    explanationLanguage: row.explanation_language,
    objective: row.objective,
    proficiency: row.proficiency,
    role: row.role,
    subscription: {
      active: paidActive,
      expiryDate: row.paid_until ? new Date(row.paid_until).toISOString().slice(0, 10) : "",
      plan: paidActive ? "ParlezBien 3-Year Access" : (trialActive ? "Free Trial" : "Free Access"),
      trialActive,
      trialStartedAt: trialStart,
      trialDurationMinutes: row.trial_duration_minutes || DEFAULT_TRIAL_MINUTES
    },
    streak: 0,
    xp: 0,
    createdAt: new Date(row.created_at).toISOString().slice(0, 10)
  };
}

async function authHandler(request, env, path) {
  await ensureSchema(env.DB);
  const now = Date.now();

  if (path === "/api/auth/register" && request.method === "POST") {
    const body = await request.json().catch(() => null);
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const phone = String(body?.phone || "").trim();
    const password = String(body?.password || "");
    const language = String(body?.explanationLanguage || "English");
    const objective = String(body?.objective || "general");
    const languages = ["English", "Hindi", "Gujarati", "Marathi", "Tamil", "Kannada"];
    const objectives = ["conversational", "tef_canada", "tcf_canada", "general"];
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone || password.length < 8) {
      return json({ error: "Enter your name, a valid email, mobile number and a password of at least 8 characters." }, 400);
    }
    if (!languages.includes(language) || !objectives.includes(objective)) {
      return json({ error: "Please choose a valid explanation language and learning objective." }, 400);
    }
    const existing = await env.DB.prepare("SELECT id FROM students WHERE email = ?").bind(email).first();
    if (existing) return json({ error: "An account with this email already exists. Please sign in." }, 409);

    const setting = await env.DB.prepare("SELECT setting_value FROM app_settings WHERE setting_key = 'trial_duration_minutes'").first();
    const trialMinutes = Math.max(1, Math.min(60, Number(setting?.setting_value || DEFAULT_TRIAL_MINUTES)));
    const id = crypto.randomUUID();
    const salt = randomToken().slice(0, 32);
    const passwordHash = await hashPassword(password, salt);
    await env.DB.prepare(`INSERT INTO students
      (id, name, email, phone, password_hash, password_salt, explanation_language, objective, proficiency, role, created_at, trial_started_at, trial_duration_minutes, trial_used)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'A1', 'student', ?, ?, ?, 1)`)
      .bind(id, name, email, phone, passwordHash, salt, language, objective, now, now, trialMinutes).run();

    const token = randomToken();
    await env.DB.prepare("INSERT INTO sessions (token_hash, student_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
      .bind(await sha256(token), id, now + SESSION_DAYS * 86400000, now).run();
    const row = await env.DB.prepare("SELECT * FROM students WHERE id = ?").bind(id).first();
    return json({ user: publicUser(row, now) }, 201, { "Set-Cookie": cookieHeader(token, SESSION_DAYS * 86400) });
  }

  if (path === "/api/auth/login" && request.method === "POST") {
    const body = await request.json().catch(() => null);
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");
    if (!email || !password) return json({ error: "Enter your email and password." }, 400);
    const row = await env.DB.prepare("SELECT * FROM students WHERE email = ? AND is_active = 1").bind(email).first();
    if (!row) return json({ error: "Invalid email or password." }, 401);
    const candidate = await hashPassword(password, row.password_salt);
    if (candidate !== row.password_hash) return json({ error: "Invalid email or password." }, 401);
    const token = randomToken();
    await env.DB.prepare("INSERT INTO sessions (token_hash, student_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
      .bind(await sha256(token), row.id, now + SESSION_DAYS * 86400000, now).run();
    return json({ user: publicUser(row, now) }, 200, { "Set-Cookie": cookieHeader(token, SESSION_DAYS * 86400) });
  }

  if (path === "/api/auth/me" && request.method === "GET") {
    const token = readCookie(request, "pb_session");
    if (!token) return json({ user: null });
    const row = await env.DB.prepare(`SELECT s.* FROM students s
      JOIN sessions x ON x.student_id = s.id
      WHERE x.token_hash = ? AND x.expires_at > ? AND s.is_active = 1`)
      .bind(await sha256(token), now).first();
    return json({ user: row ? publicUser(row, now) : null });
  }

  if (path === "/api/auth/logout" && request.method === "POST") {
    const token = readCookie(request, "pb_session");
    if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
    return json({ ok: true }, 200, { "Set-Cookie": cookieHeader("", 0) });
  }

  return json({ error: "Not found" }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health" && request.method === "GET") {
      try {
        await ensureSchema(env.DB);
        const result = await env.DB.prepare("SELECT 1 AS ok").first();
        return json({ status: "ok", database: result?.ok === 1 ? "connected" : "unavailable" });
      } catch (error) {
        return json({ status: "error", database: "unavailable" }, 500);
      }
    }
    if (url.pathname === "/api/gemini") {\n      try { return await geminiHandler(request, env); }\n      catch (error) { return json({ error: "Gemini service is temporarily unavailable." }, 502); }\n    }\n    if (url.pathname.startsWith("/api/auth/")) {
      try {
        return await authHandler(request, env, url.pathname);
      } catch (error) {
        return json({ error: "A server error occurred. Please try again." }, 500);
      }
    }
    if (url.pathname.startsWith("/api/")) {
      return json({ error: "This API endpoint has not been implemented yet." }, 501);
    }
    return env.ASSETS.fetch(request);
  }
};
