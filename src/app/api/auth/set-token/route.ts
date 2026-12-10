import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const COOKIE_NAME = "auth_token";
// `secure` según el protocolo real de la petición, no según NODE_ENV: una build de
// producción servida en http://localhost (next start) dejaba la cookie marcada Secure,
// y los navegadores que no la aceptan sobre http se quedaban sin sesión.
const cookieOptions = (request: Request) => ({
  httpOnly: true,
  secure:
    (request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol).startsWith("https"),
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
});

export async function POST(request: Request) {
  const { token } = await request.json();
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, cookieOptions(request));
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  return NextResponse.json({ ok: true });
}
