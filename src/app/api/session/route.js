import { sessionResponse } from "@/server/auth/session";
export async function POST(req) {
  const { ADMIN_USERNAME, ADMIN_PASSWORD, SESSION_SECRET } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD || !SESSION_SECRET)
    return Response.json(
      { error: "Admin login is not configured" },
      { status: 503 },
    );
  const body = await req.json().catch(() => null);
  if (body?.username !== ADMIN_USERNAME || body?.password !== ADMIN_PASSWORD)
    return Response.json({ error: "Invalid login" }, { status: 401 });
  return sessionResponse(true);
}
export function DELETE() {
  return sessionResponse(false);
}
