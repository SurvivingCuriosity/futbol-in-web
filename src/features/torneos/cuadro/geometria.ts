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

/** Una línea de cada partido al siguiente, si los dos están dibujados */
const unir = (nodos: Nodo[]) =>
  nodos.flatMap((n) => {
    const destino = nodos.find((d) => d.partido.clave === n.partido.siguienteGanador?.partido);
    if (!destino) return [];
    const x1 = n.x + ANCHO_PARTIDO;
    const y1 = n.y + ALTO_PARTIDO / 2;
    const medio = x1 + SEP_X / 2;
    return [`M ${x1} ${y1} H ${medio} V ${destino.y + ALTO_PARTIDO / 2} H ${destino.x}`];
  });

/**
 * Cuadro de perdedores (o la final sola) de una doble eliminación. Sus rondas no
 * se reducen siempre a la mitad, así que cada partido se coloca a la altura de
 * los partidos de los que vienen sus parejas, sin pisar a los de su columna.
 */
const disponerEnlazado = (partidos: PartidoDTO[]) => {
  const rondas = [...new Set(partidos.map((p) => p.ronda))].sort((a, b) => a - b);
  const paso = ALTO_PARTIDO + SEP_Y;
  const nodos: Nodo[] = [];
  rondas.forEach((ronda, columna) => {
    const deLaRonda = partidos
      .filter((p) => p.ronda === ronda)
      .map((partido) => {
        const previos = nodos.filter((n) => n.partido.siguienteGanador?.partido === partido.clave);
        // Sin partido anterior en este cuadro (sus parejas bajan del de ganadores): por orden
        const y = previos.length ? previos.reduce((s, n) => s + n.y, 0) / previos.length : partido.posicion * paso;
        return { partido, y };
      })
      .sort((a, b) => a.y - b.y || a.partido.posicion - b.partido.posicion);
    let libre = 0;
    for (const { partido, y } of deLaRonda) {
      const sitio = Math.max(y, libre);
      libre = sitio + paso;
      nodos.push({ partido, x: columna * (ANCHO_PARTIDO + SEP_X), y: sitio });
    }
  });
  return {
    nodos,
    lineas: unir(nodos),
    rondas: rondas.length,
    ancho: rondas.length ? rondas.length * ANCHO_PARTIDO + (rondas.length - 1) * SEP_X : 0,
    alto: Math.max(0, ...nodos.map((n) => n.y + ALTO_PARTIDO)),
  };
};

/**
 * Coloca los partidos de un cuadro eliminatorio: una columna por ronda y cada
 * partido centrado entre los dos de los que salen sus parejas.
 * Recibe solo los partidos de fase "cuadro" de una categoría.
 */
export const disponerCuadro = (partidos: PartidoDTO[]) => {
  if (partidos.some((p) => p.cuadro === "perdedores" || p.cuadro === "final")) return disponerEnlazado(partidos);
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

  const lineas = unir(nodos);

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

/**
 * Clave de traducción de la cabecera de una ronda. En doble eliminación las
 * rondas van numeradas: "final" solo es la que juegan las campeonas de cada cuadro.
 */
export const etiquetaRonda = (partidos: PartidoDTO[], ronda: number, total: number) => {
  const cuadro = partidos[0]?.cuadro;
  return cuadro === "final" ? "final" : cuadro ? "ronda" : nombreRonda(ronda, total);
};

/** Clave de traducción del nombre de una ronda, contando desde la final */
export const nombreRonda = (ronda: number, total: number) =>
  (["final", "semifinales", "cuartos", "octavos"] as const)[total - ronda] ?? "ronda";
