"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { destinoTrasLogin, esRutaPublicaApp, loginConRetorno, nextDeLaUrl } from "@/src/shared/auth/rutasPublicas";
import { PantallaCarga } from "@/src/shared/components/PantallaCarga";
import { UserStatus } from "futbol-in-core/enum";
import { usePathname, useRouter } from "@/src/i18n/navigation";
import { useEffect } from "react";

// El proxy ya redirige en servidor a quien no trae cookie. Esto cubre el resto
// (cookie caducada, logout) y garantiza que una ruta privada nunca se pinta sin sesión.
export function Protected({ children }: { children: React.ReactNode }) {
  const { token, loading, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const publica = esRutaPublicaApp(pathname);
  const sinSesion = !loading && !token;
  const yaDentro =
    !loading && !!token && user?.status === UserStatus.DONE &&
    (pathname === "/app/login" || pathname === "/app/register");

  useEffect(() => {
    if (sinSesion && !publica) router.replace(loginConRetorno(pathname, window.location.search));
    else if (yaDentro) router.replace(destinoTrasLogin(nextDeLaUrl()));
  }, [sinSesion, publica, yaDentro, pathname, router]);

  if (publica) return <>{children}</>;
  if (loading || !token) return <PantallaCarga />;
  return <>{children}</>;
}
