"use client";

import { useTranslations } from "next-intl";
import { useAccion } from "./useAccion";

/** Con todos los partidos de grupo jugados, quien organiza da paso a las eliminatorias */
export function AbrirCuadro({ torneoId }: { torneoId: string }) {
  const t = useTranslations("torneos.resultado");
  const { hacer, ocupado, fallo } = useAccion(torneoId, t("errorGenerico"));
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/5 px-4 py-3">
      <p className="min-w-0 flex-1 text-sm text-neutral-200">{t("abrirCuadroTexto")}</p>
      {/* La API valida el cuerpo aunque vaya vacío */}
      <button type="button" disabled={ocupado} onClick={() => hacer("/cuadro", { method: "POST", body: {} })} className="h-11 cursor-pointer rounded-xl bg-accent px-5 font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60">
        {t("abrirCuadro")}
      </button>
      {fallo && <p role="alert" className="w-full text-sm text-red-400">{fallo}</p>}
    </div>
  );
}
