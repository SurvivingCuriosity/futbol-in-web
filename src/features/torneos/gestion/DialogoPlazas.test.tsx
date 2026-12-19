import { createQueryWrapper } from "@/src/tests/utils/wrappers";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ParejaDTO, TorneoDTO } from "../types";
import { DialogoPlazas } from "./DialogoPlazas";

const pareja = (extra: Partial<ParejaDTO> = {}): ParejaDTO => ({
  id: "p1", nombre: "Los Zurdos", categoriaId: "cat", equipoId: null, color: null, fotoUrl: null,
  jugadores: [{ userId: null, nombre: "Juan" }, { userId: "u2", nombre: "pablo" }],
  cabezaDeSerie: null, estado: "activa", puestoFinal: null, ...extra,
});
const torneo = (extra: Partial<TorneoDTO> = {}): TorneoDTO => ({
  id: "t1", tipo: "bar", nombre: "Torneo del Bar Pepe", fecha: "2027-01-10T12:00:00.000Z",
  estado: "en_curso", visibilidad: "publico", spot: null, inscripcionAbierta: false,
  modosInscripcion: ["manual"], pausado: false, version: 1, mesas: [{ numero: 1 }],
  categorias: [], parejas: [pareja()], partidos: [], miRol: "creador", miParejaId: null, tokenSeguimiento: "tok123", ...extra,
});

const fetchMock = vi.fn();
const onCerrar = vi.fn();
const pintar = (t = torneo(), p = t.parejas[0]) =>
  render(<DialogoPlazas torneo={t} pareja={p} onCerrar={onCerrar} />, { wrapper: createQueryWrapper() });
const jugador = (nombre: string) => within(screen.getByRole("group", { name: nombre }));
const cambios = () => fetchMock.mock.calls.filter(([, o]) => o?.method && o.method !== "GET");

describe("DialogoPlazas", () => {
  beforeEach(() => {
    onCerrar.mockClear();
    fetchMock.mockReset().mockImplementation(async (url: string) =>
      new Response(JSON.stringify({
        data: String(url).includes("/equipos/jugadores") ? [{ id: "u7", nombre: "juanito", imagen: null }] : { codigo: "ABCDEFGH" },
      }))
    );
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("dice qué jugador tiene cuenta y cuál no", () => {
    pintar();
    expect(screen.getByRole("dialog", { name: "Cuentas de Los Zurdos" })).toBeInTheDocument();
    expect(jugador("Juan").getByText("Sin cuenta")).toBeInTheDocument();
    expect(jugador("pablo").getByText("Con cuenta")).toBeInTheDocument();
  });

  it("saca el QR de una plaza sin cuenta, con su código para dictarlo y el enlace para mandarlo", async () => {
    const writeText = vi.fn();
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    pintar();
    await userEvent.click(jugador("Juan").getByRole("button", { name: "Código QR" }));

    const [url, o] = cambios()[0];
    expect(String(url)).toMatch(/\/torneos\/t1\/parejas\/p1\/plazas\/0\/codigo$/);
    expect(o.method).toBe("POST");
    expect(await jugador("Juan").findByText("ABCD-EFGH")).toBeInTheDocument();
    expect(jugador("Juan").getByRole("img", { name: "Código QR de la plaza de Juan" })).toBeInTheDocument();

    await userEvent.click(jugador("Juan").getByRole("button", { name: "Copiar enlace" }));
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/torneo/t1?plaza=ABCDEFGH`);
  });

  it("en un torneo privado el enlace de la plaza lleva también el código del torneo", async () => {
    const writeText = vi.fn();
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    pintar(torneo({ visibilidad: "privado" }));
    await userEvent.click(jugador("Juan").getByRole("button", { name: "Código QR" }));
    await userEvent.click(await jugador("Juan").findByRole("button", { name: "Copiar enlace" }));
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/torneo/t1?t=tok123&plaza=ABCDEFGH`);
  });

  it("quien organiza también puede buscar la cuenta y vincularla él", async () => {
    pintar();
    await userEvent.click(jugador("Juan").getByRole("button", { name: "Buscar su cuenta" }));
    await userEvent.type(jugador("Juan").getByRole("combobox", { name: "Cuenta de Juan" }), "jua");
    await userEvent.click(await jugador("Juan").findByRole("option", { name: /juanito/ }));
    await userEvent.click(jugador("Juan").getByRole("button", { name: "Vincular cuenta" }));
    const [url, o] = cambios()[0];
    expect(String(url)).toMatch(/\/torneos\/t1\/parejas\/p1\/plazas\/0\/cuenta$/);
    expect(o.method).toBe("PUT");
    expect(JSON.parse(o.body)).toEqual({ username: "juanito" });
  });

  it("quita la cuenta de una plaza vinculada por error, pidiendo confirmación", async () => {
    pintar();
    await userEvent.click(jugador("pablo").getByRole("button", { name: "Quitar cuenta" }));
    expect(cambios()).toHaveLength(0);
    await userEvent.click(jugador("pablo").getByRole("button", { name: "Sí, quitar" }));
    const [url, o] = cambios()[0];
    expect(String(url)).toMatch(/\/torneos\/t1\/parejas\/p1\/plazas\/1\/cuenta$/);
    expect(o.method).toBe("DELETE");
  });

  it("si la API no acepta el cambio, enseña el motivo", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "Esta plaza ya tiene una cuenta" }), { status: 409 }));
    pintar();
    await userEvent.click(jugador("Juan").getByRole("button", { name: "Código QR" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Esta plaza ya tiene una cuenta");
  });

  it("se cierra", async () => {
    pintar();
    await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(onCerrar).toHaveBeenCalled();
  });
});
