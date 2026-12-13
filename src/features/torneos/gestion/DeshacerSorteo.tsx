"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { DialogoConfirmar } from "../components/DialogoConfirmar";
import { useAccion } from "./useAccion";

/** Vuelve a la inscripción mientras no se haya jugado nada; pide confirmación porque borra los partidos */
export function DeshacerSorteo({ torneoId }: { torneoId: string }) {
  const t = useTranslations("torneos.gestion");
  const { hacer, ocupado, fallo } = useAccion(torneoId, t("errorGenerico"));
  const [confirmando, setConfirmando] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setConfirmando(true)} className="h-11 shrink-0 cursor-pointer self-start rounded-xl border border-neutral-700 px-4 text-sm font-semibold text-neutral-200 hover:bg-neutral-900">
        {t("deshacer")}
      </button>
      {confirmando && (
        <DialogoConfirmar
          titulo={t("deshacerTitulo")}
          texto={t("confirmarDeshacer")}
          confirmar={t("siDeshacer")}
          cancelar={t("no")}
          ocupado={ocupado}
          fallo={fallo}
          // La API valida el cuerpo aunque vaya vacío
          onConfirmar={() => hacer("/deshacer-sorteo", { method: "POST", body: {} })}
          onCerrar={() => setConfirmando(false)}
        />
      )}
    </>
  );
}
