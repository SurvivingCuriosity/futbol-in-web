"use client";

import { cn } from "@/src/shared/utils/cn";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

type Props = {
  /** Nombre de cada paso, en orden */
  pasos: string[];
  /** Índice del paso que se está viendo */
  actual: number;
  /** Índice del paso más lejano al que se ha llegado; hasta ahí se puede saltar */
  alcanzado?: number;
  onIr: (paso: number) => void;
  /** Nombre del conjunto para lectores de pantalla, p. ej. "Pasos para crear el torneo" */
  nombre: string;
  className?: string;
};

/**
 * Indicador de pasos de un proceso. Solo pinta y avisa de a qué paso se quiere ir:
 * quien lo usa guarda el paso actual y decide si se puede avanzar.
 * Toma el color de acento de donde esté (verde en la app, naranja en torneos).
 */
export function Stepper({ pasos, actual, alcanzado = actual, onIr, nombre, className }: Props) {
  const t = useTranslations("common.stepper");
  return (
    <nav aria-label={nombre} className={className}>
      {/* En pantallas estrechas no caben los nombres: se dice con palabras cuál es el actual */}
      <p className="mb-3 text-sm text-neutral-400 md:hidden">
        <span>{t("paso", { n: actual + 1, total: pasos.length })}</span>
        <span className="font-semibold text-neutral-100"> · {pasos[actual]}</span>
      </p>
      <ol className="flex items-center">
        {pasos.map((paso, i) => {
          const hecho = i < actual;
          const esActual = i === actual;
          const accesible = !esActual && i <= alcanzado;
          const contenido = (
            <>
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold",
                  esActual && "border-accent bg-accent text-accent-foreground",
                  hecho && "border-accent bg-accent/15 text-accent",
                  !esActual && !hecho && "border-neutral-700 text-neutral-400"
                )}
              >
                {hecho ? <Check aria-hidden="true" className="size-4" /> : i + 1}
              </span>
              {/* Solo el paso actual enseña su nombre: así caben los pasos que hagan falta. Los demás lo conservan para lectores de pantalla */}
              {esActual && <span className="hidden text-sm font-semibold text-neutral-50 md:block">{paso}</span>}
              <span className={esActual ? "sr-only md:hidden" : "sr-only"}>{paso}</span>
            </>
          );
          return (
            <li key={paso} aria-current={esActual ? "step" : undefined} // relative: ancla el nombre oculto (sr-only) al paso; suelto alargaría la página que lo contiene
            className={cn("relative flex items-center", i > 0 && "flex-1")}>
              {i > 0 && <span aria-hidden="true" className={cn("mx-2 h-0.5 flex-1 rounded", i <= actual ? "bg-accent" : "bg-neutral-800")} />}
              {accesible ? (
                <button type="button" onClick={() => onIr(i)} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl hover:brightness-125">
                  {contenido}
                </button>
              ) : (
                <span className="flex min-h-11 items-center gap-2">{contenido}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
