import { Formato, Juego } from "../types";

/** Lo escrito en el formulario para un juego: texto, porque puede estar vacío o a medias */
export type FilaMarcador = { a: string; b: string };

export type Lectura = {
  /** Los juegos válidos hasta que alguien gana el partido */
  juegos: Juego[];
  ganador: "a" | "b" | null;
  /** `goles`: un juego no cumple la regla; `faltan`: aún no ha ganado nadie */
  error: "goles" | "faltan" | null;
  /** Cuántos juegos hay que enseñar: los jugados y, si no hay ganador, el siguiente */
  filas: number;
};

const entero = (texto: string) => (/^\d+$/.test(texto.trim()) ? Number(texto) : NaN);

/**
 * Convierte lo escrito en un resultado, con las mismas reglas que la API
 * (`validarJuegos`): cada juego lo gana quien llega a los goles, y el partido
 * quien gana la mayoría de juegos.
 */
export const leerMarcador = (filas: FilaMarcador[], { golesPorJuego, mejorDe }: Formato): Lectura => {
  const necesarios = Math.ceil(mejorDe / 2);
  const juegos: Juego[] = [];
  let [a, b] = [0, 0];

  for (const fila of filas.slice(0, mejorDe)) {
    if (!fila.a.trim() || !fila.b.trim()) break;
    const juego = { a: entero(fila.a), b: entero(fila.b) };
    const [max, min] = juego.a > juego.b ? [juego.a, juego.b] : [juego.b, juego.a];
    if (Number.isNaN(juego.a) || Number.isNaN(juego.b) || max !== golesPorJuego || min === max) {
      return { juegos, ganador: null, error: "goles", filas: juegos.length + 1 };
    }
    juegos.push(juego);
    if (juego.a > juego.b) a++;
    else b++;
    // Lo que haya escrito después de decidirse el partido no cuenta
    if (a === necesarios || b === necesarios) {
      return { juegos, ganador: a > b ? "a" : "b", error: null, filas: juegos.length };
    }
  }
  return { juegos, ganador: null, error: "faltan", filas: Math.min(juegos.length + 1, mejorDe) };
};
