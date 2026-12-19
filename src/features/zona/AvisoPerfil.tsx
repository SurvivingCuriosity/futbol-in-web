"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Link, usePathname } from "@/src/i18n/navigation";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { avisoPendiente, AVISOS, Cerrados } from "./avisos";
import { DialogoPerfil } from "./DialogoPerfil";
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
/** El diálogo de bienvenida sale una sola vez, la primera que se entra en inicio */
const CLAVE_DIALOGO = "dialogo-perfil-visto";
/** Solo en las pestañas principales: en el mapa y dentro de un torneo o de un formulario estorbaría */
const PANTALLAS = ["/app/home", "/app/torneos", "/app/ranking", "/app/perfil"];

/**
 * Recuerda completar el perfil (zona de juego, foto, posición): la primera vez, en inicio, con un
 * diálogo que enseña todo lo que falta; después, con una franja de lado a lado encima de la pantalla.
 */
export function AvisoPerfil() {
  const t = useTranslations("zona.aviso");
  const pathname = usePathname();
  const { token } = useAuth();
  const { data: me } = useMe(token);
  // Cuándo se cerró cada aviso y qué hora es. null: aún no se ha leído el navegador, y hasta entonces no se pinta nada
  const [reloj, setReloj] = useState<{ cerrados: Cerrados; ahora: number; dialogoVisto: boolean } | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage solo existe en el navegador: se lee tras montar
    setReloj({ cerrados: leer(), ahora: Date.now(), dialogoVisto: !!localStorage.getItem(CLAVE_DIALOGO) });
  }, []);

  const aviso = me && reloj && PANTALLAS.includes(pathname) ? avisoPendiente(me, reloj.cerrados, reloj.ahora) : undefined;
  const faltan = me ? AVISOS.filter((a) => a.falta(me)) : [];
  const conDialogo = !!reloj && !reloj.dialogoVisto && pathname === "/app/home" && faltan.length > 0;
  if (!reloj || (!aviso && !conDialogo)) return null;

  const cerrar = (clave: string) => {
    const ahora = Date.now();
    const cerrados = { ...leer(), [clave]: ahora };
    localStorage.setItem(CLAVE, JSON.stringify(cerrados));
    setReloj({ ...reloj, cerrados, ahora });
  };
  const cerrarDialogo = () => {
    localStorage.setItem(CLAVE_DIALOGO, "1");
    setReloj({ ...reloj, dialogoVisto: true });
  };

  return (
    <>
      {aviso && (
        <aside aria-label={t("nombre")} className="flex shrink-0 items-center gap-3 border-b-2 border-accent bg-neutral-900 pb-2 pl-4 pr-1 pt-[calc(env(safe-area-inset-top)+0.5rem)] md:pl-6 md:pr-3">
          <div className="min-w-0 flex-1">
            <p className="font-bold text-primary">{t("titulo")}</p>
            <p className="text-sm text-neutral-300">{t(aviso.clave)}</p>
          </div>
          <Link href={aviso.href} className="flex h-11 shrink-0 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-black hover:opacity-90">
            {t(`${aviso.clave}Accion`)}
          </Link>
          <button type="button" aria-label={t("cerrar")} onClick={() => cerrar(aviso.clave)} className="flex size-11 shrink-0 cursor-pointer items-center justify-center text-neutral-400 hover:text-neutral-100">
            <X aria-hidden="true" className="size-5" />
          </button>
        </aside>
      )}
      {conDialogo && <DialogoPerfil faltan={faltan} onCerrar={cerrarDialogo} />}
    </>
  );
}
