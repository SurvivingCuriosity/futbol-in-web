"use client";

import { Check, Copy, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import { useId, useState } from "react";
import { DialogoConfirmar } from "../components/DialogoConfirmar";
import { TorneoDTO } from "../types";
import { enlaceInscripcion } from "./enlaces";
import { useAccion } from "./useAccion";

const boton = "flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-accent px-4 text-sm font-semibold text-accent hover:bg-accent/10 disabled:opacity-60";

/**
 * El QR con el que la gente se apunta sin escribir nada. Solo lo recibe quien
 * organiza un torneo que admite apuntarse con QR; si se filtra, se genera otro.
 */
export function QrInscripcion({ torneo, className }: { torneo: TorneoDTO; className?: string }) {
  const t = useTranslations("torneos.gestion");
  const id = useId();
  const { hacer, ocupado, fallo } = useAccion(torneo.id, t("errorGenerico"));
  const [copiado, setCopiado] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  if (!torneo.codigoInscripcion) return null;

  const enlace = enlaceInscripcion(torneo, torneo.codigoInscripcion);
  const copiar = async () => {
    await navigator.clipboard?.writeText(enlace);
    setCopiado(true);
  };

  return (
    <section aria-labelledby={id} className={className}>
      <h2 id={id} className="font-bold">{t("qrTitulo")}</h2>
      <p className="mt-1 text-sm text-neutral-400">{t("qrAyuda")}</p>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <div className="rounded-xl bg-white p-2">
          <QRCodeSVG value={enlace} size={160} role="img" aria-label={t("qrAlt", { nombre: torneo.nombre })} />
        </div>
        <div className="min-w-0 flex-1 basis-48">
          <p className="break-all text-sm text-neutral-300">{enlace}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={copiar} className={boton}>
              {copiado ? <Check aria-hidden="true" className="size-5" /> : <Copy aria-hidden="true" className="size-5" />}
              {t(copiado ? "qrCopiado" : "qrCopiar")}
            </button>
            <button type="button" onClick={() => setConfirmando(true)} className={boton}>
              <RefreshCw aria-hidden="true" className="size-5" />
              {t("qrOtro")}
            </button>
          </div>
        </div>
      </div>
      {confirmando && (
        <DialogoConfirmar
          titulo={t("qrOtroTitulo")}
          texto={t("qrOtroTexto")}
          confirmar={t("qrOtroSi")}
          cancelar={t("no")}
          ocupado={ocupado}
          fallo={fallo}
          onConfirmar={async () => {
            if (await hacer("/inscripcion/codigo", { method: "POST" })) {
              setCopiado(false);
              setConfirmando(false);
            }
          }}
          onCerrar={() => setConfirmando(false)}
        />
      )}
    </section>
  );
}
