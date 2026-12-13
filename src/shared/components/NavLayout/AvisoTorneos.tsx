"use client";

import { Link } from "@/src/i18n/navigation";
import { ArrowRight, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

const CLAVE = "aviso-torneos-cerrado";
const EVENTO = "aviso-torneos";
// shortcut: aviso temporal de lanzamiento; pasada esta fecha deja de salir, borrar entonces este archivo y su uso en TopNav
const HASTA = Date.parse("2027-12-12");

const suscribir = (avisar: () => void) => {
  window.addEventListener(EVENTO, avisar);
  return () => window.removeEventListener(EVENTO, avisar);
};
const oculto = () => Date.now() > HASTA || sessionStorage.getItem(CLAVE) === "1";

/** Si toca enseñar el aviso: hasta la fecha tope y mientras no se haya cerrado en esta sesión */
export const useAvisoTorneos = () => !useSyncExternalStore(suscribir, oculto, () => false);

export function AvisoTorneos() {
  const t = useTranslations("common.nav");
  const cerrar = () => {
    sessionStorage.setItem(CLAVE, "1");
    window.dispatchEvent(new Event(EVENTO));
  };
  return (
    <section
      aria-label={t("avisoNombre")}
      className="torneos flex min-h-10 items-center justify-center gap-3 bg-accent pl-4 text-sm text-accent-foreground"
    >
      <p className="flex-1 py-2 text-center md:truncate">
        <span className="font-semibold">{t("avisoTexto")}</span>{" "}
        <Link href="/torneos" className="inline-flex items-center gap-1 whitespace-nowrap font-bold underline">
          {t("avisoEnlace")}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </p>
      <button
        type="button"
        onClick={cerrar}
        aria-label={t("avisoCerrar")}
        className="flex size-10 shrink-0 cursor-pointer items-center justify-center hover:bg-black/10"
      >
        <X aria-hidden="true" className="size-5" />
      </button>
    </section>
  );
}
