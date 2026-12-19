import { createQueryWrapper } from "@/src/tests/utils/wrappers";
import { render, screen, within } from "@testing-library/react";
import { ParejaDTO, PartidoDTO, TorneoDTO } from "../types";
import { HistorialTorneo } from "./HistorialTorneo";

const pareja = (id: string, nombre: string): ParejaDTO => ({
  id, nombre, categoriaId: "cat", equipoId: null, color: null, fotoUrl: null,
  jugadores: [{ userId: null, nombre: `${nombre} 1` }, { userId: null, nombre: `${nombre} 2` }],
  cabezaDeSerie: null, estado: "activa", puestoFinal: null,
});
const torneo = (extra: Partial<TorneoDTO> = {}): TorneoDTO => ({
  id: "t1", tipo: "bar", nombre: "Torneo del Bar Pepe", fecha: "2027-01-10T12:00:00.000Z",
  estado: "en_curso", visibilidad: "publico", spot: null, inscripcionAbierta: false,
  modosInscripcion: ["manual"], pausado: false, version: 7, mesas: [{ numero: 1 }],
  categorias: [], parejas: [pareja("a", "Los Zurdos"), pareja("b", "Tiki Taka")],
  partidos: [{ id: "m1", parejaA: "a", parejaB: "b" } as PartidoDTO],
  miRol: "creador", miParejaId: null, colaboradores: [{ userId: "u9", nombre: "arbi", rol: "arbitro" }], ...extra,
});

let n = 0;
const evento = (tipo: string, extra: Record<string, unknown> = {}) => ({
  id: `e${++n}`, tipo, fecha: "2027-01-10T17:05:00.000Z", actor: { id: "u1", nombre: "pooo" },
  partidoId: null, parejaId: null, antes: null, despues: null, ...extra,
});
const fetchMock = vi.fn();
const con = (eventos: unknown[]) =>
  fetchMock.mockImplementation(async () => new Response(JSON.stringify({ data: eventos })));
const pintar = (t = torneo()) => render(<HistorialTorneo torneo={t} />, { wrapper: createQueryWrapper() });
const filas = async () => (await screen.findAllByRole("listitem")).map((li) => li.textContent);

describe("HistorialTorneo", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("pide el historial del torneo y dice quién hizo cada cosa y a qué hora", async () => {
    con([evento("sorteo"), evento("torneo_creado")]);
    pintar();
    const [primera, segunda] = await screen.findAllByRole("listitem");
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/torneos\/t1\/historial$/);
    expect(primera).toHaveTextContent("pooo hizo el sorteo");
    expect(within(primera).getByText("18:05")).toBeInTheDocument();
    expect(segunda).toHaveTextContent("pooo creó el torneo");
  });

  it("los resultados dicen el partido y el marcador, y una corrección el de antes", async () => {
    con([
      evento("resultado_corregido", { partidoId: "m1", antes: { juegos: [{ a: 7, b: 3 }] }, despues: { juegos: [{ a: 3, b: 7 }] } }),
      evento("resultado_enviado", { partidoId: "m1", despues: { juegos: [{ a: 7, b: 3 }, { a: 5, b: 7 }] } }),
      evento("resultado_rechazado", { partidoId: "m1" }),
      evento("resultado_confirmado_plazo", { partidoId: "m1", actor: null }),
    ]);
    pintar();
    expect(await filas()).toEqual([
      expect.stringContaining("pooo corrigió el resultado de Los Zurdos - Tiki Taka: 3-7 (antes 7-3)"),
      expect.stringContaining("pooo envió el resultado de Los Zurdos - Tiki Taka: 7-3, 5-7"),
      expect.stringContaining("pooo rechazó el resultado de Los Zurdos - Tiki Taka"),
      expect.stringContaining("El resultado de Los Zurdos - Tiki Taka se dio por bueno al acabar el plazo"),
    ]);
  });

  it("parejas, plazas y colaboradores salen con su nombre, también si la pareja ya no existe", async () => {
    con([
      evento("pareja_retirada", { parejaId: "a" }),
      evento("pareja_borrada", { parejaId: "zz", antes: { nombre: "Los Idos" } }),
      evento("pareja_editada", { parejaId: "b", despues: { pagado: true } }),
      evento("plaza_reclamada", { parejaId: "a", actor: { id: "u5", nombre: "ana" }, antes: { nombre: "Juan" }, despues: { nombre: "ana" } }),
      evento("plaza_asignada", { parejaId: "a", antes: { nombre: "Juan" }, despues: { nombre: "ana" } }),
      evento("colaborador_agregado", { despues: { userId: "u9", rol: "arbitro" } }),
      evento("no_presentado", { partidoId: "m1", parejaId: "b" }),
      evento("mesa_cambiada", { partidoId: "m1", despues: { mesa: 2 } }),
    ]);
    pintar();
    expect(await filas()).toEqual([
      expect.stringContaining("pooo retiró a Los Zurdos"),
      expect.stringContaining("pooo borró a Los Idos"),
      expect.stringContaining("pooo marcó como pagada a Tiki Taka"),
      expect.stringContaining("ana se quedó la plaza de Juan en Los Zurdos"),
      expect.stringContaining("pooo vinculó la plaza de Juan (Los Zurdos) a la cuenta ana"),
      expect.stringContaining("pooo añadió a arbi como árbitro"),
      expect.stringContaining("pooo dio por no presentada a Tiki Taka en Los Zurdos - Tiki Taka"),
      expect.stringContaining("pooo puso Los Zurdos - Tiki Taka en la mesa 2"),
    ]);
  });

  it("los ajustes dicen qué se tocó", async () => {
    con([
      evento("torneo_editado", { despues: { pausado: true } }),
      evento("torneo_editado", { despues: { pausado: false } }),
      evento("torneo_editado", { despues: { inscripcionAbierta: false } }),
      evento("torneo_editado", { despues: { categoria: { formato: "eliminatoria" } } }),
      evento("torneo_editado", { despues: { nombre: "Otro" } }),
    ]);
    pintar();
    expect(await filas()).toEqual([
      expect.stringContaining("pooo pausó el torneo"),
      expect.stringContaining("pooo reanudó el torneo"),
      expect.stringContaining("pooo cerró la inscripción"),
      expect.stringContaining("pooo cambió el formato"),
      expect.stringContaining("pooo cambió los datos del torneo"),
    ]);
  });

  it("las solicitudes, el QR y las formas de apuntarse también se cuentan", async () => {
    con([
      evento("pareja_solicitada", { parejaId: "zz", actor: { id: "u5", nombre: "ana" } }),
      evento("pareja_aceptada", { parejaId: "a" }),
      evento("codigo_regenerado"),
      evento("torneo_editado", { despues: { inscripcion: ["qr", "contrasena"], password: "cambiada" } }),
    ]);
    pintar();
    expect(await filas()).toEqual([
      expect.stringContaining("ana pidió plaza"),
      expect.stringContaining("pooo aceptó a "),
      expect.stringContaining("pooo generó otro QR para apuntarse"),
      expect.stringContaining("pooo cambió cómo se apunta la gente"),
    ]);
  });

  it("los días van en su propio encabezado", async () => {
    con([evento("sorteo"), evento("torneo_creado", { fecha: "2027-01-08T10:00:00.000Z" })]);
    pintar();
    expect(await screen.findByRole("heading", { name: "10 de enero" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "8 de enero" })).toBeInTheDocument();
  });

  it("vuelve a pedirlo cuando el torneo cambia", async () => {
    con([evento("torneo_creado")]);
    const { rerender } = pintar();
    await screen.findAllByRole("listitem");
    rerender(<HistorialTorneo torneo={torneo({ version: 8 })} />);
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it("si no se puede cargar, lo dice", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "No" }), { status: 500 }));
    pintar();
    expect(await screen.findByRole("alert")).toHaveTextContent("No se ha podido cargar el historial");
  });
});
