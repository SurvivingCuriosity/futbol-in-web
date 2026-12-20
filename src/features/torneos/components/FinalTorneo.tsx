"use client";

import { cn } from "@/src/shared/utils/cn";
import { Trophy } from "lucide-react";
import { useTranslations } from "next-intl";
import { TorneoDTO } from "../types";

/** Clasificación de un torneo terminado: las parejas con puesto, del primero al último */
export function Podio({ torneo }: { torneo: TorneoDTO }) {
  const t = useTranslations("torneos.final");
  const puestos = torneo.parejas.filter((p) => p.puestoFinal).sort((a, b) => a.puestoFinal! - b.puestoFinal!);
  if (torneo.estado !== "finalizado" || !puestos.length) return null;

  return (
    <section aria-labelledby="torneo-podio" className="shrink-0 rounded-2xl border border-accent/40 bg-accent/5 p-4">
      <h2 id="torneo-podio" className="mb-3 flex items-center gap-2 font-bold">
        <Trophy aria-hidden="true" className="size-5 text-accent" />
        {t("clasificacion")}
      </h2>
      <ol className="flex flex-col gap-2">
        {puestos.map((p) => (
          <li key={p.id} className={cn("flex items-center gap-3 rounded-xl px-3 py-2", p.puestoFinal === 1 ? "bg-accent text-accent-foreground" : "bg-neutral-900")}>
            <span className="w-9 shrink-0 text-center text-lg font-black tabular-nums">{t("puesto", { n: p.puestoFinal! })}</span>
            <span className="min-w-0 flex-1">
              <span className={cn("block truncate font-bold", p.puestoFinal === 1 && "text-lg")}>{p.nombre}</span>
              <span className={cn("block truncate text-sm", p.puestoFinal === 1 ? "opacity-80" : "text-neutral-400")}>{p.jugadores.map((j) => j.nombre).join(" · ")}</span>
            </span>
            {p.puestoFinal === 1 && <span className="shrink-0 text-xs font-bold uppercase tracking-wide">{t("campeones")}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Cómo le ha ido a quien juega cuando ya no le queda nada por hacer: su puesto, o que está fuera */
export function MiResultado({ torneo }: { torneo: TorneoDTO }) {
  const t = useTranslations("torneos.final.mio");
  const mia = torneo.parejas.find((p) => p.id === torneo.miParejaId);
  if (!mia || ["inscripcion", "cancelado"].includes(torneo.estado) || torneo.misAvisos?.length) return null;

  const puesto = mia.puestoFinal;
  const titulo =
    mia.estado === "retirada" ? t("retirada")
    : puesto && puesto <= 4 ? t(`p${puesto as 1 | 2 | 3 | 4}`)
    : t("eliminados");
  const texto = mia.estado === "retirada" || puesto ? null : t(torneo.estado === "finalizado" ? "eliminadosFin" : "eliminadosTexto");

  return (
    <div className={cn("shrink-0 rounded-2xl border p-4", puesto === 1 ? "border-2 border-yellow-400 bg-yellow-950/30" : "border-neutral-800 bg-neutral-900/50")}>
      <p className={cn("flex items-center gap-2 text-lg font-bold", puesto === 1 && "text-xl text-yellow-400")}>
        {puesto === 1 && <Trophy aria-hidden="true" className="size-6" />}
        {titulo}
      </p>
      {texto && <p className="mt-1 text-sm text-neutral-300">{texto}</p>}
    </div>
  );
}
