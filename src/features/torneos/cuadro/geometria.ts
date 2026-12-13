import { PartidoDTO } from "../types";

/* ————— Zoom y desplazamiento ————— */

export const ESCALA_MIN = 0.2;
export const ESCALA_MAX = 2.5;

/** Desplazamiento del cuadro dentro de su marco (px) y escala aplicada */
export type Vista = { x: number; y: number; escala: number };
type Punto = { x: number; y: number };
type Caja = { ancho: number; alto: number };

const limitar = (escala: number) => Math.min(ESCALA_MAX, Math.max(ESCALA_MIN, escala));

/** Amplía o reduce dejando quieto el punto del cuadro que hay bajo `punto` (dedo o cursor) */
export const zoomEn = (vista: Vista, punto: Punto, factor: number): Vista => {
  const escala = limitar(vista.escala * factor);
  const real = escala / vista.escala;
  return {
    escala,
    x: punto.x - (punto.x - vista.x) * real,
    y: punto.y - (punto.y - vista.y) * real,
  };
};

/** Vista en la que el cuadro cabe entero y centrado; nunca más grande que su tamaño real */
export const ajustar = (contenido: Caja, marco: Caja): Vista => {
  const escala = limitar(
    Math.min(marco.ancho / contenido.ancho, marco.alto / contenido.alto, 1)
  );
  return {
    escala,
    x: Math.max(0, (marco.ancho - contenido.ancho * escala) / 2),
    y: Math.max(0, (marco.alto - contenido.alto * escala) / 2),
  };
};

/* ————— Disposición del cuadro ————— */

export const ANCHO_PARTIDO = 240;
export const ALTO_PARTIDO = 104;
const SEP_X = 56;
const SEP_Y = 20;
const SEP_TERCERO = 48;

export type Nodo = { partido: PartidoDTO; x: number; y: number };

/** Exención: en primera ronda, una pareja sin rival que pasa sin jugar */
const esExencion = (p: PartidoDTO) =>
  p.ronda === 1 && p.estado === "finalizado" && (!p.parejaA || !p.parejaB);

/**
 * Coloca los partidos de un cuadro eliminatorio: una columna por ronda y cada
 * partido centrado entre los dos de los que salen sus parejas.
 * Recibe solo los partidos de fase "cuadro" de una categoría.
 */
export const disponerCuadro = (partidos: PartidoDTO[]) => {
  const principales = partidos.filter((p) => p.clave !== "c-3");
  const rondas = Math.max(0, ...principales.map((p) => p.ronda));

  // Centro vertical de cada hueco; las exenciones ocupan hueco aunque no se dibujen
  const centro = (ronda: number, posicion: number): number =>
    ronda === 1
      ? posicion * (ALTO_PARTIDO + SEP_Y) + ALTO_PARTIDO / 2
      : (centro(ronda - 1, posicion * 2) + centro(ronda - 1, posicion * 2 + 1)) / 2;

  const nodos: Nodo[] = principales
    .filter((p) => !esExencion(p))
    .sort((a, b) => a.ronda - b.ronda || a.posicion - b.posicion)
    .map((partido) => ({
      partido,
      x: (partido.ronda - 1) * (ANCHO_PARTIDO + SEP_X),
      y: centro(partido.ronda, partido.posicion) - ALTO_PARTIDO / 2,
    }));

  const lineas = nodos.flatMap((n) => {
    const destino = nodos.find((d) => d.partido.clave === n.partido.siguienteGanador?.partido);
    if (!destino) return [];
    const x1 = n.x + ANCHO_PARTIDO;
    const y1 = n.y + ALTO_PARTIDO / 2;
    const medio = x1 + SEP_X / 2;
    return [`M ${x1} ${y1} H ${medio} V ${destino.y + ALTO_PARTIDO / 2} H ${destino.x}`];
  });

  const tercero = partidos.find((p) => p.clave === "c-3");
  const final = nodos.find((n) => n.partido.ronda === rondas);
  if (tercero && final) {
    nodos.push({ partido: tercero, x: final.x, y: final.y + ALTO_PARTIDO + SEP_TERCERO });
  }

  return {
    nodos,
    lineas,
    rondas,
    ancho: rondas ? rondas * ANCHO_PARTIDO + (rondas - 1) * SEP_X : 0,
    alto: Math.max(0, ...nodos.map((n) => n.y + ALTO_PARTIDO)),
  };
};

/** Clave de traducción del nombre de una ronda, contando desde la final */
export const nombreRonda = (ronda: number, total: number) =>
  (["final", "semifinales", "cuartos", "octavos"] as const)[total - ronda] ?? "ronda";
