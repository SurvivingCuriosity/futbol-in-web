import { leerMarcador } from "./marcador";

const UNO = { golesPorJuego: 7, mejorDe: 1 as const };
const TRES = { golesPorJuego: 7, mejorDe: 3 as const };
const fila = (a: string, b: string) => ({ a, b });

describe("leerMarcador", () => {
  it("a un juego: vale cuando uno llega a los goles y el otro se queda por debajo", () => {
    expect(leerMarcador([fila("7", "3")], UNO)).toEqual({ juegos: [{ a: 7, b: 3 }], ganador: "a", error: null, filas: 1 });
    expect(leerMarcador([fila("0", "7")], UNO)).toMatchObject({ ganador: "b", error: null });
  });

  it.each([["7", "7"], ["5", "3"], ["8", "2"], ["7", "-1"], ["7", "2.5"], ["siete", "2"]])("no vale %s-%s", (a, b) => {
    expect(leerMarcador([fila(a, b)], UNO)).toMatchObject({ ganador: null, error: "goles" });
  });

  it("sin nada escrito, o a medio escribir, falta el resultado", () => {
    expect(leerMarcador([fila("", "")], UNO)).toMatchObject({ juegos: [], ganador: null, error: "faltan" });
    expect(leerMarcador([fila("7", "")], UNO)).toMatchObject({ ganador: null, error: "faltan" });
  });

  it("al mejor de 3: gana quien gana 2 juegos, y se piden los juegos de uno en uno", () => {
    expect(leerMarcador([fila("", ""), fila("", ""), fila("", "")], TRES)).toMatchObject({ filas: 1 });
    expect(leerMarcador([fila("7", "3"), fila("", ""), fila("", "")], TRES)).toMatchObject({ ganador: null, error: "faltan", filas: 2 });
    // 2-0: no hace falta el tercero
    expect(leerMarcador([fila("7", "3"), fila("7", "5"), fila("", "")], TRES)).toEqual({
      juegos: [{ a: 7, b: 3 }, { a: 7, b: 5 }], ganador: "a", error: null, filas: 2,
    });
    // 1-1: se decide en el tercero
    expect(leerMarcador([fila("7", "3"), fila("2", "7"), fila("", "")], TRES)).toMatchObject({ ganador: null, filas: 3 });
    expect(leerMarcador([fila("7", "3"), fila("2", "7"), fila("6", "7")], TRES)).toMatchObject({ ganador: "b", error: null, filas: 3 });
  });

  it("lo escrito en un juego que ya no hace falta no cuenta", () => {
    expect(leerMarcador([fila("7", "3"), fila("7", "5"), fila("7", "0")], TRES)).toMatchObject({ juegos: [{ a: 7, b: 3 }, { a: 7, b: 5 }], ganador: "a", error: null });
  });
});
