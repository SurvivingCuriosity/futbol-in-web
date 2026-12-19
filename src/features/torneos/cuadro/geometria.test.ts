import { PartidoDTO } from "../types";
import { ajustar, ALTO_PARTIDO, ANCHO_PARTIDO, disponerCuadro, ESCALA_MAX, ESCALA_MIN, nombreRonda, zoomEn } from "./geometria";

const partido = (ronda: number, posicion: number, extra: Partial<PartidoDTO> = {}): PartidoDTO => ({
  id: `c-r${ronda}-${posicion}`,
  clave: `c-r${ronda}-${posicion}`,
  categoriaId: "cat",
  fase: "cuadro",
  ronda,
  posicion,
  parejaA: "a",
  parejaB: "b",
  estado: "pendiente",
  juegos: [],
  ganador: null,
  mesa: null,
  enviadoPor: null,
  confirmarAntesDe: null,
  llamadoEn: null,
  ...extra,
});

/** Cuadro completo de `rondas` rondas, con sus enlaces al partido siguiente */
const cuadro = (rondas: number) =>
  Array.from({ length: rondas }, (_, r) =>
    Array.from({ length: 2 ** (rondas - r - 1) }, (_, pos) =>
      partido(r + 1, pos, {
        siguienteGanador:
          r + 1 < rondas
            ? { partido: `c-r${r + 2}-${pos >> 1}`, lado: pos % 2 ? "B" : "A" }
            : undefined,
      })
    )
  ).flat();

describe("zoomEn", () => {
  it("mantiene bajo el dedo el mismo punto del cuadro", () => {
    const antes = { x: 40, y: -20, escala: 1 };
    const dedo = { x: 200, y: 150 };
    const despues = zoomEn(antes, dedo, 1.5);
    const enContenido = (v: typeof antes) => ({
      x: (dedo.x - v.x) / v.escala,
      y: (dedo.y - v.y) / v.escala,
    });
    expect(despues.escala).toBe(1.5);
    expect(enContenido(despues).x).toBeCloseTo(enContenido(antes).x);
    expect(enContenido(despues).y).toBeCloseTo(enContenido(antes).y);
  });

  it("no pasa de los límites de zoom", () => {
    const vista = { x: 0, y: 0, escala: 1 };
    expect(zoomEn(vista, { x: 0, y: 0 }, 100).escala).toBe(ESCALA_MAX);
    expect(zoomEn(vista, { x: 0, y: 0 }, 0.001).escala).toBe(ESCALA_MIN);
  });
});

describe("ajustar", () => {
  it("encoge un cuadro grande hasta que cabe entero y lo centra", () => {
    const v = ajustar({ ancho: 2000, alto: 1000 }, { ancho: 500, alto: 500 });
    expect(v.escala).toBeCloseTo(0.25);
    expect(v.x).toBeCloseTo(0);
    expect(v.y).toBeCloseTo((500 - 1000 * 0.25) / 2);
  });

  it("no amplía un cuadro pequeño por encima de su tamaño real", () => {
    const v = ajustar({ ancho: 200, alto: 100 }, { ancho: 1000, alto: 800 });
    expect(v.escala).toBe(1);
    expect(v.x).toBe(400);
  });
});

describe("disponerCuadro", () => {
  it("pone cada ronda en una columna más a la derecha", () => {
    const { nodos } = disponerCuadro(cuadro(3));
    const x = (ronda: number) => nodos.find((n) => n.partido.ronda === ronda)!.x;
    expect(x(1)).toBeLessThan(x(2));
    expect(x(2)).toBeLessThan(x(3));
    expect(new Set(nodos.filter((n) => n.partido.ronda === 1).map((n) => n.x)).size).toBe(1);
  });

  it("centra cada partido entre los dos de los que vienen sus parejas", () => {
    const { nodos } = disponerCuadro(cuadro(3));
    const y = (id: string) => nodos.find((n) => n.partido.id === id)!.y;
    expect(y("c-r2-0")).toBeCloseTo((y("c-r1-0") + y("c-r1-1")) / 2);
    expect(y("c-r3-0")).toBeCloseTo((y("c-r2-0") + y("c-r2-1")) / 2);
  });

  it("une con una línea cada partido con el siguiente", () => {
    const { lineas, nodos, ancho, alto } = disponerCuadro(cuadro(3));
    expect(lineas).toHaveLength(6);
    expect(nodos).toHaveLength(7);
    expect(ancho).toBeGreaterThan(0);
    expect(alto).toBeGreaterThan(0);
  });

  it("no dibuja las exenciones: quien pasa sin jugar aparece ya en la ronda siguiente", () => {
    const ps = cuadro(2);
    ps[0] = { ...ps[0], parejaB: null, estado: "finalizado", ganador: "a" };
    const { nodos, lineas } = disponerCuadro(ps);
    expect(nodos.map((n) => n.partido.id)).toEqual(["c-r1-1", "c-r2-0"]);
    expect(lineas).toHaveLength(1);
  });

  it("coloca el tercer puesto debajo de la final", () => {
    const tercero = partido(2, 1, { id: "c-3", clave: "c-3" });
    const { nodos } = disponerCuadro([...cuadro(2), tercero]);
    const final = nodos.find((n) => n.partido.id === "c-r2-0")!;
    const n3 = nodos.find((n) => n.partido.id === "c-3")!;
    expect(n3.x).toBe(final.x);
    expect(n3.y).toBeGreaterThan(final.y);
  });
});

describe("nombreRonda", () => {
  it("nombra las últimas rondas y numera las anteriores", () => {
    expect(nombreRonda(5, 5)).toBe("final");
    expect(nombreRonda(4, 5)).toBe("semifinales");
    expect(nombreRonda(3, 5)).toBe("cuartos");
    expect(nombreRonda(2, 5)).toBe("octavos");
    expect(nombreRonda(1, 5)).toBe("ronda");
  });
});

describe("disponerCuadro: cuadro de perdedores", () => {
  const perdedores = (clave: string, siguiente?: string): PartidoDTO => {
    const [, ronda, posicion] = clave.match(/r(\d+)-(\d+)/)!.map(Number);
    return partido(ronda, posicion, {
      id: clave, clave, cuadro: "perdedores",
      siguienteGanador: siguiente ? { partido: siguiente, lado: "A" } : undefined,
    });
  };
  /** El de 8 parejas: dos partidos, dos que reciben a quien baja, uno, y otro que recibe */
  const ocho = [
    perdedores("p-r1-0", "p-r2-0"), perdedores("p-r1-1", "p-r2-1"),
    perdedores("p-r2-0", "p-r3-0"), perdedores("p-r2-1", "p-r3-0"),
    perdedores("p-r3-0", "p-r4-0"), perdedores("p-r4-0", "f"),
  ];
  const y = (nodos: { partido: PartidoDTO; y: number }[], id: string) => nodos.find((n) => n.partido.id === id)!.y;

  it("una columna por ronda, aunque las rondas no se reduzcan a la mitad", () => {
    const { nodos, rondas, ancho } = disponerCuadro(ocho);
    expect(rondas).toBe(4);
    expect(new Set(nodos.map((n) => n.x)).size).toBe(4);
    expect(ancho).toBe(4 * ANCHO_PARTIDO + 3 * 56);
  });

  it("quien recibe a una pareja que baja queda a la altura del partido del que viene la otra", () => {
    const { nodos, lineas } = disponerCuadro(ocho);
    expect(y(nodos, "p-r2-0")).toBe(y(nodos, "p-r1-0"));
    expect(y(nodos, "p-r3-0")).toBeCloseTo((y(nodos, "p-r2-0") + y(nodos, "p-r2-1")) / 2);
    expect(y(nodos, "p-r4-0")).toBe(y(nodos, "p-r3-0"));
    expect(lineas).toHaveLength(5);
  });

  it("dos partidos de la misma ronda nunca se pisan", () => {
    // p-r2-1 no viene de ningún partido de este cuadro: sus dos parejas bajan de ganadores
    const { nodos } = disponerCuadro([perdedores("p-r1-0", "p-r2-0"), perdedores("p-r2-0", "p-r3-0"), perdedores("p-r2-1", "p-r3-0"), perdedores("p-r3-0")]);
    expect(Math.abs(y(nodos, "p-r2-0") - y(nodos, "p-r2-1"))).toBeGreaterThanOrEqual(ALTO_PARTIDO);
  });

  it("la final, sola, ocupa una única columna", () => {
    const { nodos, ancho } = disponerCuadro([partido(9, 0, { id: "f", clave: "f", cuadro: "final" })]);
    expect(nodos).toEqual([expect.objectContaining({ x: 0, y: 0 })]);
    expect(ancho).toBe(ANCHO_PARTIDO);
  });
});
