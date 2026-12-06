import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export type UserRole = "USER" | "STAFF" | "ADMIN";

export interface SessionPayload {
  userId: string;
  username: string;
  role: UserRole;
}

const COOKIE_NAME = "psy_session";

function getSecret() {
  const secret =
    process.env.AUTH_SECRET || "dev-secret-change-in-production-min-32-chars-long";
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(
  payload: SessionPayload,
  rememberMe = true
): Promise<string> {
  const exp = rememberMe ? "30d" : "1d";
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(exp)
    .sign(getSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (
      typeof payload.userId === "string" &&
      typeof payload.username === "string" &&
      typeof payload.role === "string"
    ) {
      return {
        userId: payload.userId,
        username: payload.username,
        role: payload.role as UserRole,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function setSessionCookie(token: string, rememberMe = true) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
