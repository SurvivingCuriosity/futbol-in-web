"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { cn } from "@/src/shared/utils/cn";
import { Check, Copy, QrCode, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import { useId, useState } from "react";
import { CLASE_DIALOGO, DialogoConfirmar } from "../components/DialogoConfirmar";
import { TorneoDTO } from "../types";
import { enlaceInscripcion } from "./enlaces";
import { useAccion } from "./useAccion";

const boton = "flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-accent px-4 text-sm font-semibold text-accent hover:bg-accent/10 disabled:opacity-60";

/**
 * El QR con el que la gente se apunta sin escribir nada. Solo lo recibe quien
 * organiza un torneo que admite apuntarse con QR; si se filtra, se genera otro.
 *
 * @param enBoton en vez de ir a la vista, queda en un botón que lo abre en un diálogo (y más grande, para enseñarlo)
 */
export function QrInscripcion({ torneo, className, enBoton }: { torneo: TorneoDTO; className?: string; enBoton?: boolean }) {
  const t = useTranslations("torneos.gestion");
  const id = useId();
  const { hacer, ocupado, fallo } = useAccion(torneo.id, t("errorGenerico"));
  const [copiado, setCopiado] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [abierto, setAbierto] = useState(false);
  if (!torneo.codigoInscripcion) return null;

  const enlace = enlaceInscripcion(torneo, torneo.codigoInscripcion);
  const copiar = async () => {
    await navigator.clipboard?.writeText(enlace);
    setCopiado(true);
  };

  const qr = (
    <div className={cn("flex flex-wrap items-center gap-4", enBoton ? "flex-col" : "mt-3")}>
      <div className="rounded-xl bg-white p-2">
        <QRCodeSVG value={enlace} size={enBoton ? 240 : 160} role="img" aria-label={t("qrAlt", { nombre: torneo.nombre })} className="h-auto max-w-full" />
      </div>
      <div className="flex flex-wrap justify-center gap-2">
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
  );

  return (
    <section aria-labelledby={enBoton ? undefined : id} className={className}>
      {enBoton ? (
        <>
          <button type="button" onClick={() => setAbierto(true)} className={cn(boton, "w-full justify-center")}>
            <QrCode aria-hidden="true" className="size-5" />
            {t("qrTitulo")}
          </button>
          <Dialog open={abierto} onOpenChange={setAbierto}>
            <DialogContent className={cn(CLASE_DIALOGO, "sm:max-w-sm")}>
              <DialogHeader>
                <DialogTitle>{t("qrTitulo")}</DialogTitle>
                <DialogDescription>{t("qrAyuda")}</DialogDescription>
              </DialogHeader>
              {qr}
            </DialogContent>
          </Dialog>
        </>
      ) : (
        <>
          <h2 id={id} className="font-bold">{t("qrTitulo")}</h2>
          <p className="mt-1 text-sm text-neutral-400">{t("qrAyuda")}</p>
          {qr}
        </>
      )}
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
