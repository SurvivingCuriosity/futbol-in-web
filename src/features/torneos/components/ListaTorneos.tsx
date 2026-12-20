"use client";

import { Link } from "@/src/i18n/navigation";
import { ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { TorneoResumen } from "../types";

type Props = {
  torneos: TorneoResumen[];
  /** Dónde abre cada torneo: la página pública o la de dentro de la app */
  base?: "/torneo" | "/app/torneos";
  /** Enseñar también los terminados (al final), para la lista de los míos */
  terminados?: boolean;
};

const ORDEN = { en_curso: 0, inscripcion: 1, finalizado: 2, abandonado: 2, cancelado: 2 };
/** Un torneo dejado a medias no se anuncia como "en juego": va con los terminados */
const estadoDe = (x: TorneoResumen) => (x.abandonado ? "abandonado" : x.estado);

/** Lista de torneos: primero los que se están jugando */
export function ListaTorneos({ torneos, base = "/torneo", terminados = false }: Props) {
  const t = useTranslations("torneos");
  const locale = useLocale();
  const abiertos = torneos
    .filter((x) => terminados || x.estado !== "finalizado")
    .sort((a, b) => ORDEN[estadoDe(a)] - ORDEN[estadoDe(b)] || a.fecha.localeCompare(b.fecha));

  if (!abiertos.length) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="text-lg font-semibold">{t("explorar.vacio")}</p>
        <p className="mt-2 text-muted-foreground">
          {t.rich("explorar.organizar", {
            // La segunda frase no se parte: en pantallas estrechas baja entera a otra línea
            linea: (c) => <span className="whitespace-nowrap">{c}</span>,
            crear: (c) => (
              <Link href="/app/torneos/crear" className="font-semibold text-accent underline">
                {c}
              </Link>
            ),
          })}
        </p>
      </div>
    );
  }

  const fecha = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/Madrid" });
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {abiertos.map((x) => (
        // min-w-0: sin él la celda crece hasta lo que mida el texto y la tarjeta se sale de la pantalla
        <li key={x.id} className="min-w-0">
          <Link
            href={`${base}/${x.id}`}
            className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 hover:border-accent/60"
          >
            {/* Decorativo: el nombre ya dice qué torneo es */}
            {/* eslint-disable-next-line @next/next/no-img-element -- dirección firmada y temporal del almacenamiento */}
            {x.cartelUrl && <img src={x.cartelUrl} alt="" className="h-16 w-12 shrink-0 rounded-lg object-cover" />}
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-semibold">{x.nombre}</p>
              <p className="truncate text-sm text-muted-foreground">
                {[fecha.format(new Date(x.fecha)), [x.spot?.nombre ?? x.lugar?.nombre, x.spot?.ciudad ?? x.lugar?.direccion].filter(Boolean).join(" · ")]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <span
              className={
                estadoDe(x) === "en_curso"
                  ? "shrink-0 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground"
                  : "shrink-0 rounded-full bg-neutral-800 px-3 py-1 text-xs font-semibold text-neutral-200"
              }
            >
              {t(`estado.${estadoDe(x)}`)}
            </span>
            <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted-foreground" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
