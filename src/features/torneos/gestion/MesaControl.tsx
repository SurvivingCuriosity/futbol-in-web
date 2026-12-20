"use client";

import { cn } from "@/src/shared/utils/cn";
import { Pause, Play, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { PartidoDTO, TorneoDTO } from "../types";
import { useAccion } from "./useAccion";

/** Minutos de cortesía desde la llamada antes de avisar a quien organiza */
const CORTESIA_MIN = 5;
const OCUPA = ["llamado", "en_juego"];
const caja = "rounded-2xl border border-neutral-800 bg-neutral-900/50 p-4";

type Props = {
  torneo: TorneoDTO;
  onPartido: (partido: PartidoDTO) => void;
  /** Hora actual en milisegundos; sin ella se usa el reloj y se refresca sola */
  ahora?: number;
};

/**
 * El torneo de un vistazo para quien lo lleva: qué hay en cada mesa, qué pide
 * su atención (llamadas que se alargan, disputas) y qué partidos esperan.
 * Las acciones sobre un partido están en su ficha: aquí se abre.
 */
export function MesaControl({ torneo, onPartido, ahora: fija }: Props) {
  const t = useTranslations("torneos.control");
  const { hacer, ocupado, fallo } = useAccion(torneo.id, useTranslations("torneos.gestion")("errorGenerico"));
  const [reloj, setReloj] = useState(() => Date.now());
  useEffect(() => {
    if (fija !== undefined) return;
    const id = setInterval(() => setReloj(Date.now()), 30_000);
    return () => clearInterval(id);
  }, [fija]);
  const ahora = fija ?? reloj;

  const organiza = torneo.miRol === "creador" || torneo.miRol === "organizador";
  const nombre = (id: string | null) => torneo.parejas.find((p) => p.id === id)?.nombre ?? "";
  const titulo = (p: PartidoDTO) => t("contra", { a: nombre(p.parejaA), b: nombre(p.parejaB) });
  const minutos = (p: PartidoDTO) => (p.llamadoEn ? Math.floor((ahora - new Date(p.llamadoEn).getTime()) / 60_000) : 0);

  const enMesa = (n: number) => torneo.partidos.find((p) => OCUPA.includes(p.estado) && p.mesa === n);
  // Los partidos ya llegan ordenados como se van a llamar
  const cola = torneo.partidos.filter((p) => p.estado === "pendiente" && p.parejaA && p.parejaB);
  const tarde = torneo.partidos.filter((p) => p.estado === "llamado" && minutos(p) >= CORTESIA_MIN);
  const disputas = torneo.partidos.filter((p) => p.estado === "disputa");
  // Resultados que espera confirmar una pareja sin ninguna cuenta: nadie más puede revisarlos
  const rivalDe = (p: PartidoDTO) => torneo.parejas.find((x) => x.id === (p.enviadoPor === p.parejaA ? p.parejaB : p.parejaA));
  const porConfirmar = torneo.partidos.filter((p) => p.estado === "enviado" && p.enviadoPor && rivalDe(p)?.jugadores.every((j) => !j.userId));
  /** El marcador como lo dijo quien lo envió: sus goles primero */
  const marcador = (p: PartidoDTO) => p.juegos.map((j) => (p.enviadoPor === p.parejaA ? `${j.a}-${j.b}` : `${j.b}-${j.a}`)).join(", ");
  const boton = "h-11 shrink-0 cursor-pointer rounded-xl border border-neutral-700 px-4 text-sm font-semibold hover:bg-neutral-900";

  return (
    <div className="flex min-h-[50svh] flex-1 flex-col gap-4">
      {organiza && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 flex-1 text-sm text-neutral-300">{torneo.pausado && t("enPausa")}</p>
          <button type="button" disabled={ocupado} onClick={() => hacer("", { method: "PATCH", body: { pausado: !torneo.pausado } })} className={cn(boton, "flex items-center gap-2 disabled:opacity-60", torneo.pausado && "border-accent text-accent")}>
            {torneo.pausado ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
            {t(torneo.pausado ? "reanudar" : "pausar")}
          </button>
        </div>
      )}
      {fallo && <p role="alert" className="text-sm text-red-400">{fallo}</p>}

      {tarde.length + disputas.length + porConfirmar.length > 0 && (
        <section aria-labelledby="control-atencion" className="rounded-2xl border border-accent/50 bg-accent/10 p-4">
          <h2 id="control-atencion" className="mb-2 flex items-center gap-2 font-bold">
            <TriangleAlert aria-hidden="true" className="size-5 text-accent" />
            {t("atencion")}
          </h2>
          <ul className="flex flex-col gap-2">
            {porConfirmar.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0 flex-1 basis-48 text-sm">{t("sinCuenta", { envia: nombre(p.enviadoPor), marcador: marcador(p), rival: rivalDe(p)?.nombre ?? "" })}</span>
                {/* Quien lleva el torneo lo da por bueno con el mismo marcador; para cambiarlo, se abre el partido */}
                <button type="button" disabled={ocupado} onClick={() => hacer(`/partidos/${p.id}/resultado`, { method: "POST", body: { juegos: p.juegos } })} className={cn(boton, "border-accent text-accent disabled:opacity-60")}>
                  {t("confirmar")}
                </button>
                <button type="button" onClick={() => onPartido(p)} className={boton}>{t("ver")}</button>
              </li>
            ))}
            {[...disputas, ...tarde].map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0 flex-1 basis-48 text-sm">
                  {p.estado === "disputa" ? t("disputa", { partido: titulo(p) }) : t("tarde", { mesa: p.mesa ?? 0, partido: titulo(p), min: minutos(p) })}
                </span>
                {/* Si ya están jugando se dice aquí y deja de avisar: quedan solo las llamadas a las que nadie ha acudido */}
                {p.estado === "llamado" && (
                  <button type="button" disabled={ocupado} onClick={() => hacer(`/partidos/${p.id}/empezar`, { method: "POST" })} className={cn(boton, "disabled:opacity-60")}>
                    {t("yaJuegan")}
                  </button>
                )}
                <button type="button" onClick={() => onPartido(p)} className={boton}>{t(p.estado === "disputa" ? "resolver" : "ver")}</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {torneo.mesas.map(({ numero }) => {
          const p = enMesa(numero);
          return (
            <section key={numero} aria-labelledby={`control-mesa-${numero}`} className={cn(caja, p && "border-accent/60")}>
              <h2 id={`control-mesa-${numero}`} className="text-xs font-semibold uppercase tracking-wide text-neutral-400">{t("mesa", { mesa: numero })}</h2>
              {p ? (
                <button type="button" aria-label={titulo(p)} onClick={() => onPartido(p)} className="mt-2 block w-full cursor-pointer text-left hover:brightness-110">
                  <span className="block truncate font-semibold">{nombre(p.parejaA)}</span>
                  <span className="block truncate font-semibold">{nombre(p.parejaB)}</span>
                  <span className={cn("mt-1 block text-sm", minutos(p) >= CORTESIA_MIN && p.estado === "llamado" ? "text-accent" : "text-neutral-400")}>
                    {p.estado === "llamado" ? t("llamado", { min: minutos(p) }) : t("jugando")}
                  </span>
                </button>
              ) : (
                <p className="mt-2 text-neutral-500">{t("libre")}</p>
              )}
            </section>
          );
        })}
      </div>

      <section aria-labelledby="control-cola" className={caja}>
        <h2 id="control-cola" className="font-bold">{t("cola", { n: cola.length })}</h2>
        {cola.length === 0 ? (
          <p className="mt-1 text-sm text-neutral-400">{t("colaVacia")}</p>
        ) : (
          <>
            <p className="mt-1 text-sm text-neutral-400">{t("colaAyuda")}</p>
            <ol className="mt-2">
              {cola.map((p, i) => (
                <li key={p.id} className="border-b border-neutral-800 last:border-b-0">
                  <button type="button" onClick={() => onPartido(p)} className="flex min-h-11 w-full cursor-pointer items-center gap-3 py-2 text-left hover:bg-neutral-900">
                    <span className="w-6 shrink-0 text-center text-sm font-bold tabular-nums text-neutral-400">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate">{titulo(p)}</span>
                  </button>
                </li>
              ))}
            </ol>
          </>
        )}
      </section>
    </div>
  );
}
