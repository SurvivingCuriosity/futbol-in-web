"use client";

import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { disponerCuadro, etiquetaRonda } from "../cuadro/geometria";
import { ParejaDTO, PartidoDTO } from "../types";
import { TarjetaPartido } from "./TarjetaPartido";

type Props = {
  partidos: PartidoDTO[];
  parejas: Map<string, ParejaDTO>;
  miParejaId?: string | null;
  onPartido?: (partido: PartidoDTO) => void;
};

/** El cuadro ronda a ronda: una lista de partidos por ronda, cómoda en el móvil */
export function CuadroRondas({ partidos, parejas, miParejaId, onPartido }: Props) {
  const t = useTranslations("torneos");
  const { nodos, rondas } = useMemo(() => disponerCuadro(partidos), [partidos]);

  const numeros = [...new Set(nodos.map((n) => n.partido.ronda))].sort((a, b) => a - b);
  // Se abre por la primera ronda que aún tiene algo por jugar
  const enJuego =
    nodos.find((n) => n.partido.estado !== "finalizado")?.partido.ronda ?? numeros.at(-1) ?? 1;
  const [elegida, setElegida] = useState<number | null>(null);
  const ronda = elegida ?? enJuego;

  const deLaRonda = nodos.filter((n) => n.partido.ronda === ronda).map((n) => n.partido);

  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" className="flex gap-2 overflow-x-auto pb-1">
        {numeros.map((n) => (
          <button
            key={n}
            type="button"
            role="tab"
            aria-selected={n === ronda}
            onClick={() => setElegida(n)}
            className={cn(
              "h-11 shrink-0 cursor-pointer rounded-full border px-5 text-sm",
              n === ronda
                ? "border-primary bg-primary font-semibold text-neutral-950"
                : "border-neutral-700 bg-neutral-900 text-neutral-100"
            )}
          >
            {t(`ronda.${etiquetaRonda(partidos, n, rondas)}`, { numero: n })}
          </button>
        ))}
      </div>
      <ul className="flex flex-col gap-3 md:max-w-xl">
        {deLaRonda.map((p) => (
          <li key={p.id}>
            {p.clave === "c-3" && (
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-neutral-400">
                {t("cuadro.tercerPuesto")}
              </p>
            )}
            <TarjetaPartido
              partido={p}
              parejas={parejas}
              miParejaId={miParejaId}
              onClick={onPartido && (() => onPartido(p))}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
