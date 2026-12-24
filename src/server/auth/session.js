import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
const key = "dp_session";
const lifetime = 8 * 3600;
function signature(expires) {
  return createHmac("sha256", process.env.SESSION_SECRET)
    .update(String(expires))
    .digest("hex");
}
export function sessionResponse(login) {
  const expires = Date.now() + lifetime * 1000;
  const response = NextResponse.json({ success: true });
  response.cookies.set(key, login ? expires + "." + signature(expires) : "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: login ? lifetime : 0,
  });
  return response;
}
export async function isAdmin() {
  const value = (await cookies()).get(key)?.value;
  if (
    !process.env.SESSION_SECRET ||
    !/^\d{13}\.[a-f0-9]{64}$/.test(value || "")
  )
    return false;
  const [expires, mac] = value.split(".");
  return (
    Number(expires) > Date.now() &&
    timingSafeEqual(Buffer.from(mac), Buffer.from(signature(expires)))
  );
}
export function unauthorized() {
  return Response.json({ error: "Please sign in again" }, { status: 401 });
}
