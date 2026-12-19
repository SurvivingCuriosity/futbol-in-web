"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { pedir } from "../hooks/useTorneo";
import { Juego, TorneoDTO } from "../types";

type Datos = Record<string, unknown> | null;
type Evento = {
  id: string;
  tipo: string;
  fecha: string;
  actor: { id: string; nombre: string | null } | null;
  partidoId: string | null;
  parejaId: string | null;
  antes: Datos;
  despues: Datos;
};

const marcador = (datos: Datos) =>
  Array.isArray(datos?.juegos) ? (datos.juegos as Juego[]).map((j) => `${j.a}-${j.b}`).join(", ") : "";
const texto = (valor: unknown) => (typeof valor === "string" ? valor : "");

/** Qué clave de texto cuenta cada cambio; los ajustes del torneo dependen de lo que se tocó */
const claveDe = ({ tipo, despues }: Evento) => {
  if (tipo === "torneo_editado") {
    if (despues?.pausado !== undefined) return despues.pausado ? "pausado" : "reanudado";
    if (despues?.inscripcionAbierta !== undefined) return despues.inscripcionAbierta ? "inscripcion_abierta" : "inscripcion_cerrada";
    if (despues?.inscripcion) return "inscripcion_formas";
    return despues?.categoria ? "formato" : despues?.password ? "password" : "datos";
  }
  if (tipo === "pareja_editada" && despues?.pagado !== undefined) return despues.pagado ? "pagada" : "no_pagada";
  if (tipo === "mesa_cambiada") return despues?.mesa ? "mesa_puesta" : "mesa_quitada";
  return tipo;
};

/** Todo lo que se ha hecho en el torneo y quién lo hizo. Solo lo ve quien organiza. */
export function HistorialTorneo({ torneo }: { torneo: TorneoDTO }) {
  const t = useTranslations("torneos.historial");
  const locale = useLocale();
  const { token } = useAuth();
  const { data, error, isLoading } = useQuery({
    // version: cada cambio del torneo deja un evento nuevo
    queryKey: ["torneo-historial", torneo.id, torneo.version],
    queryFn: () => pedir<Evento[]>(`/torneos/${torneo.id}/historial`, { token }),
    enabled: !!token,
    placeholderData: (anterior) => anterior,
  });

  const pareja = (id: string | null, antes?: Datos) =>
    torneo.parejas.find((p) => p.id === id)?.nombre ?? (texto(antes?.nombre) || t("unaPareja"));
  const partido = (id: string | null) => {
    const p = torneo.partidos.find((x) => x.id === id);
    return p ? `${pareja(p.parejaA)} - ${pareja(p.parejaB)}` : t("unPartido");
  };
  const frase = (e: Evento) => {
    const clave = claveDe(e);
    const antes = marcador(e.antes);
    const valores = {
      actor: e.actor ? (e.actor.nombre ?? t("alguien")) : t("sistema"),
      tipo: e.tipo,
      // La plaza guarda en `antes` el nombre del jugador, no el de la pareja
      pareja: pareja(e.parejaId, e.tipo.startsWith("plaza_") ? null : e.antes),
      partido: partido(e.partidoId),
      marcador: `${marcador(e.despues)}${antes ? ` (${t("antes", { marcador: antes })})` : ""}`,
      mesa: Number(e.despues?.mesa ?? 0),
      jugador: texto(e.antes?.nombre),
      cuenta: texto(e.despues?.nombre) || t("unaCuenta"),
      nombre: torneo.colaboradores?.find((c) => c.userId === e.despues?.userId)?.nombre ?? t("unaCuenta"),
      rol: e.despues?.rol === "organizador" ? t("rol_organizador") : t("rol_arbitro"),
    };
    // Un tipo de cambio que esta versión no conoce se enseña tal cual, sin romper la lista
    return t.has(clave as "sorteo") ? t(clave as "sorteo", valores) : t("otro", valores);
  };

  if (error) return <p role="alert" className="shrink-0 p-8 text-center text-red-400">{t("error")}</p>;
  if (isLoading || !data) return <p role="status" className="shrink-0 p-8 text-center text-neutral-400">{t("cargando")}</p>;
  if (!data.length) return <p className="shrink-0 p-8 text-center text-neutral-400">{t("vacio")}</p>;

  const hora = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
  const dia = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: "Europe/Madrid" });
  // Llegan del más reciente al más antiguo: los días salen ya en orden
  // (Map.groupBy no existe en móviles de hace un par de años)
  const dias = new Map<string, Evento[]>();
  for (const e of data) {
    const nombre = dia.format(new Date(e.fecha));
    dias.set(nombre, [...(dias.get(nombre) ?? []), e]);
  }

  return (
    <section aria-labelledby="torneo-historial" className="shrink-0">
      <h2 id="torneo-historial" className="sr-only">{t("titulo")}</h2>
      <p className="text-sm text-neutral-400">{t("ayuda")}</p>
      {[...dias].map(([nombre, eventos]) => (
        <div key={nombre} className="mt-4">
          <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-neutral-400">{nombre}</h3>
          <ul className="rounded-2xl border border-neutral-800 bg-neutral-900/50 px-4">
            {eventos.map((e) => (
              <li key={e.id} className="flex gap-3 border-b border-neutral-800 py-2.5 last:border-b-0">
                <time dateTime={e.fecha} className="w-12 shrink-0 font-mono text-sm text-neutral-400">{hora.format(new Date(e.fecha))}</time>
                <span className="min-w-0 flex-1 text-neutral-100">{frase(e)}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
