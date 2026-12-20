"use client";

import { CLASE_DIALOGO } from "@/src/features/torneos/components/DialogoConfirmar";
import { useCambios } from "@/src/features/torneos/gestion/useAccion";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { cn } from "@/src/shared/utils/cn";
import { Check, Copy } from "lucide-react";
import { useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { BuscadorJugador, Jugador } from "./BuscadorJugador";
import { EquipoDTO } from "./types";

/** Dirección que abre el compañero para unirse; vale una sola vez */
export const enlaceUnion = (token: string) => `${window.location.origin}/app/equipos/unirse?c=${encodeURIComponent(token)}`;

/** QR y enlace para que el compañero se una al equipo desde su móvil */
export function InvitarEquipo({ equipo, onCerrar }: { equipo: EquipoDTO; onCerrar: () => void }) {
  const t = useTranslations("equipos");
  const [copiado, setCopiado] = useState(false);
  const [elegido, setElegido] = useState<Jugador | null>(null);
  const { hacer, ocupado, fallo } = useCambios("/equipos", [["equipos"]], t("errorGenerico"));
  const enlace = enlaceUnion(equipo.tokenUnion ?? "");
  // El equipo ya juega con un compañero sin cuenta: el enlace es para que él ocupe su plaza cuando la tenga
  const plaza = equipo.estado === "activo" ? equipo.jugadores[1]?.nombre : undefined;

  const copiar = async () => {
    await navigator.clipboard?.writeText(enlace);
    setCopiado(true);
  };

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent showCloseButton={false} className={cn(CLASE_DIALOGO, "sm:max-w-md")}>
        <DialogHeader>
          <DialogTitle>{plaza ? t("plazaTitulo", { nombre: plaza }) : t("invitarTitulo")}</DialogTitle>
          <DialogDescription>{plaza ? t("plazaTexto", { nombre: plaza }) : t("invitarTexto")}</DialogDescription>
        </DialogHeader>
        {!plaza && <BuscadorJugador etiqueta={t("invitarBuscar")} elegido={elegido} onElegir={setElegido} />}
        {fallo && <p role="alert" className="text-sm text-red-400">{fallo}</p>}
        {elegido && (
          <button
            type="button"
            disabled={ocupado}
            onClick={async () => (await hacer(`/${equipo.id}/invitar`, { method: "POST", body: { companero: elegido.nombre } })) && onCerrar()}
            className="h-12 cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60"
          >
            {t("invitarA", { nombre: elegido.nombre })}
          </button>
        )}

        {!plaza && <p className="flex items-center gap-3 text-sm text-neutral-400 before:h-px before:flex-1 before:bg-neutral-800 after:h-px after:flex-1 after:bg-neutral-800">{t("oQr")}</p>}
        {/* Fondo blanco con margen: sin él los lectores de QR fallan sobre el tema oscuro */}
        <div className="mx-auto rounded-2xl bg-white p-4">
          <QRCodeSVG value={enlace} size={176} role="img" aria-label={t("qrAlt", { nombre: equipo.nombre })} />
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={onCerrar} className="h-12 flex-1 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900">
            {t("cerrar")}
          </button>
          <button type="button" onClick={copiar} className="flex h-12 flex-2 cursor-pointer items-center justify-center gap-2 rounded-xl border border-accent font-semibold text-accent hover:bg-accent/10">
            {copiado ? <Check aria-hidden="true" className="size-5" /> : <Copy aria-hidden="true" className="size-5" />}
            <span aria-live="polite">{copiado ? t("copiado") : t("copiar")}</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
