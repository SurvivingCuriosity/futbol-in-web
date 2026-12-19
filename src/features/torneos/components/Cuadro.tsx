"use client";

import { Maximize2, Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ajustar,
  ALTO_PARTIDO,
  ANCHO_PARTIDO,
  disponerCuadro,
  etiquetaRonda,
  Vista,
  zoomEn,
} from "../cuadro/geometria";
import { ParejaDTO, PartidoDTO } from "../types";
import { TarjetaPartido } from "./TarjetaPartido";

type Props = {
  /** Partidos de fase "cuadro" de una categoría */
  partidos: PartidoDTO[];
  parejas: Map<string, ParejaDTO>;
  miParejaId?: string | null;
  onPartido?: (partido: PartidoDTO) => void;
};

/** Alto de la fila con los nombres de ronda, encima de las columnas */
const CABECERA = 36;
/** Por debajo de esto, un toque que se mueve sigue contando como toque y no como arrastre */
const UMBRAL_ARRASTRE = 6;

/**
 * Cuadro eliminatorio completo, navegable: se arrastra con el dedo o el ratón y
 * se amplía pellizcando, con la rueda o con los botones.
 */
export function Cuadro({ partidos, parejas, miParejaId, onPartido }: Props) {
  const t = useTranslations("torneos");
  const marco = useRef<HTMLDivElement>(null);
  const { nodos, lineas, rondas, ancho, alto } = useMemo(() => disponerCuadro(partidos), [partidos]);
  const altoTotal = alto + CABECERA;

  const [vista, setVista] = useState<Vista>({ x: 0, y: 0, escala: 1 });
  /** Mientras la persona no haya movido nada, el cuadro se reajusta solo al tamaño del marco */
  const tocado = useRef(false);
  const dedos = useRef(new Map<number, { x: number; y: number }>());
  const arrastrado = useRef(0);

  const encajar = useCallback(() => {
    const el = marco.current;
    if (!el || !el.clientWidth) return;
    setVista(
      ajustar(
        { ancho: ancho + 32, alto: altoTotal + 32 },
        { ancho: el.clientWidth, alto: el.clientHeight }
      )
    );
  }, [ancho, altoTotal]);

  useEffect(() => {
    const el = marco.current;
    if (!el) return;
    encajar();
    if (typeof ResizeObserver === "undefined") return;
    const observador = new ResizeObserver(() => !tocado.current && encajar());
    observador.observe(el);
    return () => observador.disconnect();
  }, [encajar]);

  // La rueda se escucha a mano: React la registra como pasiva y no dejaría frenar el scroll de la página
  useEffect(() => {
    const el = marco.current;
    if (!el) return;
    const alGirar = (e: WheelEvent) => {
      e.preventDefault();
      tocado.current = true;
      const caja = el.getBoundingClientRect();
      const punto = { x: e.clientX - caja.left, y: e.clientY - caja.top };
      setVista((v) => zoomEn(v, punto, Math.exp(-e.deltaY * 0.0015)));
    };
    el.addEventListener("wheel", alGirar, { passive: false });
    return () => el.removeEventListener("wheel", alGirar);
  }, []);

  const alBajar = (e: React.PointerEvent) => {
    if (dedos.current.size === 0) arrastrado.current = 0;
    dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };

  const alMover = (e: React.PointerEvent) => {
    const previo = dedos.current.get(e.pointerId);
    if (!previo) return;
    const ahora = { x: e.clientX, y: e.clientY };
    const dx = ahora.x - previo.x;
    const dy = ahora.y - previo.y;
    arrastrado.current += Math.abs(dx) + Math.abs(dy);

    if (dedos.current.size === 1) {
      if (arrastrado.current > UMBRAL_ARRASTRE) {
        tocado.current = true;
        // Capturar el puntero solo al arrastrar: capturarlo antes se comería el toque sobre un partido
        marco.current?.setPointerCapture?.(e.pointerId);
        setVista((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
      }
    } else if (dedos.current.size === 2) {
      // Pellizco: el otro dedo hace de ancla y el zoom se centra entre los dos
      const otro = [...dedos.current.entries()].find(([id]) => id !== e.pointerId)![1];
      const caja = marco.current!.getBoundingClientRect();
      const distancia = (p: { x: number; y: number }) => Math.hypot(p.x - otro.x, p.y - otro.y);
      const medio = {
        x: (ahora.x + otro.x) / 2 - caja.left,
        y: (ahora.y + otro.y) / 2 - caja.top,
      };
      const factor = distancia(ahora) / (distancia(previo) || 1);
      tocado.current = true;
      setVista((v) => {
        const z = zoomEn(v, medio, factor);
        return { ...z, x: z.x + dx / 2, y: z.y + dy / 2 };
      });
    }
    dedos.current.set(e.pointerId, ahora);
  };

  const alSoltar = (e: React.PointerEvent) => dedos.current.delete(e.pointerId);

  const zoomBoton = (factor: number) => {
    const el = marco.current;
    if (!el) return;
    tocado.current = true;
    setVista((v) => zoomEn(v, { x: el.clientWidth / 2, y: el.clientHeight / 2 }, factor));
  };

  const boton =
    "flex size-11 items-center justify-center rounded-xl border border-neutral-700 bg-neutral-900 text-neutral-100 hover:bg-neutral-800 cursor-pointer";

  return (
    <div className="relative min-h-80 flex-1 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950/60">
      <div
        ref={marco}
        data-testid="marco-cuadro"
        className="absolute inset-0 cursor-grab touch-none select-none active:cursor-grabbing"
        onPointerDown={alBajar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
        // Tras arrastrar, el clic que suelta el navegador no debe abrir un partido
        onClickCapture={(e) => {
          if (arrastrado.current > UMBRAL_ARRASTRE) e.stopPropagation();
        }}
      >
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{
            width: ancho,
            height: altoTotal,
            transform: `translate(${vista.x + 16 * vista.escala}px, ${vista.y + 16 * vista.escala}px) scale(${vista.escala})`,
          }}
        >
          {[...new Set(nodos.map((n) => n.partido.ronda))].map((ronda) => (
            <div
              key={ronda}
              className="absolute top-0 text-xs font-semibold uppercase tracking-widest text-neutral-400"
              style={{ left: nodos.find((n) => n.partido.ronda === ronda)?.x ?? 0, width: ANCHO_PARTIDO }}
            >
              {t(`ronda.${etiquetaRonda(partidos, ronda, rondas)}`, { numero: ronda })}
            </div>
          ))}
          <svg
            aria-hidden="true"
            className="absolute left-0 overflow-visible"
            style={{ top: CABECERA }}
            width={ancho}
            height={alto}
          >
            {lineas.map((d) => (
              <path key={d} d={d} fill="none" stroke="#525252" strokeWidth={2} />
            ))}
          </svg>
          {nodos.map(({ partido, x, y }) => (
            <div
              key={partido.id}
              className="absolute"
              style={{ left: x, top: y + CABECERA, width: ANCHO_PARTIDO, height: ALTO_PARTIDO }}
            >
              {partido.clave === "c-3" && (
                <div className="absolute -top-6 text-xs font-semibold uppercase tracking-widest text-neutral-400">
                  {t("cuadro.tercerPuesto")}
                </div>
              )}
              <TarjetaPartido
                partido={partido}
                parejas={parejas}
                miParejaId={miParejaId}
                onClick={onPartido && (() => onPartido(partido))}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-3 right-3 flex gap-2">
        <button type="button" className={boton} aria-label={t("cuadro.alejar")} onClick={() => zoomBoton(1 / 1.3)}>
          <Minus size={18} />
        </button>
        <button type="button" className={boton} aria-label={t("cuadro.acercar")} onClick={() => zoomBoton(1.3)}>
          <Plus size={18} />
        </button>
        <button
          type="button"
          className={boton}
          aria-label={t("cuadro.ajustar")}
          onClick={() => {
            tocado.current = false;
            encajar();
          }}
        >
          <Maximize2 size={18} />
        </button>
      </div>
    </div>
  );
}
