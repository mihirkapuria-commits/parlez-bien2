const SESSION_DAYS = 7;
const DEFAULT_TRIAL_MINUTES = 5;
let schemaReady;

async function ensureSchema(db) {
  if (!schemaReady) {
    schemaReady = (async () => {
      // Create all current tables, then migrate older versions in place.
      await db.batch([
        db.prepare(`CREATE TABLE IF NOT EXISTS students (
          id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL COLLATE NOCASE UNIQUE,
          phone TEXT NOT NULL, password_hash TEXT NOT NULL, password_salt TEXT NOT NULL,
          explanation_language TEXT NOT NULL DEFAULT 'English', objective TEXT NOT NULL DEFAULT 'general',
          proficiency TEXT NOT NULL DEFAULT 'A1', role TEXT NOT NULL DEFAULT 'student',
          created_at INTEGER NOT NULL, trial_started_at INTEGER,
          trial_duration_minutes INTEGER NOT NULL DEFAULT 5, trial_used INTEGER NOT NULL DEFAULT 0,
          paid_until INTEGER, is_active INTEGER NOT NULL DEFAULT 1
        )`),
        db.prepare(`CREATE TABLE IF NOT EXISTS sessions (
          token_hash TEXT PRIMARY KEY, student_id TEXT NOT NULL, expires_at INTEGER NOT NULL,
          created_at INTEGER NOT NULL, FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE
        )`),
        db.prepare(`CREATE TABLE IF NOT EXISTS app_settings (
          setting_key TEXT PRIMARY KEY, setting_value TEXT NOT NULL, updated_at INTEGER NOT NULL
        )`),
        db.prepare(`CREATE TABLE IF NOT EXISTS admin_activity (
          id TEXT PRIMARY KEY, actor_email TEXT NOT NULL, action TEXT NOT NULL,
          target_email TEXT, details TEXT, created_at INTEGER NOT NULL
        )`)
      ]);

      await db.prepare(`CREATE TABLE IF NOT EXISTS customer_history (
        id TEXT PRIMARY KEY, student_id TEXT NOT NULL, event_type TEXT NOT NULL,
        summary TEXT, metadata TEXT, created_at INTEGER NOT NULL,
        FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE
      )`).run();

      const migrations = [
        ["students", [
          ["name", "TEXT NOT NULL DEFAULT ''"], ["phone", "TEXT NOT NULL DEFAULT ''"],
          ["password_hash", "TEXT NOT NULL DEFAULT ''"], ["password_salt", "TEXT NOT NULL DEFAULT ''"],
          ["explanation_language", "TEXT NOT NULL DEFAULT 'English'"], ["objective", "TEXT NOT NULL DEFAULT 'general'"],
          ["proficiency", "TEXT NOT NULL DEFAULT 'A1'"], ["role", "TEXT NOT NULL DEFAULT 'student'"],
          ["created_at", "INTEGER NOT NULL DEFAULT 0"], ["trial_started_at", "INTEGER"],
          ["trial_duration_minutes", "INTEGER NOT NULL DEFAULT 5"], ["trial_used", "INTEGER NOT NULL DEFAULT 0"],
          ["paid_until", "INTEGER"], ["is_active", "INTEGER NOT NULL DEFAULT 1"]
        ]],
        ["sessions", [
          ["token_hash", "TEXT NOT NULL DEFAULT ''"], ["student_id", "TEXT NOT NULL DEFAULT ''"],
          ["expires_at", "INTEGER NOT NULL DEFAULT 0"], ["created_at", "INTEGER NOT NULL DEFAULT 0"]
        ]],
        ["app_settings", [
          ["setting_key", "TEXT NOT NULL DEFAULT ''"], ["setting_value", "TEXT NOT NULL DEFAULT ''"],
          ["updated_at", "INTEGER NOT NULL DEFAULT 0"]
        ]],
        ["admin_activity", [
          ["id", "TEXT NOT NULL DEFAULT ''"], ["actor_email", "TEXT NOT NULL DEFAULT ''"],
          ["action", "TEXT NOT NULL DEFAULT ''"], ["target_email", "TEXT"], ["details", "TEXT"],
          ["created_at", "INTEGER NOT NULL DEFAULT 0"]
        ]]
      ];

      for (const [table, columns] of migrations) {
        const info = await db.prepare(`PRAGMA table_info(${table})`).all();
        const existing = new Set((info.results || []).map(column => column.name));
        for (const [column, definition] of columns) {
          if (!existing.has(column)) {
            await db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`).run();
          }
        }
      }

      const studentInfo = await db.prepare("PRAGMA table_info(students)").all();
      const studentColumns = new Set((studentInfo.results || []).map(column => column.name));
      if (!studentColumns.has("id") || !studentColumns.has("email")) {
        throw new Error("The students table is missing required id/email columns; manual data-preserving repair is required.");
      }

      // First-time migration to the Unlimited Practice subscription model.
      // If no billing interval exists, replace the previous demonstration prices with the requested launch price.
      const billingIntervalExists = await db.prepare("SELECT setting_key FROM app_settings WHERE setting_key = 'billing_interval_unit'").first();
      if (!billingIntervalExists) {
        await db.batch([
          db.prepare("UPDATE app_settings SET setting_value = '3500', updated_at = unixepoch() WHERE setting_key = 'course_price'"),
          db.prepare("UPDATE app_settings SET setting_value = '3500', updated_at = unixepoch() WHERE setting_key = 'renewal_price'")
        ]);
      }
      await db.batch([
        db.prepare("INSERT OR IGNORE INTO app_settings (setting_key, setting_value, updated_at) VALUES ('trial_duration_minutes', '5', unixepoch())"),
        db.prepare("INSERT OR IGNORE INTO app_settings (setting_key, setting_value, updated_at) VALUES ('course_price', '3500', unixepoch())"),
        db.prepare("INSERT OR IGNORE INTO app_settings (setting_key, setting_value, updated_at) VALUES ('renewal_price', '3500', unixepoch())"),
        db.prepare("INSERT OR IGNORE INTO app_settings (setting_key, setting_value, updated_at) VALUES ('gst_rate', '18', unixepoch())"),
        db.prepare("INSERT OR IGNORE INTO app_settings (setting_key, setting_value, updated_at) VALUES ('billing_interval_unit', 'year', unixepoch())"),
        db.prepare("INSERT OR IGNORE INTO app_settings (setting_key, setting_value, updated_at) VALUES ('billing_interval_count', '1', unixepoch())"),
        db.prepare("INSERT OR IGNORE INTO app_settings (setting_key, setting_value, updated_at) VALUES ('billing_custom_days', '30', unixepoch())")
      ]);
    })().catch((error) => {
      schemaReady = undefined;
      console.error("ParlezBien database schema initialization failed:", error?.stack || error?.message || String(error));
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

function bytesToBase64Url(bytes) {
  const data = new Uint8Array(bytes);
  let binary = "";
  for (const byte of data) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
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
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 }, key, 256);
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

async function recordCustomerHistory(db, studentId, eventType, summary = "", metadata = null) {
  await db.prepare(`INSERT INTO customer_history (id, student_id, event_type, summary, metadata, created_at)
    VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(crypto.randomUUID(), studentId, eventType, String(summary || "").slice(0, 500),
      metadata ? JSON.stringify(metadata) : null, Date.now()).run();
}

async function recordAdminActivity(db, actorEmail, action, targetEmail = null, details = null) {
  await db.prepare(`INSERT INTO admin_activity (id, actor_email, action, target_email, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(crypto.randomUUID(), String(actorEmail).toLowerCase(), action, targetEmail ? String(targetEmail).toLowerCase() : null,
      details ? JSON.stringify(details) : null, Date.now()).run();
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
    isActive: !!row.is_active,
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

async function googleAuthHandler(request, env, path) {
  await ensureSchema(env.DB);
  const url = new URL(request.url);
  const redirectUri = "https://parlezbien.com/api/auth/google/callback";
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return json({ error: "Google sign-in is not configured yet." }, 503);
  }
  if (path === "/api/auth/google/start" && request.method === "GET") {
    const state = randomToken();
    const nonce = randomToken();
    const verifier = randomToken() + randomToken();
    const challenge = bytesToBase64Url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      nonce,
      code_challenge: challenge,
      code_challenge_method: "S256",
      prompt: "select_account"
    });
    const headers = new Headers({ "Location": "https://accounts.google.com/o/oauth2/v2/auth?" + params.toString() });
    // Remove cookies created by the previous narrower-path implementation.
    // Browsers can otherwise send duplicate cookie names, and the stale PKCE
    // verifier may be selected before the new root-scoped value.
    headers.append("Set-Cookie", "pb_google_state=; HttpOnly; Secure; SameSite=Lax; Path=/api/auth/google; Max-Age=0");
    headers.append("Set-Cookie", "pb_google_verifier=; HttpOnly; Secure; SameSite=Lax; Path=/api/auth/google; Max-Age=0");
    headers.append("Set-Cookie", "pb_google_state=" + state + "." + nonce + "; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600");
    headers.append("Set-Cookie", "pb_google_verifier=" + verifier + "; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600");
    return new Response(null, { status: 302, headers });
  }
  if (path === "/api/auth/google/callback" && request.method === "GET") {
    const state = url.searchParams.get("state") || "";
    const savedState = readCookie(request, "pb_google_state") || "";
    const [savedStateValue, savedNonce] = savedState.split(".");
    const code = url.searchParams.get("code") || "";
    const verifier = readCookie(request, "pb_google_verifier") || "";
    const clearState = "pb_google_state=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0";
    const clearVerifier = "pb_google_verifier=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0";
    const clearLegacyState = "pb_google_state=; HttpOnly; Secure; SameSite=Lax; Path=/api/auth/google; Max-Age=0";
    const clearLegacyVerifier = "pb_google_verifier=; HttpOnly; Secure; SameSite=Lax; Path=/api/auth/google; Max-Age=0";
    const clearHeaders = new Headers();
    // Clear both current root-scoped cookies and legacy path-scoped cookies.
    for (const value of [clearState, clearVerifier, clearLegacyState, clearLegacyVerifier]) {
      clearHeaders.append("Set-Cookie", value);
    }
    if (!state || !savedStateValue || state !== savedStateValue || !savedNonce || !code || !verifier) {
      return new Response("Google sign-in could not be verified. Please try again.", { status: 400, headers: clearHeaders });
    }
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: verifier
      })
    });
    const tokenData = await tokenResponse.json().catch(() => ({}));
    if (!tokenResponse.ok || !tokenData.id_token) {
      // Log only Google's non-secret error metadata. Never log codes, cookies,
      // PKCE verifiers, client secrets, access tokens, or ID tokens.
      const oauthError = String(tokenData.error || "token_exchange_failed").slice(0, 80);
      const oauthDescription = String(tokenData.error_description || "").slice(0, 240);
      console.error("ParlezBien Google OAuth token exchange failed", {
        status: tokenResponse.status,
        error: oauthError,
        error_description: oauthDescription
      });
      return new Response(
        "Google sign-in failed (" + oauthError + (oauthDescription ? ": " + oauthDescription : "") + "). Please restart sign-in.",
        { status: 401, headers: clearHeaders }
      );
    }
    const verifyResponse = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(tokenData.id_token));
    const claims = await verifyResponse.json().catch(() => ({}));
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (!verifyResponse.ok || claims.aud !== env.GOOGLE_CLIENT_ID ||
        !["accounts.google.com", "https://accounts.google.com"].includes(claims.iss) ||
        (claims.email_verified !== true && claims.email_verified !== "true") || claims.nonce !== savedNonce || Number(claims.exp) <= nowSeconds ||
        !claims.email || !claims.sub) {
      return new Response("Google account verification failed. Please use a verified Google account.", { status: 403, headers: clearHeaders });
    }

    const email = String(claims.email).trim().toLowerCase();
    const name = String(claims.name || email.split("@")[0]).slice(0, 120);
    const admins = ["mihirkapuria@gmail.com"];
    const isApprovedAdmin = admins.includes(email);
    if (!isApprovedAdmin) {
      return new Response("Google sign-in is reserved for the primary administrator. Students must use email and password.", { status: 403, headers: clearHeaders });
    }
    const existing = await env.DB.prepare("SELECT * FROM students WHERE email = ?").bind(email).first();
    if (existing && !existing.is_active) {
      return new Response("This account is currently disabled. Please contact the site administrator.", { status: 403, headers: clearHeaders });
    }
    let userId;
    if (existing) {
      userId = existing.id;
      if (isApprovedAdmin) {
        await env.DB.prepare("UPDATE students SET role = 'admin', name = ? WHERE id = ?").bind(name, userId).run();
      } else {
        await env.DB.prepare("UPDATE students SET name = ?, role = 'student' WHERE id = ?").bind(name, userId).run();
      }
    } else {
      userId = crypto.randomUUID();
      const salt = randomToken().slice(0, 32);
      const unusablePasswordHash = await hashPassword(randomToken(), salt);
      const setting = await env.DB.prepare("SELECT setting_value FROM app_settings WHERE setting_key = 'trial_duration_minutes'").first();
      const trialMinutes = Math.max(1, Math.min(525600, Number(setting?.setting_value || DEFAULT_TRIAL_MINUTES)));
      await env.DB.prepare(`INSERT INTO students
        (id, name, email, phone, password_hash, password_salt, explanation_language, objective, proficiency, role, created_at, trial_started_at, trial_duration_minutes, trial_used)
        VALUES (?, ?, ?, '', ?, ?, 'English', 'general', 'A1', ?, ?, ?, ?, 1)`)
        .bind(userId, name, email, unusablePasswordHash, salt, isApprovedAdmin ? "admin" : "student", Date.now(), Date.now(), trialMinutes).run();
    }
    if (isApprovedAdmin) await recordAdminActivity(env.DB, email, "admin_login_google");
    const token = randomToken();
    const now = Date.now();
    await env.DB.prepare("INSERT INTO sessions (token_hash, student_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
      .bind(await sha256(token), userId, now + SESSION_DAYS * 86400000, now).run();
    const headers = new Headers({ "Set-Cookie": cookieHeader(token, SESSION_DAYS * 86400), "Location": "https://parlezbien.com/?google_auth=success" });
    headers.append("Set-Cookie", clearState);
    headers.append("Set-Cookie", clearVerifier);
    headers.append("Set-Cookie", clearLegacyState);
    headers.append("Set-Cookie", clearLegacyVerifier);
    return new Response(null, { status: 302, headers });
  }
  return json({ error: "Not found." }, 404);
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
    const token = randomToken();
    const tokenHash = await sha256(token);
    // D1 batch is transactional: a student is not left half-registered if
    // creating the login session fails.
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO students
        (id, name, email, phone, password_hash, password_salt, explanation_language, objective, proficiency, role, created_at, trial_started_at, trial_duration_minutes, trial_used)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'A1', 'student', ?, ?, ?, 1)`)
        .bind(id, name, email, phone, passwordHash, salt, language, objective, now, now, trialMinutes),
      env.DB.prepare("INSERT INTO sessions (token_hash, student_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
        .bind(tokenHash, id, now + SESSION_DAYS * 86400000, now)
    ]);
    await recordCustomerHistory(env.DB, id, "registration", "Customer account created and free trial started.", {
      trialDurationMinutes: trialMinutes, explanationLanguage: language, objective
    });
    const row = await env.DB.prepare("SELECT * FROM students WHERE id = ?").bind(id).first();
    if (!row) throw new Error("Registration completed without a readable student record.");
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
    if (row.role === "admin") await recordAdminActivity(env.DB, row.email, "admin_login_password");
    else await recordCustomerHistory(env.DB, row.id, "login", "Customer signed in using email and password.");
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
    if (token) {
      const sessionUser = await env.DB.prepare(`SELECT s.email, s.role FROM students s
        JOIN sessions x ON x.student_id = s.id WHERE x.token_hash = ? AND x.expires_at > ?`)
        .bind(await sha256(token), now).first();
      if (sessionUser?.role === "admin") await recordAdminActivity(env.DB, sessionUser.email, "admin_logout");
      await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
    }
    return json({ ok: true }, 200, { "Set-Cookie": cookieHeader("", 0) });
  }

  return json({ error: "Not found" }, 404);
}


async function geminiHandler(request, env) {
  await ensureSchema(env.DB);
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
  const token = readCookie(request, "pb_session");
  if (!token) return json({ error: "Please sign in to use the AI teacher." }, 401);
  const now = Date.now();
  const user = await env.DB.prepare(`SELECT s.* FROM students s
    JOIN sessions x ON x.student_id = s.id
    WHERE x.token_hash = ? AND x.expires_at > ? AND s.is_active = 1`)
    .bind(await sha256(token), now).first();
  if (!user) return json({ error: "Your session has expired. Please sign in again." }, 401);
  const paidActive = !!user.paid_until && user.paid_until > now;
  const trialEnd = (user.trial_started_at || 0) + (user.trial_duration_minutes || DEFAULT_TRIAL_MINUTES) * 60000;
  const trialActive = !!user.trial_used && trialEnd > now;
  if (user.role !== "admin" && !paidActive && !trialActive) {
    return json({ error: "Your free learning trial has ended. Please continue with an active plan." }, 403);
  }
  if (!env.GEMINI_API_KEY) return json({ error: "Gemini is not configured yet. Add the GEMINI_API_KEY secret in Cloudflare Worker settings." }, 503);
  const body = await request.json().catch(() => null);
  const prompt = String(body?.prompt || "").trim();
  const systemInstruction = String(body?.systemInstruction || "").trim();
  if (!prompt) return json({ error: "Please enter a question." }, 400);
  if (prompt.length > 12000 || systemInstruction.length > 4000) return json({ error: "Your message is too long. Please shorten it." }, 413);
  const requestBody = JSON.stringify({
    ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.6, maxOutputTokens: 1800 }
  });
  const apiUrl = (model) => `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const headers = { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY };
  const primaryModel = "gemini-3.5-flash-lite";
  const fallbackModel = "gemini-3.8-flash";
  const temporaryFailureStatuses = new Set([408, 429, 500, 502, 503, 504]);

  let googleResponse;
  let result = {};
  let shouldFallback = false;
  try {
    googleResponse = await fetch(apiUrl(primaryModel), {
      method: "POST",
      headers,
      body: requestBody
    });
    result = await googleResponse.json().catch(() => ({}));
    shouldFallback = !googleResponse.ok && temporaryFailureStatuses.has(googleResponse.status);
  } catch (error) {
    shouldFallback = true;
  }

  let answer = (result?.candidates?.[0]?.content?.parts || []).map(part => part.text || "").join("\n").trim();
  if (googleResponse?.ok && answer) {
    const brief = (prompt.replace(/https?:\\/\\/\\S+/g, "").replace(/\\s+/g, " ").trim()).slice(0, 180);
    await recordCustomerHistory(env.DB, user.id, "ai_practice", brief ? "Practice topic: " + brief : "AI teacher practice session.", { model: primaryModel });
    return json({ text: answer });
  }

  // Use the stronger model only when Flash-Lite is temporarily unavailable or returns no usable answer.
  if (!googleResponse || shouldFallback || (googleResponse.ok && !answer)) {
    console.warn("Gemini primary model unavailable; trying fallback model.", {
      primaryModel,
      status: googleResponse?.status || "network_error"
    });
    try {
      const fallbackResponse = await fetch(apiUrl(fallbackModel), {
        method: "POST",
        headers,
        body: requestBody
      });
      const fallbackResult = await fallbackResponse.json().catch(() => ({}));
      if (fallbackResponse.ok) {
        answer = (fallbackResult?.candidates?.[0]?.content?.parts || []).map(part => part.text || "").join("\n").trim();
        if (answer) {
          const brief = (prompt.replace(/https?:\\/\\/\\S+/g, "").replace(/\\s+/g, " ").trim()).slice(0, 180);
          await recordCustomerHistory(env.DB, user.id, "ai_practice", brief ? "Practice topic: " + brief : "AI teacher practice session.", { model: fallbackModel });
          return json({ text: answer });
        }
      }
    } catch (error) {
      console.error("Gemini fallback model request failed.");
    }
    return json({ error: "The AI teacher is temporarily unavailable. Please try again shortly." }, 502);
  }

  return json({ error: "Gemini could not complete the request. Please check the API key and quota settings." }, 502);
}


async function adminHandler(request, env, path) {
  await ensureSchema(env.DB);
  const token = readCookie(request, "pb_session");
  if (!token) return json({ error: "Administrator sign-in required." }, 401);
  const now = Date.now();
  const admin = await env.DB.prepare(`SELECT s.* FROM students s
    JOIN sessions x ON x.student_id = s.id
    WHERE x.token_hash = ? AND x.expires_at > ? AND s.is_active = 1`)
    .bind(await sha256(token), now).first();
  if (!admin || admin.role !== "admin") return json({ error: "Administrator access is required." }, 403);

  if (path === "/api/admin/pricing-settings" && (request.method === "GET" || request.method === "POST")) {
    if (String(admin.email).trim().toLowerCase() !== "mihirkapuria@gmail.com") {
      return json({ error: "Only the primary administrator can view or change pricing settings." }, 403);
    }
    if (request.method === "GET") {
      const rows = await env.DB.prepare("SELECT setting_key, setting_value FROM app_settings WHERE setting_key IN ('course_price', 'gst_rate', 'billing_interval_unit', 'billing_interval_count', 'billing_custom_days')").all();
      const values = Object.fromEntries((rows.results || []).map(row => [row.setting_key, row.setting_value]));
      return json({
        coursePrice: Number(values.course_price ?? 3500),
        gstRate: Number(values.gst_rate ?? 18),
        billingIntervalUnit: values.billing_interval_unit || "year",
        billingIntervalCount: Number(values.billing_interval_count || 1),
        billingCustomDays: Number(values.billing_custom_days || 30),
        planName: "Unlimited Practice"
      });
    }
    const body = await request.json().catch(() => null);
    const coursePrice = Number(body?.coursePrice);
    const gstRate = Number(body?.gstRate);
    const billingIntervalUnit = String(body?.billingIntervalUnit || "");
    const billingIntervalCount = Number(body?.billingIntervalCount);
    const billingCustomDays = Number(body?.billingCustomDays || 30);
    const allowedUnits = ["hour", "day", "week", "month", "quarter", "year", "custom"];
    if (!Number.isSafeInteger(coursePrice) || coursePrice < 0 || coursePrice > 10000000 ||
        !Number.isFinite(gstRate) || gstRate < 0 || gstRate > 100 ||
        !allowedUnits.includes(billingIntervalUnit) ||
        !Number.isSafeInteger(billingIntervalCount) || billingIntervalCount < 1 || billingIntervalCount > 120 ||
        !Number.isSafeInteger(billingCustomDays) || billingCustomDays < 1 || billingCustomDays > 3650) {
      return json({ error: "Enter a valid price, billing period and GST rate." }, 400);
    }
    await env.DB.batch([
      env.DB.prepare("INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES ('course_price', ?, ?) ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = excluded.updated_at").bind(String(coursePrice), now),
      env.DB.prepare("INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES ('gst_rate', ?, ?) ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = excluded.updated_at").bind(String(gstRate), now),
      env.DB.prepare("INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES ('renewal_price', ?, ?) ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = excluded.updated_at").bind(String(coursePrice), now),
      env.DB.prepare("INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES ('billing_interval_unit', ?, ?) ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = excluded.updated_at").bind(billingIntervalUnit, now),
      env.DB.prepare("INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES ('billing_interval_count', ?, ?) ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = excluded.updated_at").bind(String(billingIntervalCount), now),
      env.DB.prepare("INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES ('billing_custom_days', ?, ?) ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = excluded.updated_at").bind(String(billingCustomDays), now)
    ]);
    await recordAdminActivity(env.DB, admin.email, "pricing_settings_updated", null, { coursePrice, gstRate, billingIntervalUnit, billingIntervalCount, billingCustomDays });
    return json({ ok: true, coursePrice, gstRate, billingIntervalUnit, billingIntervalCount, billingCustomDays, planName: "Unlimited Practice" });
  }

  if (path === "/api/admin/second-admin-password" && request.method === "POST") {
    if (String(admin.email).toLowerCase() !== "mihirkapuria@gmail.com") {
      return json({ error: "Only the primary administrator can manage the second administrator password." }, 403);
    }
    const body = await request.json().catch(() => null);
    const password = String(body?.password || "");
    if (password.length < 8 || password.length > 128) {
      return json({ error: "Password must contain at least 8 characters." }, 400);
    }
    const email = "yashsamir.desai@skema.edu";
    const name = "Second Administrator";
    const existing = await env.DB.prepare("SELECT id FROM students WHERE email = ?").bind(email).first();
    const userId = existing?.id || crypto.randomUUID();
    const salt = randomToken().slice(0, 32);
    const passwordHash = await hashPassword(password, salt);
    if (existing) {
      await env.DB.prepare("UPDATE students SET name = ?, password_hash = ?, password_salt = ?, role = 'admin', is_active = 1 WHERE id = ?")
        .bind(name, passwordHash, salt, userId).run();
      await env.DB.prepare("DELETE FROM sessions WHERE student_id = ?").bind(userId).run();
    } else {
      await env.DB.prepare(`INSERT INTO students
        (id, name, email, phone, password_hash, password_salt, explanation_language, objective, proficiency, role, created_at, trial_started_at, trial_duration_minutes, trial_used, is_active)
        VALUES (?, ?, ?, '', ?, ?, 'English', 'general', 'A1', 'admin', ?, NULL, ?, 0, 1)`)
        .bind(userId, name, email, passwordHash, salt, now, DEFAULT_TRIAL_MINUTES).run();
    }
    await recordAdminActivity(env.DB, admin.email, "second_admin_password_set", email);
    return json({ ok: true, email });
  }

  if (path === "/api/admin/trial-settings" && request.method === "GET") {
    const row = await env.DB.prepare("SELECT setting_value FROM app_settings WHERE setting_key = 'trial_duration_minutes'").first();
    return json({ durationMinutes: Math.max(1, Number(row?.setting_value || DEFAULT_TRIAL_MINUTES)) });
  }

  if (path === "/api/admin/trial-settings" && request.method === "POST") {
    const body = await request.json().catch(() => null);
    const durationMinutes = Number(body?.durationMinutes);
    if (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 525600) {
      return json({ error: "Trial duration must be a whole number of minutes between 1 and 525600." }, 400);
    }
    await env.DB.prepare(`INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES ('trial_duration_minutes', ?, ?) ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = excluded.updated_at`)
      .bind(String(durationMinutes), now).run();
    await recordAdminActivity(env.DB, admin.email, "trial_duration_updated", null, { durationMinutes });
    return json({ ok: true, durationMinutes });
  }

  if (path === "/api/admin/activity" && request.method === "GET") {
    const rows = await env.DB.prepare(`SELECT id, actor_email, action, target_email, details, created_at
      FROM admin_activity ORDER BY created_at DESC LIMIT 300`).all();
    return json({ activities: rows.results || [] });
  }

  if (path === "/api/admin/activity/delete" && request.method === "POST") {
    const body = await request.json().catch(() => null);
    const id = String(body?.id || "").trim();
    if (!id || id.length > 128) return json({ error: "A valid activity entry ID is required." }, 400);
    const result = await env.DB.prepare("DELETE FROM admin_activity WHERE id = ?").bind(id).run();
    return json({ ok: true, deleted: Number(result.meta?.changes || 0) });
  }

  if (path === "/api/admin/activity/delete-all" && request.method === "POST") {
    const result = await env.DB.prepare("DELETE FROM admin_activity").run();
    return json({ ok: true, deleted: Number(result.meta?.changes || 0) });
  }

  if (path === "/api/admin/overview" && request.method === "GET") {
    const counts = await env.DB.prepare(`SELECT
      COUNT(*) AS total_students,
      SUM(CASE WHEN paid_until > ? THEN 1 ELSE 0 END) AS paid_students,
      SUM(CASE WHEN trial_used = 1 AND trial_started_at + trial_duration_minutes * 60000 > ? AND (paid_until IS NULL OR paid_until <= ?) THEN 1 ELSE 0 END) AS active_trials
      FROM students WHERE role = 'student'`).bind(now, now, now).first();
    return json({ totalStudents: counts?.total_students || 0, paidStudents: counts?.paid_students || 0, activeTrials: counts?.active_trials || 0 });
  }

  if (path === "/api/admin/students" && request.method === "GET") {
    const rows = await env.DB.prepare("SELECT * FROM students WHERE role = 'student' ORDER BY created_at DESC LIMIT 500").all();
    return json({ students: (rows.results || []).map(row => publicUser(row, now)) });
  }

  if (path === "/api/admin/students/access" && request.method === "POST") {
    const body = await request.json().catch(() => null);
    const id = String(body?.id || "").trim();
    const enabled = body?.enabled;
    if (!id || typeof enabled !== "boolean") return json({ error: "A student ID and enabled status are required." }, 400);
    const student = await env.DB.prepare("SELECT id, email FROM students WHERE id = ? AND role = 'student'").bind(id).first();
    if (!student) return json({ error: "Student account not found." }, 404);
    await env.DB.prepare("UPDATE students SET is_active = ? WHERE id = ? AND role = 'student'").bind(enabled ? 1 : 0, id).run();
    if (!enabled) await env.DB.prepare("DELETE FROM sessions WHERE student_id = ?").bind(id).run();
    await recordCustomerHistory(env.DB, id, enabled ? "access_restored" : "access_suspended", enabled ? "Customer access restored by administrator." : "Customer access suspended by administrator.", { administrator: admin.email });
    await recordAdminActivity(env.DB, admin.email, enabled ? "customer_access_restored" : "customer_access_suspended", student.email);
    return json({ ok: true, enabled });
  }

  if (path === "/api/admin/students/access-all" && request.method === "POST") {
    const body = await request.json().catch(() => null);
    const enabled = body?.enabled;
    if (typeof enabled !== "boolean") return json({ error: "An enabled status is required." }, 400);
    await env.DB.prepare("UPDATE students SET is_active = ? WHERE role = 'student'").bind(enabled ? 1 : 0).run();
    if (!enabled) await env.DB.prepare("DELETE FROM sessions WHERE student_id IN (SELECT id FROM students WHERE role = 'student')").run();
    const rows = await env.DB.prepare("SELECT id FROM students WHERE role = 'student'").all();
    for (const row of rows.results || []) {
      await recordCustomerHistory(env.DB, row.id, enabled ? "access_restored" : "access_suspended", enabled ? "Customer access restored in bulk by administrator." : "Customer access suspended in bulk by administrator.", { administrator: admin.email });
    }
    await recordAdminActivity(env.DB, admin.email, enabled ? "all_customer_access_restored" : "all_customer_access_suspended", null, { count: (rows.results || []).length });
    return json({ ok: true, count: (rows.results || []).length, enabled });
  }

  if (path === "/api/admin/customer-history" && request.method === "GET") {
    const id = String(new URL(request.url).searchParams.get("id") || "").trim();
    if (!id || id.length > 128) return json({ error: "A valid customer ID is required." }, 400);
    const student = await env.DB.prepare("SELECT * FROM students WHERE id = ? AND role = 'student'").bind(id).first();
    if (!student) return json({ error: "Customer not found." }, 404);
    const history = await env.DB.prepare("SELECT id, event_type, summary, metadata, created_at FROM customer_history WHERE student_id = ? ORDER BY created_at DESC LIMIT 500").bind(id).all();
    const sessions = await env.DB.prepare("SELECT created_at, expires_at FROM sessions WHERE student_id = ? ORDER BY created_at DESC LIMIT 100").bind(id).all();
    return json({
      customer: { ...publicUser(student, now), isActive: !!student.is_active, registeredAt: student.created_at, trialStartedAt: student.trial_started_at, trialDurationMinutes: student.trial_duration_minutes, paidUntil: student.paid_until },
      history: history.results || [],
      sessions: sessions.results || [],
      note: "Conversation history contains brief topic summaries only. Private prompts and full AI responses are not stored."
    });
  }

  if (path === "/api/admin/students/delete" && request.method === "POST") {
    const body = await request.json().catch(() => null);
    const id = String(body?.id || "").trim();
    if (!id || id.length > 128) return json({ error: "A valid student ID is required." }, 400);
    const student = await env.DB.prepare("SELECT id, email FROM students WHERE id = ? AND role = 'student'").bind(id).first();
    if (!student) return json({ error: "Student account not found." }, 404);
    await env.DB.prepare("DELETE FROM sessions WHERE student_id = ?").bind(id).run();
    const result = await env.DB.prepare("DELETE FROM students WHERE id = ? AND role = 'student'").bind(id).run();
    const deleted = Number(result.meta?.changes || 0);
    if (deleted) await recordAdminActivity(env.DB, admin.email, "student_account_deleted", student.email);
    return json({ ok: true, deleted });
  }

  if (path === "/api/admin/students/delete-all" && request.method === "POST") {
    const result = await env.DB.prepare("DELETE FROM students WHERE role = 'student'").run();
    const deleted = Number(result.meta?.changes || 0);
    await env.DB.prepare("DELETE FROM sessions WHERE student_id NOT IN (SELECT id FROM students)").run();
    await recordAdminActivity(env.DB, admin.email, "all_student_accounts_deleted", null, { deleted });
    return json({ ok: true, deleted });
  }
  return json({ error: "Not found." }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Use one canonical hostname for OAuth so state cookies are created and
    // returned on the same host. Preserve the original path and query string.
    if (url.hostname.toLowerCase() === "www.parlezbien.com") {
      url.hostname = "parlezbien.com";
      url.protocol = "https:";
      return Response.redirect(url.toString(), 308);
    }
    if (url.pathname === "/api/health" && request.method === "GET") {
      try {
        await ensureSchema(env.DB);
        const result = await env.DB.prepare("SELECT 1 AS ok").first();
        return json({ status: "ok", database: result?.ok === 1 ? "connected" : "unavailable" });
      } catch (error) {
        return json({ status: "error", database: "unavailable" }, 500);
      }
    }
    if (url.pathname === "/api/public/pricing" && request.method === "GET") {
      try {
        await ensureSchema(env.DB);
        const rows = await env.DB.prepare("SELECT setting_key, setting_value FROM app_settings WHERE setting_key IN ('course_price', 'gst_rate', 'billing_interval_unit', 'billing_interval_count', 'billing_custom_days')").all();
        const values = Object.fromEntries((rows.results || []).map(row => [row.setting_key, row.setting_value]));
        return json({
          coursePrice: Number(values.course_price ?? 3500),
          gstRate: Number(values.gst_rate ?? 18),
          billingIntervalUnit: values.billing_interval_unit || "year",
          billingIntervalCount: Number(values.billing_interval_count || 1),
          billingCustomDays: Number(values.billing_custom_days || 30),
          planName: "Unlimited Practice"
        }, 200, { "Cache-Control": "no-store" });
      } catch (error) {
        return json({ error: "Pricing information is temporarily unavailable." }, 500);
      }
    }
    if (url.pathname === "/api/gemini") {
      try { return await geminiHandler(request, env); }
      catch (error) { return json({ error: "Gemini service is temporarily unavailable." }, 502); }
    }
    if (url.pathname.startsWith("/api/admin/")) {
      try { return await adminHandler(request, env, url.pathname); }
      catch (error) { return json({ error: "Unable to load administrator data." }, 500); }
    }
    if (url.pathname.startsWith("/api/auth/google/")) {
      try { return await googleAuthHandler(request, env, url.pathname); }
      catch (error) {
        const requestId = crypto.randomUUID();
        console.error("ParlezBien Google OAuth handler failure", {
          requestId,
          path: url.pathname,
          message: error?.message || String(error)
        });
        return new Response("Google sign-in is temporarily unavailable. Reference: " + requestId, { status: 502 });
      }
    }
    if (url.pathname.startsWith("/api/auth/")) {
      try {
        return await authHandler(request, env, url.pathname);
      } catch (error) {
        const requestId = crypto.randomUUID();
        // Never log request bodies, passwords, cookies, or other submitted personal data.
        console.error("ParlezBien auth API failure", {
          requestId,
          path: url.pathname,
          message: error?.message || String(error),
          stack: error?.stack || null
        });
        return json({ error: "A server error occurred. Please try again.", requestId }, 500);
      }
    }
    if (url.pathname.startsWith("/api/")) {
      return json({ error: "This API endpoint has not been implemented yet." }, 501);
    }
    return env.ASSETS.fetch(request);
  }
};
