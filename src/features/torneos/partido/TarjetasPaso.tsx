"use client";

import { Link } from "@/src/i18n/navigation";
import { cn } from "@/src/shared/utils/cn";
import { Hourglass } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCambios } from "../gestion/useAccion";
import { AvisoDTO } from "../types";

type Props = {
  avisos: AvisoDTO[];
  /** Dentro del torneo: abre el partido ahí mismo. Sin ella, el botón lleva al torneo. */
  onResultado?: (partidoId: string) => void;
  /** Fuera del torneo hay que decir de cuál se habla */
  conTorneo?: boolean;
};

const secundario = "flex h-12 cursor-pointer items-center rounded-xl border border-neutral-700 px-4 text-sm font-semibold hover:bg-neutral-900 disabled:opacity-60";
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
  if (!avisos.length) return null;

  const responder = (a: AvisoDTO & { tipo: "confirmar" }, verbo: "confirmar" | "rechazar") =>
    hacer(`/${a.torneoId}/partidos/${a.partidoId}/${verbo}`, { method: "POST", body: {} });
  const hora = (fecha: string) => new Date(fecha).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });

  const textos = (a: AvisoDTO): { titulo: string; texto: string | null } => {
    if (a.tipo === "te_toca") return { titulo: t("teToca", { rival: a.rival }), texto: tr("formato", { mejorDe: a.formato.mejorDe, goles: a.formato.golesPorJuego }) };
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
    // torneos: en inicio no hay sección naranja alrededor
    <div className="torneos shrink-0">
      {fallo && <p role="alert" className="mb-2 text-sm text-red-400">{fallo}</p>}
      <ul className="flex flex-col gap-2">
        {avisos.map((a, i) => {
          const { titulo, texto } = textos(a);
          const espera = a.tipo === "espera";
          return (
            <li
              key={"partidoId" in a ? a.partidoId : i}
              className={cn(
                "flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border p-4",
                espera ? "border-neutral-800 bg-neutral-900/50" : "border-accent/50 bg-accent/10"
              )}
            >
              {espera && <Hourglass aria-hidden="true" className="size-6 shrink-0 text-neutral-400" />}
              {a.tipo === "te_toca" && a.mesa !== null && (
                <span className="flex h-14 shrink-0 items-center rounded-xl bg-accent px-4 text-lg font-black text-accent-foreground">{t("mesa", { mesa: a.mesa })}</span>
              )}
              <span className="min-w-0 flex-1 basis-56">
                {conTorneo && <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-400">{a.torneo}</span>}
                <span className={cn("block font-bold", !espera && "text-lg")}>{titulo}</span>
                {texto && <span className="block text-sm text-neutral-300">{texto}</span>}
              </span>
              {a.tipo === "te_toca" &&
                (onResultado ? (
                  <button type="button" onClick={() => onResultado(a.partidoId)} className={cn(principal, "w-full sm:w-auto")}>{t("meter")}</button>
                ) : (
                  <Link href={`/app/torneos/${a.torneoId}?partido=${a.partidoId}`} className={cn(principal, "w-full sm:w-auto")}>{t("meter")}</Link>
                ))}
              {a.tipo === "confirmar" && (
                <span className="flex gap-2">
                  <button type="button" disabled={ocupado} onClick={() => responder(a, "rechazar")} className={secundario}>{tr("rechazar")}</button>
                  <button type="button" disabled={ocupado} onClick={() => responder(a, "confirmar")} className={principal}>{tr("confirmar")}</button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
