import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ParejaDTO, PartidoDTO, TorneoDTO } from "../types";
import { MesaControl } from "./MesaControl";

const AHORA = new Date("2027-01-10T12:10:00.000Z").getTime();
const hace = (min: number) => new Date(AHORA - min * 60_000).toISOString();

const pareja = (id: string, nombre: string): ParejaDTO => ({
  id, nombre, categoriaId: "cat", equipoId: null, color: null, fotoUrl: null,
  jugadores: [], cabezaDeSerie: null, estado: "activa", puestoFinal: null,
});
const partido = (id: string, a: string | null, b: string | null, extra: Partial<PartidoDTO> = {}): PartidoDTO => ({
  id, clave: id, categoriaId: "cat", fase: "cuadro", ronda: 1, posicion: 0, parejaA: a, parejaB: b,
  estado: "pendiente", juegos: [], ganador: null, mesa: null, enviadoPor: null, confirmarAntesDe: null, llamadoEn: null, ...extra,
});
const torneo = (partidos: PartidoDTO[], extra: Partial<TorneoDTO> = {}): TorneoDTO => ({
  id: "t1", tipo: "bar", nombre: "Torneo del Bar Pepe", fecha: "2027-01-10T12:00:00.000Z",
  estado: "en_curso", visibilidad: "publico", spot: null, inscripcionAbierta: false,
  modosInscripcion: ["manual"], pausado: false, version: 1, mesas: [{ numero: 1 }, { numero: 2 }],
  categorias: [{
    id: "cat", nombre: "General", formato: "eliminatoria", fase: "cuadro", numGrupos: null, pasan: null,
    formatoGrupos: null, formatoCuadro: { golesPorJuego: 7, mejorDe: 1 }, tercerPuesto: false, grupos: [],
  }],
  parejas: [pareja("p1", "Los Zurdos"), pareja("p2", "Doble Pared"), pareja("p3", "Tiki Taka"), pareja("p4", "Ana y Pablo"), pareja("p5", "Los Demo"), pareja("p6", "Feee")],
  partidos, miRol: "creador", miParejaId: null, ...extra,
});

const fetchMock = vi.fn();
const onPartido = vi.fn();
const pintar = (t: TorneoDTO) => render(<MesaControl torneo={t} onPartido={onPartido} ahora={AHORA} />);
const mesa = (n: number) => within(screen.getByRole("region", { name: `Mesa ${n}` }));

describe("MesaControl", () => {
  beforeEach(() => {
    onPartido.mockReset();
    fetchMock.mockReset().mockImplementation(async () => new Response(JSON.stringify({ data: {} })));
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  describe("mesas", () => {
    it("cada mesa enseña el partido que tiene y cuánto lleva llamado", () => {
      pintar(torneo([partido("m1", "p1", "p2", { estado: "llamado", mesa: 1, llamadoEn: hace(3) })]));
      expect(mesa(1).getByText("Los Zurdos")).toBeInTheDocument();
      expect(mesa(1).getByText("Doble Pared")).toBeInTheDocument();
      expect(mesa(1).getByText("Llamado hace 3 min")).toBeInTheDocument();
    });

    it("una mesa sin partido está libre", () => {
      pintar(torneo([partido("m1", "p1", "p2", { estado: "llamado", mesa: 1, llamadoEn: hace(3) })]));
      expect(mesa(2).getByText("Libre")).toBeInTheDocument();
    });

    it("tocar el partido de una mesa lo abre, con todas sus acciones", async () => {
      const m1 = partido("m1", "p1", "p2", { estado: "llamado", mesa: 1, llamadoEn: hace(3) });
      pintar(torneo([m1]));
      await userEvent.click(mesa(1).getByRole("button", { name: "Los Zurdos contra Doble Pared" }));
      expect(onPartido).toHaveBeenCalledWith(m1);
    });
  });

  describe("necesita atención", () => {
    it("avisa de un partido llamado que pasa de 5 minutos sin resultado", () => {
      pintar(torneo([
        partido("m1", "p1", "p2", { estado: "llamado", mesa: 1, llamadoEn: hace(6) }),
        partido("m2", "p3", "p4", { estado: "llamado", mesa: 2, llamadoEn: hace(4) }),
      ]));
      const avisos = within(screen.getByRole("region", { name: "Necesita tu atención" }));
      expect(avisos.getAllByRole("listitem")).toHaveLength(1);
      expect(avisos.getByText("Mesa 1: Los Zurdos contra Doble Pared lleva 6 min llamado")).toBeInTheDocument();
    });

    it("si ya están jugando se marca desde el aviso, y un partido en juego no avisa por mucho que dure", async () => {
      pintar(torneo([partido("m1", "p1", "p2", { estado: "llamado", mesa: 1, llamadoEn: hace(8) })]));
      await userEvent.click(screen.getByRole("button", { name: "Ya juegan" }));
      expect(fetchMock.mock.calls[0][0]).toMatch(/\/torneos\/t1\/partidos\/m1\/empezar$/);
      expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: "POST" });
    });

    it("un partido en juego no pide atención y su mesa dice que se está jugando", () => {
      pintar(torneo([partido("m1", "p1", "p2", { estado: "en_juego", mesa: 1, llamadoEn: hace(25) })]));
      expect(screen.queryByRole("region", { name: "Necesita tu atención" })).not.toBeInTheDocument();
      expect(mesa(1).getByText("Jugando")).toBeInTheDocument();
    });

    it("un resultado que espera a una pareja sin cuenta lo confirma quien lleva el torneo, con el mismo marcador", async () => {
      const conCuenta = { ...pareja("p2", "Doble Pared"), jugadores: [{ userId: "u1", nombre: "ana" }, { userId: null, nombre: "Pablo" }] };
      const sinCuenta = { ...pareja("p1", "Los Zurdos"), jugadores: [{ userId: null, nombre: "Juan" }, { userId: null, nombre: "Pepe" }] };
      const enviado = partido("m1", "p1", "p2", { estado: "enviado", juegos: [{ a: 3, b: 7 }], enviadoPor: "p2", mesa: 1 });
      pintar(torneo([enviado], { parejas: [sinCuenta, conCuenta] }));
      const avisos = within(screen.getByRole("region", { name: "Necesita tu atención" }));
      expect(avisos.getByText("Doble Pared dice 7-3 contra Los Zurdos, que no tiene cuenta. Confírmalo tú.")).toBeInTheDocument();

      await userEvent.click(avisos.getByRole("button", { name: "Confirmar" }));
      const [url, opciones] = fetchMock.mock.calls[0];
      expect(String(url)).toMatch(/\/torneos\/t1\/partidos\/m1\/resultado$/);
      expect(JSON.parse(opciones.body)).toEqual({ juegos: [{ a: 3, b: 7 }] });
    });

    it("si a la pareja que tiene que confirmar le queda alguna cuenta, quien lleva el torneo no interviene", () => {
      const conCuenta = { ...pareja("p1", "Los Zurdos"), jugadores: [{ userId: "u1", nombre: "ana" }, { userId: null, nombre: "Pablo" }] };
      pintar(torneo([partido("m1", "p1", "p2", { estado: "enviado", juegos: [{ a: 3, b: 7 }], enviadoPor: "p2", mesa: 1 })], { parejas: [conCuenta, pareja("p2", "Doble Pared")] }));
      expect(screen.queryByRole("region", { name: "Necesita tu atención" })).not.toBeInTheDocument();
    });

    it("avisa de los resultados en disputa y lleva a resolverlos", async () => {
      const disputa = partido("m1", "p1", "p2", { estado: "disputa", juegos: [{ a: 7, b: 3 }] });
      pintar(torneo([disputa]));
      const avisos = within(screen.getByRole("region", { name: "Necesita tu atención" }));
      expect(avisos.getByText("Los Zurdos contra Doble Pared: resultado en disputa")).toBeInTheDocument();
      await userEvent.click(avisos.getByRole("button", { name: "Resolver" }));
      expect(onPartido).toHaveBeenCalledWith(disputa);
    });

    it("sin nada pendiente no aparece", () => {
      pintar(torneo([partido("m1", "p1", "p2", { estado: "llamado", mesa: 1, llamadoEn: hace(1) })]));
      expect(screen.queryByRole("region", { name: "Necesita tu atención" })).not.toBeInTheDocument();
    });
  });

  describe("cola", () => {
    it("lista por orden los partidos listos para jugar que esperan mesa, y deja abrirlos", async () => {
      const espera = partido("m3", "p5", "p6", { posicion: 2 });
      pintar(torneo([
        partido("m1", "p1", "p2", { estado: "llamado", mesa: 1, llamadoEn: hace(1) }),
        partido("m2", "p3", "p4", { posicion: 1 }),
        espera,
        partido("m4", "p1", null, { ronda: 2 }),
        partido("m5", "p3", "p5", { estado: "finalizado", ganador: "p3", juegos: [{ a: 7, b: 0 }] }),
      ]));
      const cola = within(screen.getByRole("region", { name: "En cola (2)" }));
      expect(cola.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["1Tiki Taka contra Ana y Pablo", "2Los Demo contra Feee"]);
      await userEvent.click(cola.getByRole("button", { name: /Los Demo contra Feee/ }));
      expect(onPartido).toHaveBeenCalledWith(espera);
    });

    it("sin partidos esperando lo dice", () => {
      pintar(torneo([partido("m1", "p1", "p2", { estado: "llamado", mesa: 1, llamadoEn: hace(1) })]));
      expect(screen.getByText("No hay partidos esperando mesa.")).toBeInTheDocument();
    });
  });

  describe("pausa", () => {
    it("quien organiza pausa el torneo: no se llaman más partidos", async () => {
      pintar(torneo([]));
      await userEvent.click(screen.getByRole("button", { name: "Pausar torneo" }));
      const [url, o] = fetchMock.mock.calls[0];
      expect(String(url)).toMatch(/\/torneos\/t1$/);
      expect(o.method).toBe("PATCH");
      expect(JSON.parse(o.body)).toEqual({ pausado: true });
    });

    it("en pausa lo avisa y deja reanudar", async () => {
      pintar(torneo([], { pausado: true }));
      expect(screen.getByText("Torneo en pausa: no se llaman partidos nuevos.")).toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: "Reanudar torneo" }));
      expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ pausado: false });
    });

    it("quien arbitra no puede pausar", () => {
      pintar(torneo([], { miRol: "arbitro" }));
      expect(screen.queryByRole("button", { name: "Pausar torneo" })).not.toBeInTheDocument();
    });
  });
});
