import { UserStatus } from "futbol-in-core/enum";
import { jwtDecode } from "jwt-decode";
import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";

import { isColdDocumentEntry } from "@/src/shared/auth/coldEntry";
import { routing } from "@/src/i18n/routing";
import { esRutaPublicaApp, loginConRetorno } from "@/src/shared/auth/rutasPublicas";

/** Mantener en sync con src/app/api/auth/set-token/route.ts */
const COOKIE_NAME = "auth_token";

/**
 * ⚠️ Next lee este `config` con SWC/AST en build: solo admite literales.
 * Todas las páginas pasan por aquí (el idioma se decide en el proxy); quedan
 * fuera la API, las imágenes /og, los internos de Next y cualquier fichero.
 */
export const config = {
  matcher: ["/((?!api|og|_next|_vercel|.*\\..*).*)"],
};

const idiomas = createMiddleware(routing);

/**
 * Sesión vigente y con el onboarding terminado: a alguien en
 * MUST_CONFIRM_EMAIL o MUST_CREATE_USERNAME no le sirve aterrizar en
 * /app/home, porque TabsLayout lo reenviaría acto seguido.
 *
 * No verifica la firma: solo decide un redirect. La seguridad real sigue en
 * la API.
 */
function hasCompleteSession(token: string | undefined): boolean {
  if (!token) return false;
  try {
    const { exp, status } = jwtDecode<{ exp?: number; status?: string }>(token);
    return (
      status === UserStatus.DONE &&
      typeof exp === "number" &&
      exp * 1000 > Date.now()
    );
  } catch {
    return false;
  }
}

/**
 * Un usuario con sesión que entra en frío al dominio aterriza directamente en
 * la app, sin pasar por la landing. Si navega a "/" desde dentro del sitio
 * (logo, enlaces desde /nosotros...) sí ve la landing.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = new URL(request.url);
  // Las reglas de sesión trabajan con la ruta sin prefijo de idioma y lo conservan al redirigir.
  const prefijo = /^\/en(\/|$)/.test(pathname) ? "/en" : "";
  const ruta = pathname.slice(prefijo.length) || "/";
  const redirigir = (destino: string) =>
    NextResponse.redirect(new URL(prefijo + destino, request.url), {
      // Temporal a propósito: un 301/308 lo cachearía el navegador para siempre
      // y tras logout() la landing sería inalcanzable.
      status: 307,
      // Evita que un CDN intermedio guarde el redirect.
      headers: { "Cache-Control": "private, no-store" },
    });

  if (ruta === "/app" || ruta.startsWith("/app/")) {
    if (!request.cookies.get(COOKIE_NAME) && !esRutaPublicaApp(ruta))
      return redirigir(loginConRetorno(ruta, search));
  } else if (
    ruta === "/" &&
    hasCompleteSession(request.cookies.get(COOKIE_NAME)?.value) &&
    isColdDocumentEntry({
      method: request.method,
      headers: request.headers,
      host: request.nextUrl.host,
    })
  ) {
    return redirigir("/app/home");
  }

  return idiomas(request);
}
