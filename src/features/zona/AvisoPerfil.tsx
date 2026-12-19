"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Link, usePathname } from "@/src/i18n/navigation";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { avisoPendiente, Cerrados } from "./avisos";
import { useMe } from "./hooks";

// shortcut: el cierre se recuerda por navegador, no por cuenta; llevarlo a la API si tiene que valer entre dispositivos
const CLAVE = "avisos-perfil-cerrados";
const leer = (): Cerrados => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? "{}");
  } catch {
    return {};
  }
};
/** Solo en las pestañas principales: en el mapa y dentro de un torneo o de un formulario estorbaría */
const PANTALLAS = ["/app/home", "/app/torneos", "/app/ranking", "/app/perfil"];

/** Franja de lado a lado, encima de la pantalla, que recuerda completar el perfil: zona de juego, foto, posición */
export function AvisoPerfil() {
  const t = useTranslations("zona.aviso");
  const pathname = usePathname();
  const { token } = useAuth();
  const { data: me } = useMe(token);
  // Cuándo se cerró cada aviso y qué hora es. null: aún no se ha leído el navegador, y hasta entonces no se pinta nada
  const [reloj, setReloj] = useState<{ cerrados: Cerrados; ahora: number } | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage solo existe en el navegador: se lee tras montar
    setReloj({ cerrados: leer(), ahora: Date.now() });
  }, []);

  const aviso = me && reloj && PANTALLAS.includes(pathname) ? avisoPendiente(me, reloj.cerrados, reloj.ahora) : undefined;
  if (!aviso) return null;

  const cerrar = () => {
    const ahora = Date.now();
    const cerrados = { ...leer(), [aviso.clave]: ahora };
    localStorage.setItem(CLAVE, JSON.stringify(cerrados));
    setReloj({ cerrados, ahora });
  };

  return (
    <aside aria-label={t("nombre")} className="flex shrink-0 items-center gap-3 border-b border-neutral-800 bg-neutral-900 pb-2 pl-4 pr-1 pt-[calc(env(safe-area-inset-top)+0.5rem)] md:pl-6 md:pr-3">
      <div className="min-w-0 flex-1">
        <p className="font-bold text-primary">{t("titulo")}</p>
        <p className="text-sm text-neutral-300">{t(aviso.clave)}</p>
      </div>
      <Link href={aviso.href} className="flex h-11 shrink-0 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-black hover:opacity-90">
        {t(`${aviso.clave}Accion`)}
      </Link>
      <button type="button" aria-label={t("cerrar")} onClick={cerrar} className="flex size-11 shrink-0 cursor-pointer items-center justify-center text-neutral-400 hover:text-neutral-100">
        <X aria-hidden="true" className="size-5" />
      </button>
    </aside>
  );
}
