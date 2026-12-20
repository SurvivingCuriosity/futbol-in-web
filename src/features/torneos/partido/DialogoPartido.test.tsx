import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ParejaDTO, PartidoDTO, TorneoDTO } from "../types";
import { DialogoPartido } from "./DialogoPartido";

const pareja = (id: string, nombre: string): ParejaDTO => ({
  id, nombre, categoriaId: "cat", equipoId: null, color: null, fotoUrl: null,
  jugadores: [{ userId: null, nombre: `${nombre} 1` }, { userId: null, nombre: `${nombre} 2` }],
  cabezaDeSerie: null, estado: "activa", puestoFinal: null,
});
const partido = (extra: Partial<PartidoDTO> = {}): PartidoDTO => ({
  id: "m1", clave: "c-r1-0", categoriaId: "cat", fase: "cuadro", ronda: 1, posicion: 0,
  parejaA: "p1", parejaB: "p2", estado: "llamado", juegos: [], ganador: null, mesa: 1,
  formato: { golesPorJuego: 7, mejorDe: 1 }, enviadoPor: null, confirmarAntesDe: null, llamadoEn: null, ...extra,
});
const torneo = (p: PartidoDTO, extra: Partial<TorneoDTO> = {}): TorneoDTO => ({
  id: "t1", tipo: "bar", nombre: "Torneo del Bar Pepe", fecha: "2027-01-10T12:00:00.000Z",
  estado: "en_curso", visibilidad: "publico", spot: null, inscripcionAbierta: false,
  modosInscripcion: ["manual"], pausado: false, version: 1, mesas: [{ numero: 1 }, { numero: 2 }],
  categorias: [{
    id: "cat", nombre: "General", formato: "eliminatoria", fase: "cuadro", numGrupos: null, pasan: null,
    formatoGrupos: null, formatoCuadro: { golesPorJuego: 7, mejorDe: 1 }, tercerPuesto: false, grupos: [],
  }],
  parejas: [pareja("p1", "Los Zurdos"), pareja("p2", "Doble Pared")],
  partidos: [p], miRol: null, miParejaId: null, ...extra,
});

const fetchMock = vi.fn();
const onCerrar = vi.fn();
const llamada = (n = 0) => {
  const [url, o] = fetchMock.mock.calls[n];
  return { url: String(url), metodo: o.method, cuerpo: o.body ? JSON.parse(o.body) : undefined };
};
const pintar = (p: PartidoDTO, extra: Partial<TorneoDTO> = {}) => {
  render(<DialogoPartido torneo={torneo(p, extra)} partido={p} onCerrar={onCerrar} />);
  return within(screen.getByRole("dialog", { name: "Los Zurdos contra Doble Pared" }));
};
const goles = (d: ReturnType<typeof pintar>, juego: number, nombre: string) =>
  d.getByRole("spinbutton", { name: `Goles de ${nombre}, juego ${juego}` });
const JUGADOR = { miParejaId: "p1" };
const ORGA = { miRol: "creador" as const };

describe("DialogoPartido", () => {
  beforeEach(() => {
    onCerrar.mockReset();
    fetchMock.mockReset().mockImplementation(async () => new Response(JSON.stringify({ data: {} })));
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("dice qué se juega: la mesa y a cuánto", () => {
    const d = pintar(partido({ formato: { golesPorJuego: 9, mejorDe: 3 } }));
    expect(d.getByText("Mesa 1 · Al mejor de 3 juegos, a 9 goles")).toBeInTheDocument();
  });

  describe("quien juega el partido", () => {
    it("mete el resultado y se manda para que el rival lo confirme", async () => {
      const d = pintar(partido(), JUGADOR);
      await userEvent.type(goles(d, 1, "Los Zurdos"), "7");
      await userEvent.type(goles(d, 1, "Doble Pared"), "3");
      await userEvent.click(d.getByRole("button", { name: "Enviar resultado" }));

      expect(llamada()).toEqual({ url: expect.stringMatching(/\/torneos\/t1\/partidos\/m1\/resultado$/), metodo: "POST", cuerpo: { juegos: [{ a: 7, b: 3 }] } });
      expect(onCerrar).toHaveBeenCalled();
    });

    it("al mejor de 3 pide los juegos de uno en uno y manda solo los jugados", async () => {
      const d = pintar(partido({ formato: { golesPorJuego: 7, mejorDe: 3 } }), JUGADOR);
      expect(d.queryByRole("spinbutton", { name: /juego 2/ })).not.toBeInTheDocument();
      await userEvent.type(goles(d, 1, "Los Zurdos"), "7");
      await userEvent.type(goles(d, 1, "Doble Pared"), "3");
      await userEvent.type(goles(d, 2, "Los Zurdos"), "7");
      await userEvent.type(goles(d, 2, "Doble Pared"), "5");
      expect(d.queryByRole("spinbutton", { name: /juego 3/ })).not.toBeInTheDocument();
      await userEvent.click(d.getByRole("button", { name: "Enviar resultado" }));
      expect(llamada().cuerpo).toEqual({ juegos: [{ a: 7, b: 3 }, { a: 7, b: 5 }] });
    });

    it("no manda un marcador imposible y explica la regla", async () => {
      const d = pintar(partido(), JUGADOR);
      await userEvent.type(goles(d, 1, "Los Zurdos"), "5");
      await userEvent.type(goles(d, 1, "Doble Pared"), "3");
      await userEvent.click(d.getByRole("button", { name: "Enviar resultado" }));
      expect(fetchMock).not.toHaveBeenCalled();
      expect(d.getByText("Cada juego lo gana quien llega a 7 goles.")).toBeInTheDocument();
    });

    it("si lo envió el rival, ve el marcador y lo confirma o lo rechaza", async () => {
      const enviado = partido({ estado: "enviado", juegos: [{ a: 3, b: 7 }], enviadoPor: "p2" });
      const d = pintar(enviado, JUGADOR);
      expect(d.getByText("Doble Pared ha enviado este resultado. ¿Es correcto?")).toBeInTheDocument();
      expect(d.getByRole("row", { name: /Los Zurdos\s*3/ })).toBeInTheDocument();
      await userEvent.click(d.getByRole("button", { name: "Confirmar" }));
      expect(llamada()).toMatchObject({ url: expect.stringMatching(/\/partidos\/m1\/confirmar$/), metodo: "POST" });
    });

    it("rechazarlo lo deja en manos de quien organiza", async () => {
      const d = pintar(partido({ estado: "enviado", juegos: [{ a: 3, b: 7 }], enviadoPor: "p2" }), JUGADOR);
      await userEvent.click(d.getByRole("button", { name: "No es correcto" }));
      // Pregunta antes: un toque por error no abre una disputa
      await userEvent.click(within(screen.getByRole("dialog", { name: "¿El resultado no es correcto?" })).getByRole("button", { name: "Sí, no es correcto" }));
      expect(llamada()).toMatchObject({ url: expect.stringMatching(/\/partidos\/m1\/rechazar$/), metodo: "POST" });
    });

    it("si lo envió él, solo le queda esperar", () => {
      const d = pintar(partido({ estado: "enviado", juegos: [{ a: 7, b: 3 }], enviadoPor: "p1" }), JUGADOR);
      expect(d.getByText("Resultado enviado. Falta que Doble Pared lo confirme.")).toBeInTheDocument();
      expect(d.queryByRole("button", { name: "Confirmar" })).not.toBeInTheDocument();
      expect(d.queryByRole("spinbutton")).not.toBeInTheDocument();
    });

    it("en disputa no puede tocar nada: lo resuelve quien organiza", () => {
      const d = pintar(partido({ estado: "disputa", juegos: [{ a: 7, b: 3 }], enviadoPor: "p1" }), JUGADOR);
      expect(d.getByText("Las parejas no están de acuerdo. Lo resuelve quien organiza.")).toBeInTheDocument();
      expect(d.queryByRole("spinbutton")).not.toBeInTheDocument();
    });
  });

  describe("quien solo mira", () => {
    it("ve el resultado juego a juego y nada que tocar", () => {
      const d = pintar(partido({ estado: "finalizado", juegos: [{ a: 7, b: 3 }, { a: 2, b: 7 }, { a: 7, b: 6 }], ganador: "p1", formato: { golesPorJuego: 7, mejorDe: 3 } }));
      expect(d.getByRole("row", { name: /Los Zurdos\s*7\s*2\s*7/ })).toBeInTheDocument();
      expect(d.getByRole("row", { name: /Doble Pared\s*3\s*7\s*6/ })).toBeInTheDocument();
      expect(d.queryByRole("spinbutton")).not.toBeInTheDocument();
      expect(d.queryByRole("button", { name: /resultado/i })).not.toBeInTheDocument();
    });

    it("un partido sin jugar no tiene marcador que enseñar", () => {
      const d = pintar(partido());
      expect(d.getByText("Todavía no se ha jugado.")).toBeInTheDocument();
    });

    it("si falta un rival por decidir, lo dice", () => {
      const p = partido({ parejaB: null, estado: "pendiente", mesa: null });
      render(<DialogoPartido torneo={torneo(p, ORGA)} partido={p} onCerrar={onCerrar} />);
      const d = within(screen.getByRole("dialog", { name: "Los Zurdos contra Por decidir" }));
      expect(d.getByText("Falta por decidir un rival.")).toBeInTheDocument();
      expect(d.queryByRole("spinbutton")).not.toBeInTheDocument();
    });
  });

  describe("quien organiza o arbitra", () => {
    it("mete el resultado y vale al momento", async () => {
      const d = pintar(partido(), ORGA);
      await userEvent.type(goles(d, 1, "Los Zurdos"), "7");
      await userEvent.type(goles(d, 1, "Doble Pared"), "0");
      await userEvent.click(d.getByRole("button", { name: "Guardar resultado" }));
      expect(llamada().cuerpo).toEqual({ juegos: [{ a: 7, b: 0 }] });
    });

    it("resuelve una disputa poniendo el resultado bueno, partiendo del que se envió", async () => {
      const d = pintar(partido({ estado: "disputa", juegos: [{ a: 7, b: 3 }], enviadoPor: "p1" }), { miRol: "arbitro" });
      expect(goles(d, 1, "Los Zurdos")).toHaveValue(7);
      await userEvent.clear(goles(d, 1, "Los Zurdos"));
      await userEvent.type(goles(d, 1, "Los Zurdos"), "5");
      await userEvent.clear(goles(d, 1, "Doble Pared"));
      await userEvent.type(goles(d, 1, "Doble Pared"), "7");
      await userEvent.click(d.getByRole("button", { name: "Guardar resultado" }));
      expect(llamada().cuerpo).toEqual({ juegos: [{ a: 5, b: 7 }] });
    });

    it("un partido terminado se puede corregir, pero hay que pedirlo", async () => {
      const d = pintar(partido({ estado: "finalizado", juegos: [{ a: 7, b: 3 }], ganador: "p1" }), ORGA);
      expect(d.queryByRole("spinbutton")).not.toBeInTheDocument();
      await userEvent.click(d.getByRole("button", { name: "Corregir resultado" }));
      expect(goles(d, 1, "Doble Pared")).toHaveValue(3);
    });

    it("un partido de grupos ya no se corrige con el cuadro abierto, y se dice por qué", () => {
      const jugado = { estado: "finalizado" as const, juegos: [{ a: 7, b: 3 }], ganador: "p1", fase: "grupos" as const };
      const d = pintar(partido(jugado), ORGA);
      expect(d.queryByRole("button", { name: "Corregir resultado" })).not.toBeInTheDocument();
      expect(d.getByText("El cuadro ya está abierto: los resultados de grupos no se pueden cambiar.")).toBeInTheDocument();
    });

    it("si la API no acepta el resultado, enseña el motivo y no cierra", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "El partido siguiente ya ha empezado: no se puede corregir" }), { status: 409 }));
      const d = pintar(partido(), ORGA);
      await userEvent.type(goles(d, 1, "Los Zurdos"), "7");
      await userEvent.type(goles(d, 1, "Doble Pared"), "0");
      await userEvent.click(d.getByRole("button", { name: "Guardar resultado" }));
      expect(await d.findByRole("alert")).toHaveTextContent("El partido siguiente ya ha empezado");
      expect(onCerrar).not.toHaveBeenCalled();
    });

    it("da el partido por perdido a la pareja que no se presenta, tras confirmarlo", async () => {
      const d = pintar(partido(), ORGA);
      await userEvent.click(d.getByRole("button", { name: "No se ha presentado Doble Pared" }));
      expect(fetchMock).not.toHaveBeenCalled();
      await userEvent.click(within(screen.getByRole("dialog", { name: "¿Doble Pared no se ha presentado?" })).getByRole("button", { name: "Sí, pierde el partido" }));
      expect(llamada()).toEqual({ url: expect.stringMatching(/\/partidos\/m1\/no-presentado$/), metodo: "POST", cuerpo: { parejaId: "p2" } });
    });

    it("quien arbitra no cambia mesas; quien organiza sí", async () => {
      const arbitro = pintar(partido(), { miRol: "arbitro" });
      expect(arbitro.queryByLabelText("Mesa")).not.toBeInTheDocument();
    });

    it("cambia el partido de mesa o lo devuelve a la cola", async () => {
      const d = pintar(partido(), ORGA);
      expect(d.getByLabelText("Mesa")).toHaveValue("1");
      await userEvent.selectOptions(d.getByLabelText("Mesa"), "Mesa 2");
      expect(llamada()).toEqual({ url: expect.stringMatching(/\/partidos\/m1\/mesa$/), metodo: "POST", cuerpo: { mesa: 2 } });
      await userEvent.selectOptions(d.getByLabelText("Mesa"), "Sin mesa (a la cola)");
      expect(llamada(1).cuerpo).toEqual({ mesa: null });
    });

    it("con el partido terminado no ofrece ni mesa ni no presentado", () => {
      const d = pintar(partido({ estado: "finalizado", juegos: [{ a: 7, b: 3 }], ganador: "p1", mesa: null }), ORGA);
      expect(d.queryByLabelText("Mesa")).not.toBeInTheDocument();
      expect(d.queryByRole("button", { name: /No se ha presentado/ })).not.toBeInTheDocument();
    });
  });
});
