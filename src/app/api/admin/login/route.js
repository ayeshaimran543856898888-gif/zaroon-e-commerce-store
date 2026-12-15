import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { signToken, verifyPassword, COOKIE_NAME } from "@/lib/auth";

export const runtime = "nodejs";

/**
 * Trim whitespace, strip accidental surrounding quotes from Vercel/env strings,
 * and optionally unescape `\$` -> `$` for bcrypt hashes.
 */
function normalizeEnvValue(value, { unescapeDollar = false } = {}) {
  if (typeof value !== "string") return undefined;
  let val = value.trim();
  if (
    (val.startsWith("'") && val.endsWith("'")) ||
    (val.startsWith('"') && val.endsWith('"'))
  ) {
    val = val.slice(1, -1).trim();
  }
  return unescapeDollar ? val.replace(/\\+\$/g, "$") : val;
}

/**
 * Read a raw env value from .env.local without dotenv-expand stripping `$`
 * segments from bcrypt hashes (e.g. `$2b$12$...`).
 */
function readRawEnvValue(key, options) {
  try {
    const envPath = path.join(process.cwd(), ".env.local");
    if (!fs.existsSync(envPath)) return undefined;
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx === -1) continue;
      if (trimmed.slice(0, eqIdx).trim() !== key) continue;
      return normalizeEnvValue(trimmed.slice(eqIdx + 1), options);
    }
  } catch {}
  return undefined;
}

function getAdminHash() {
  const b64 = normalizeEnvValue(process.env.ADMIN_PASSWORD_HASH_B64);
  if (b64) {
    try {
      const decoded = normalizeEnvValue(
        Buffer.from(b64, "base64").toString("utf8"),
        { unescapeDollar: true },
      );
      if (decoded?.startsWith("$2")) return decoded;
    } catch {}
  }

  const envHash = normalizeEnvValue(process.env.ADMIN_PASSWORD_HASH, {
    unescapeDollar: true,
  });
  if (envHash?.startsWith("$2")) {
    return envHash;
  }

  const rawHash = readRawEnvValue("ADMIN_PASSWORD_HASH", {
    unescapeDollar: true,
  });
  if (rawHash?.startsWith("$2")) {
    return rawHash;
  }

  return undefined;
}

export async function POST(request) {
  try {
    const body = (await request.json()) ?? {};
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 },
      );
    }

    const envUser =
      normalizeEnvValue(process.env.ADMIN_USERNAME) ||
      readRawEnvValue("ADMIN_USERNAME");
    const envHash = getAdminHash();
    const envPlain = process.env.ADMIN_PASSWORD;

    const usernameOk = Boolean(envUser && username === envUser);

    let passwordOk = false;
    if (envHash) {
      passwordOk = await verifyPassword(password, envHash);
    } else if (envPlain) {
      passwordOk = password === envPlain;
    }

    if (!usernameOk || !passwordOk) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 },
      );
    }

    const token = await signToken({ username, role: "admin" });
    const isHttps =
      request.nextUrl?.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https";

    const response = NextResponse.json({ success: true });
    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production" && isHttps,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    console.error("[POST /api/admin/login]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
