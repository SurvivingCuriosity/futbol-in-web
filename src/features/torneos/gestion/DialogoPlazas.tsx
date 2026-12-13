"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { BuscadorJugador, Jugador } from "@/src/features/equipos/BuscadorJugador";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { cn } from "@/src/shared/utils/cn";
import { Check, Copy, QrCode, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { CLASE_DIALOGO } from "../components/DialogoConfirmar";
import { pedir } from "../hooks/useTorneo";
import { codigoLegible } from "../inscripcion/plaza";
import { ParejaDTO, TorneoDTO } from "../types";
import { enlaceTorneo } from "./AjustesTorneo";
import { useAccion } from "./useAccion";

const boton = "flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-neutral-700 px-3 text-sm font-semibold hover:bg-neutral-900 disabled:opacity-60";
const acento = "flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-accent px-4 text-sm font-semibold text-accent hover:bg-accent/10 disabled:opacity-60";

type Props = { torneo: TorneoDTO; pareja: ParejaDTO; onCerrar: () => void };
/** Qué se está haciendo con una plaza: enseñar su QR, buscar su cuenta o confirmar que se le quita */
type Paso = { plaza: number; tipo: "qr" | "buscar" | "quitar" } | null;

/**
 * Las dos plazas de una pareja apuntada a mano y cómo enlazar cada una a una cuenta:
 * con su QR (o el código dictado, o el enlace) lo hace el jugador; buscándola, quien organiza.
 */
export function DialogoPlazas({ torneo, pareja, onCerrar }: Props) {
  const t = useTranslations("torneos.plazas");
  const { token } = useAuth();
  const { hacer, ocupado, fallo: falloCambio } = useAccion(torneo.id, t("errorGenerico"));
  const [paso, setPaso] = useState<Paso>(null);
  const [codigos, setCodigos] = useState<Record<number, string>>({});
  const [falloCodigo, setFalloCodigo] = useState<string | null>(null);
  const [elegido, setElegido] = useState<Jugador | null>(null);
  const [copiado, setCopiado] = useState(false);
  const base = `/parejas/${pareja.id}/plazas`;

  const ir = (siguiente: Paso) => {
    setPaso(siguiente);
    setElegido(null);
    setCopiado(false);
    setFalloCodigo(null);
  };
  const verQr = async (plaza: number) => {
    ir({ plaza, tipo: "qr" });
    if (codigos[plaza]) return;
    try {
      const { codigo } = await pedir<{ codigo: string }>(`/torneos/${torneo.id}${base}/${plaza}/codigo`, { token, method: "POST" });
      setCodigos((c) => ({ ...c, [plaza]: codigo }));
    } catch (err) {
      setFalloCodigo(err instanceof Error && err.message !== "Error" ? err.message : t("errorGenerico"));
    }
  };
  const enlace = (codigo: string) => {
    const url = enlaceTorneo(torneo);
    return `${url}${url.includes("?") ? "&" : "?"}plaza=${codigo}`;
  };
  const fallo = falloCodigo ?? falloCambio;

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent showCloseButton={false} className={cn(CLASE_DIALOGO, "sm:max-w-md")}>
        <DialogHeader>
          <DialogTitle>{t("cuentasDe", { nombre: pareja.nombre })}</DialogTitle>
          <DialogDescription>{t(pareja.equipoId ? "deEquipo" : "cuentasAyuda")}</DialogDescription>
        </DialogHeader>

        {pareja.jugadores.map((j, n) => {
          const aqui = paso?.plaza === n ? paso.tipo : null;
          const codigo = codigos[n];
          return (
            <div key={n} role="group" aria-label={j.nombre} className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-3">
              <div className="flex items-center justify-between gap-3">
                <p className="min-w-0 truncate font-semibold">{j.nombre}</p>
                <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold", j.userId ? "bg-accent/15 text-accent" : "bg-neutral-800 text-neutral-300")}>
                  {t(j.userId ? "conCuenta" : "sinCuenta")}
                </span>
              </div>

              {!pareja.equipoId && !j.userId && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" aria-expanded={aqui === "qr"} onClick={() => verQr(n)} className={boton}>
                    <QrCode aria-hidden="true" className="size-5" />
                    {t("qr")}
                  </button>
                  <button type="button" aria-expanded={aqui === "buscar"} onClick={() => ir({ plaza: n, tipo: "buscar" })} className={boton}>
                    <Search aria-hidden="true" className="size-5" />
                    {t("buscar")}
                  </button>
                </div>
              )}
              {!pareja.equipoId && j.userId && aqui !== "quitar" && (
                <button type="button" onClick={() => ir({ plaza: n, tipo: "quitar" })} className={cn(boton, "mt-3")}>{t("quitar")}</button>
              )}

              {aqui === "qr" && codigo && (
                <div className="mt-3 flex flex-col items-center gap-3 text-center">
                  <div className="rounded-xl bg-white p-2">
                    <QRCodeSVG value={enlace(codigo)} size={176} role="img" aria-label={t("qrAlt", { nombre: j.nombre })} />
                  </div>
                  <p className="font-mono text-2xl font-bold tracking-widest">{codigoLegible(codigo)}</p>
                  <p className="text-sm text-neutral-400">{t("qrAyuda")}</p>
                  <button
                    type="button"
                    className={acento}
                    onClick={async () => {
                      await navigator.clipboard?.writeText(enlace(codigo));
                      setCopiado(true);
                    }}
                  >
                    {copiado ? <Check aria-hidden="true" className="size-5" /> : <Copy aria-hidden="true" className="size-5" />}
                    {t(copiado ? "copiado" : "copiar")}
                  </button>
                </div>
              )}

              {aqui === "buscar" && (
                <form
                  noValidate
                  className="mt-3 flex flex-col gap-3"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (elegido && (await hacer(`${base}/${n}/cuenta`, { method: "PUT", body: { username: elegido.nombre } }))) ir(null);
                  }}
                >
                  <BuscadorJugador etiqueta={t("cuentaDe", { nombre: j.nombre })} elegido={elegido} onElegir={setElegido} />
                  <button type="submit" disabled={ocupado || !elegido} className={cn(acento, "self-start")}>{t("vincular")}</button>
                </form>
              )}

              {aqui === "quitar" && (
                <div className="mt-3">
                  <p className="text-sm text-neutral-300">{t("quitarTexto")}</p>
                  <div className="mt-2 flex gap-2">
                    <button type="button" onClick={() => ir(null)} className={boton}>{t("no")}</button>
                    <button type="button" disabled={ocupado} onClick={async () => (await hacer(`${base}/${n}/cuenta`, { method: "DELETE" })) && ir(null)} className={cn(boton, "border-red-500/60 text-red-300 hover:bg-red-500/10")}>
                      {t("siQuitar")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {fallo && <p role="alert" className="text-sm text-red-400">{fallo}</p>}
        <button type="button" onClick={onCerrar} className="h-11 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900">{t("cerrar")}</button>
      </DialogContent>
    </Dialog>
  );
}
