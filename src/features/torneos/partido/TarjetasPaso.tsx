"use client";

import { Link } from "@/src/i18n/navigation";
import { cn } from "@/src/shared/utils/cn";
import { Hourglass, Trophy } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { DialogoConfirmar } from "../components/DialogoConfirmar";
import { useCambios } from "../gestion/useAccion";
import { AvisoDTO } from "../types";

type Props = {
  avisos: AvisoDTO[];
  /** Dentro del torneo: abre el partido ahí mismo. Sin ella, el botón lleva al torneo. */
  onResultado?: (partidoId: string) => void;
  /** Fuera del torneo hay que decir de cuál se habla */
  conTorneo?: boolean;
};

const ORO = "bg-yellow-400 text-neutral-950 hover:bg-yellow-300";
const principal = "flex h-12 cursor-pointer items-center justify-center rounded-xl bg-accent px-5 font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60";

/**
 * Lo que le toca hacer a quien juega, una tarjeta por cosa: ir a jugar (con la
 * mesa y el botón para meter el resultado), confirmar lo que envió el rival o,
 * si no hay nada que hacer, a qué está esperando.
 */
export function TarjetasPaso({ avisos, onResultado, conTorneo }: Props) {
  const t = useTranslations("torneos.avisos");
  const tr = useTranslations("torneos.resultado");
  const locale = useLocale();
  const { hacer, ocupado, fallo } = useCambios("/torneos", [["torneos-avisos"], ["torneo"]], tr("errorGenerico"));
  /** El resultado que se va a rechazar: se pregunta antes, porque deja el partido en manos de quien organiza */
  const [rechazando, setRechazando] = useState<(AvisoDTO & { tipo: "confirmar" }) | null>(null);
  if (!avisos.length) return null;

  const responder = (a: AvisoDTO & { tipo: "confirmar" }, verbo: "confirmar" | "rechazar") =>
    hacer(`/${a.torneoId}/partidos/${a.partidoId}/${verbo}`, { method: "POST", body: {} });
  const hora = (fecha: string) => new Date(fecha).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });

  const textos = (a: AvisoDTO): { titulo: string; texto: string | null } => {
    if (a.tipo === "te_toca") return { titulo: a.final ? t("contra", { rival: a.rival }) : t("teToca", { rival: a.rival }), texto: tr("formato", { mejorDe: a.formato.mejorDe, goles: a.formato.golesPorJuego }) };
    if (a.tipo === "confirmar") {
      return {
        titulo: t("dice", { rival: a.rival, marcador: a.juegos.map((j) => `${j.a}-${j.b}`).join(", ") }),
        texto: a.confirmarAntesDe && t("plazo", { hora: hora(a.confirmarAntesDe) }),
      };
    }
    if (a.motivo === "grupos") return { titulo: t("espera.grupos.titulo"), texto: t("espera.grupos.texto") };
    if (a.motivo === "rival") {
      const [x, y] = a.entre;
      return { titulo: t("espera.rival.titulo"), texto: x && y ? t("espera.rival.texto", { a: x, b: y }) : t("espera.rival.sinSaber") };
    }
    return { titulo: t(`espera.${a.motivo}.titulo`, { rival: a.rival }), texto: t(`espera.${a.motivo}.texto`, { rival: a.rival }) };
  };

  return (
    // torneos: en inicio no hay sección morada alrededor
    <div className="torneos shrink-0">
      {fallo && <p role="alert" className="mb-2 text-sm text-red-400">{fallo}</p>}
      <ul className="flex flex-col gap-2">
        {avisos.map((a, i) => {
          const { titulo, texto } = textos(a);
          const espera = a.tipo === "espera";
          const final = a.tipo === "te_toca" && !!a.final;
          return (
            <li
              key={"partidoId" in a ? a.partidoId : i}
              className={cn(
                "flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border p-4",
                // La final va de oro: es el partido que decide el torneo
                espera ? "border-neutral-800 bg-neutral-900/50" : final ? "border-2 border-yellow-400 bg-yellow-950/30" : "border-accent/50 bg-accent/10"
              )}
            >
              {espera && <Hourglass aria-hidden="true" className="size-6 shrink-0 text-neutral-400" />}
              <span className="min-w-0 flex-1 basis-56">
                {conTorneo && <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-400">{a.torneo}</span>}
                {final && (
                  <span className="mb-1 flex items-center gap-2 text-xl font-bold text-yellow-400">
                    <Trophy aria-hidden="true" className="size-5.5" />
                    {t("final")}
                  </span>
                )}
                <span className={cn("block font-bold", !espera && !final && "text-lg")}>{titulo}</span>
                {texto && (
                  <span className="block text-sm text-neutral-300">
                    {/* La mesa, pequeña y junto a cómo se juega: solo llega cuando hay más de una */}
                    {a.tipo === "te_toca" && a.mesa !== null && <><b className={final ? "text-yellow-400" : "text-accent"}>{t("mesa", { mesa: a.mesa })}</b>{" · "}</>}
                    {texto}
                  </span>
                )}
              </span>
              {a.tipo === "te_toca" &&
                (onResultado ? (
                  <button type="button" onClick={() => onResultado(a.partidoId)} className={cn(principal, "w-full sm:w-auto", final && ORO)}>{t("meter")}</button>
                ) : (
                  <Link href={`/app/torneos/${a.torneoId}?partido=${a.partidoId}`} className={cn(principal, "w-full sm:w-auto", final && ORO)}>{t("meter")}</Link>
                ))}
              {a.tipo === "confirmar" && (
                <span className="flex flex-col items-center">
                  <button type="button" disabled={ocupado} onClick={() => responder(a, "confirmar")} className={cn(principal, "w-full")}>{tr("confirmar")}</button>
                  {/* Pequeño y con pregunta: un toque por error no puede abrir una disputa */}
                  <button type="button" disabled={ocupado} onClick={() => setRechazando(a)} className="flex min-h-11 cursor-pointer items-center px-2 text-sm text-neutral-400 underline underline-offset-4 hover:text-neutral-200 disabled:opacity-60">{tr("rechazar")}</button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {rechazando && (
        <DialogoConfirmar
          titulo={tr("rechazarTitulo")}
          texto={tr("rechazarTexto")}
          confirmar={tr("siRechazar")}
          cancelar={tr("volver")}
          ocupado={ocupado}
          fallo={fallo}
          onConfirmar={async () => (await responder(rechazando, "rechazar")) && setRechazando(null)}
          onCerrar={() => setRechazando(null)}
        />
      )}
    </div>
  );
}
