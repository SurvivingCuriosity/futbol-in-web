import { render, screen, within } from "@testing-library/react";
import { ParejaDTO, TorneoDTO } from "../types";
import { MiResultado, Podio } from "./FinalTorneo";

const pareja = (id: string, nombre: string, puestoFinal: number | null = null, extra: Partial<ParejaDTO> = {}): ParejaDTO => ({
  id, nombre, categoriaId: "cat", equipoId: null, color: null, fotoUrl: null,
  jugadores: [{ userId: null, nombre: `${nombre} 1` }, { userId: null, nombre: `${nombre} 2` }],
  cabezaDeSerie: null, estado: "activa", puestoFinal, ...extra,
});
const torneo = (extra: Partial<TorneoDTO> = {}): TorneoDTO => ({
  id: "t1", tipo: "bar", nombre: "Torneo del Bar Pepe", fecha: "2027-01-10T12:00:00.000Z",
  estado: "finalizado", visibilidad: "publico", spot: null, inscripcionAbierta: false,
  modosInscripcion: ["manual"], pausado: false, version: 1, mesas: [{ numero: 1 }],
  categorias: [{
    id: "cat", nombre: "General", formato: "eliminatoria", fase: "finalizada", numGrupos: null, pasan: null,
    formatoGrupos: null, formatoCuadro: { golesPorJuego: 7, mejorDe: 1 }, tercerPuesto: true, grupos: [],
  }],
  parejas: [pareja("p1", "Los Zurdos", 2), pareja("p2", "Doble Pared", 1), pareja("p3", "Tiki Taka", 4), pareja("p4", "Ana y Pablo", 3), pareja("p5", "Los Demo")],
  partidos: [], miRol: null, miParejaId: null, misAvisos: [], ...extra,
});

describe("Podio", () => {
  it("terminado el torneo, enseña la clasificación por puesto, con sus jugadores", () => {
    render(<Podio torneo={torneo()} />);
    const podio = within(screen.getByRole("region", { name: "Clasificación final" }));
    expect(podio.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "1.ºDoble ParedDoble Pared 1 · Doble Pared 2Campeones",
      "2.ºLos ZurdosLos Zurdos 1 · Los Zurdos 2",
      "3.ºAna y PabloAna y Pablo 1 · Ana y Pablo 2",
      "4.ºTiki TakaTiki Taka 1 · Tiki Taka 2",
    ]);
  });

  it("sin tercer puesto jugado solo salen campeón y subcampeón", () => {
    render(<Podio torneo={torneo({ parejas: [pareja("p1", "Los Zurdos", 2), pareja("p2", "Doble Pared", 1), pareja("p3", "Tiki Taka")] })} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("mientras se juega no hay clasificación", () => {
    const { container } = render(<Podio torneo={torneo({ estado: "en_curso", parejas: [pareja("p1", "Los Zurdos")] })} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("MiResultado: cómo le ha ido a quien juega", () => {
  it.each([
    [1, "¡Habéis ganado el torneo!"],
    [2, "Habéis quedado segundos"],
    [3, "Habéis quedado terceros"],
    [4, "Habéis quedado cuartos"],
  ])("puesto %i", (puesto, texto) => {
    const t = torneo();
    const mia = t.parejas.find((p) => p.puestoFinal === puesto)!;
    render(<MiResultado torneo={{ ...t, miParejaId: mia.id }} />);
    expect(screen.getByText(texto)).toBeInTheDocument();
  });

  it("eliminada con el torneo aún en juego: se lo dice y le deja seguirlo", () => {
    const base = torneo();
    render(<MiResultado torneo={torneo({ estado: "en_curso", miParejaId: "p5", categorias: [{ ...base.categorias[0], fase: "cuadro" }] })} />);
    expect(screen.getByText("Habéis quedado eliminados")).toBeInTheDocument();
    expect(screen.getByText("No os quedan partidos. Podéis seguir el torneo aquí.")).toBeInTheDocument();
  });

  it("sin puesto al acabar, también fue eliminada", () => {
    render(<MiResultado torneo={torneo({ miParejaId: "p5" })} />);
    expect(screen.getByText("Habéis quedado eliminados")).toBeInTheDocument();
  });

  it("una pareja retirada lo ve como retirada", () => {
    const base = torneo();
    render(<MiResultado torneo={torneo({ estado: "en_curso", miParejaId: "p5", parejas: [...base.parejas.slice(0, 4), pareja("p5", "Los Demo", null, { estado: "retirada" })] })} />);
    expect(screen.getByText("Vuestra pareja está retirada del torneo")).toBeInTheDocument();
  });

  it.each([
    ["le queda algo por hacer", { estado: "en_curso" as const, miParejaId: "p5", misAvisos: [{ tipo: "espera" as const, motivo: "grupos" as const, torneoId: "t1", torneo: "x" }] }],
    ["no juega", { miParejaId: null }],
    ["el torneo no ha empezado", { estado: "inscripcion" as const, miParejaId: "p5" }],
  ])("no dice nada si %s", (_, extra) => {
    const { container } = render(<MiResultado torneo={torneo(extra)} />);
    expect(container).toBeEmptyDOMElement();
  });
});
