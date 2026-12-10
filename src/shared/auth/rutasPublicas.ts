// Rutas de /app que se pueden abrir sin sesión. Las usan el proxy (servidor) y Protected (cliente).
// confirmar-email se abre desde el enlace del correo, quizá en otro navegador.
export const RUTAS_PUBLICAS_APP = ["/app/login", "/app/register", "/app/confirmar-email"];

export const esRutaPublicaApp = (pathname: string) =>
  RUTAS_PUBLICAS_APP.some((r) => pathname === r || pathname.startsWith(`${r}/`));

export const loginConRetorno = (pathname: string, search = "") =>
  `/app/login?next=${encodeURIComponent(pathname + search)}`;

// Solo se acepta volver a rutas internas de /app: evita redirecciones a otros dominios.
export const destinoTrasLogin = (next: string | null | undefined) =>
  next && next.startsWith("/app/") && !esRutaPublicaApp(next.split("?")[0]) ? next : "/app/home";

export const nextDeLaUrl = () =>
  typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("next");
