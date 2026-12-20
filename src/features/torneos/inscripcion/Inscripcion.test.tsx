import { resetAuthMock, setAuthMock } from "@/src/tests/mocks/authContext.mock";
import { createQueryWrapper } from "@/src/tests/utils/wrappers";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CategoriaDTO, ParejaDTO, TorneoDTO } from "../types";
import { Inscripcion } from "./Inscripcion";

const pareja = (id: string, nombre: string): ParejaDTO => ({
  id, nombre, categoriaId: "cat", equipoId: null, color: null, fotoUrl: null,
  jugadores: [{ userId: null, nombre: `${nombre} 1` }, { userId: null, nombre: `${nombre} 2` }],
  cabezaDeSerie: null, estado: "activa", puestoFinal: null,
});
const torneo = (extra: Partial<TorneoDTO> = {}, categoria: Partial<CategoriaDTO> = {}): TorneoDTO => ({
  id: "t1", tipo: "bar", nombre: "Torneo del Bar Pepe", fecha: "2027-01-10T12:00:00.000Z",
  estado: "inscripcion", visibilidad: "publico", spot: null, inscripcionAbierta: true,
  modosInscripcion: ["contrasena"], pausado: false, version: 1, mesas: [{ numero: 1 }],
  categorias: [{
    id: "cat", nombre: "General", formato: "eliminatoria", fase: "inscripcion", numGrupos: null, pasan: null,
    formatoGrupos: null, formatoCuadro: { golesPorJuego: 7, mejorDe: 1 }, tercerPuesto: false, grupos: [], ...categoria,
  }],
  parejas: [], partidos: [], miRol: null, miParejaId: null, ...extra,
});
const equipo = (id: string, nombre: string, estado = "activo") => ({
  id, nombre, color: "#E5484D", fotoUrl: null, estado,
  jugadores: [{ userId: "yo", nombre: "ana", imagen: null }, { userId: "otro", nombre: "pablo", imagen: null }],
  soyCreador: true, pendienteDeMi: false,
});

const fetchMock = vi.fn();
let equipos: unknown[] = [];
let respuestaCambio = () => new Response(JSON.stringify({ data: {} }));
/** Peticiones que cambian algo (todo menos pedir mis equipos) */
const cambios = () =>
  fetchMock.mock.calls
    .filter(([, o]) => o?.method && o.method !== "GET")
    .map(([url, o]) => ({ url: String(url), metodo: o.method, cuerpo: o.body ? JSON.parse(o.body) : undefined }));
const pintar = (t: TorneoDTO, acceso?: { enlace?: string; codigo?: string }) =>
  render(<Inscripcion torneo={t} acceso={acceso} />, { wrapper: createQueryWrapper() });
const abrir = async () => {
  await userEvent.click(screen.getByRole("button", { name: "Apuntarme" }));
  return within(screen.getByRole("dialog", { name: "Apuntarte al torneo" }));
};

describe("Inscripcion", () => {
  beforeEach(() => {
    equipos = [equipo("e1", "Los Zurdos"), equipo("e2", "Tiki Taka"), equipo("e3", "Sin confirmar", "pendiente")];
    respuestaCambio = () => new Response(JSON.stringify({ data: {} }));
    fetchMock.mockReset().mockImplementation(async (url: string, o?: RequestInit) =>
      !o?.method || o.method === "GET" ? new Response(JSON.stringify({ data: equipos })) : respuestaCambio()
    );
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    resetAuthMock();
  });

  describe("apuntarse con contraseña", () => {
    it("se elige uno de mis equipos activos, se pone la contraseña y se manda", async () => {
      pintar(torneo());
      const d = await abrir();
      expect(await d.findByRole("radio", { name: /Los Zurdos/ })).toBeInTheDocument();
      // Un equipo cuyo compañero no ha aceptado todavía no puede jugar
      expect(d.queryByRole("radio", { name: /Sin confirmar/ })).not.toBeInTheDocument();
      await userEvent.click(d.getByRole("radio", { name: /Tiki Taka/ }));
      await userEvent.type(d.getByLabelText("Contraseña del torneo"), "futbolin");
      await userEvent.click(d.getByRole("button", { name: "Apuntarme" }));

      expect(cambios()).toEqual([{ url: expect.stringMatching(/\/torneos\/t1\/parejas$/), metodo: "POST", cuerpo: { equipoId: "e2", password: "futbolin" } }]);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("con un solo equipo ya viene elegido", async () => {
      equipos = [equipo("e1", "Los Zurdos")];
      pintar(torneo());
      const d = await abrir();
      expect(await d.findByRole("radio", { name: /Los Zurdos/ })).toBeChecked();
    });

    it("con varios hay que elegir: no se manda sin equipo", async () => {
      pintar(torneo());
      const d = await abrir();
      await d.findByRole("radio", { name: /Los Zurdos/ });
      await userEvent.type(d.getByLabelText("Contraseña del torneo"), "futbolin");
      await userEvent.click(d.getByRole("button", { name: "Apuntarme" }));
      expect(cambios()).toEqual([]);
      expect(d.getByText("Elige con qué equipo juegas.")).toBeInTheDocument();
    });

    it("no se manda sin contraseña", async () => {
      equipos = [equipo("e1", "Los Zurdos")];
      pintar(torneo());
      const d = await abrir();
      await d.findByRole("radio", { name: /Los Zurdos/ });
      await userEvent.click(d.getByRole("button", { name: "Apuntarme" }));
      expect(cambios()).toEqual([]);
      expect(d.getByText("Escribe la contraseña que te ha dado quien organiza.")).toBeInTheDocument();
    });

    it("si la contraseña no es correcta, lo dice en el diálogo y deja corregirla", async () => {
      equipos = [equipo("e1", "Los Zurdos")];
      respuestaCambio = () => new Response(JSON.stringify({ message: "La contraseña del torneo no es correcta" }), { status: 403 });
      pintar(torneo());
      const d = await abrir();
      await d.findByRole("radio", { name: /Los Zurdos/ });
      await userEvent.type(d.getByLabelText("Contraseña del torneo"), "mal");
      await userEvent.click(d.getByRole("button", { name: "Apuntarme" }));
      expect(await d.findByRole("alert")).toHaveTextContent("La contraseña del torneo no es correcta");
      expect(d.getByLabelText("Contraseña del torneo")).toHaveValue("mal");
    });

    it("si un jugador del equipo ya juega el torneo, lo avisa en un diálogo con su nombre", async () => {
      equipos = [equipo("e1", "Los Zurdos")];
      respuestaCambio = () => new Response(JSON.stringify({ message: "pablo ya está inscrito en este torneo", error: { code: "JUGADOR_YA_INSCRITO" } }), { status: 409 });
      pintar(torneo());
      const d = await abrir();
      await d.findByRole("radio", { name: /Los Zurdos/ });
      await userEvent.type(d.getByLabelText("Contraseña del torneo"), "futbolin");
      await userEvent.click(d.getByRole("button", { name: "Apuntarme" }));

      const aviso = within(await screen.findByRole("dialog", { name: "Jugador ya inscrito" }));
      expect(aviso.getByText("pablo ya está inscrito en este torneo")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();

      // Al cerrarlo se vuelve al diálogo de apuntarse, para elegir otro equipo
      await userEvent.click(aviso.getByRole("button", { name: "Entendido" }));
      expect(screen.queryByRole("dialog", { name: "Jugador ya inscrito" })).not.toBeInTheDocument();
      expect(screen.getByRole("dialog", { name: "Apuntarte al torneo" })).toBeInTheDocument();
    });

    it("sin ningún equipo activo explica que hace falta uno y lleva a crearlo", async () => {
      equipos = [equipo("e3", "Sin confirmar", "pendiente")];
      pintar(torneo());
      const d = await abrir();
      expect(await d.findByText("Para apuntarte necesitas un equipo con tu compañero.")).toBeInTheDocument();
      expect(d.getByRole("link", { name: "Ir a mis equipos" })).toHaveAttribute("href", "/app/equipos");
      expect(d.queryByRole("button", { name: "Apuntarme" })).not.toBeInTheDocument();
    });

    it("quien organiza también puede apuntarse a su torneo", () => {
      pintar(torneo({ miRol: "creador" }));
      expect(screen.getByRole("button", { name: "Apuntarme" })).toBeInTheDocument();
    });
  });

  describe("apuntarse con QR", () => {
    const conQr = (extra: Partial<TorneoDTO> = {}) => torneo({ modosInscripcion: ["qr"], ...extra });

    it("sin haber escaneado el QR explica que hay que escanearlo y no ofrece apuntarse", () => {
      pintar(conQr());
      expect(screen.getByText("Para apuntarte, escanea el QR del torneo.")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Apuntarme" })).not.toBeInTheDocument();
    });

    it("con el código del QR basta con elegir equipo: no pide contraseña", async () => {
      equipos = [equipo("e1", "Los Zurdos")];
      pintar(conQr(), { codigo: "abc123" });
      const d = await abrir();
      await d.findByRole("radio", { name: /Los Zurdos/ });
      expect(d.queryByLabelText("Contraseña del torneo")).not.toBeInTheDocument();
      expect(d.getByText("Elige el equipo con el que vas a jugar.")).toBeInTheDocument();
      await userEvent.click(d.getByRole("button", { name: "Apuntarme" }));
      expect(cambios()).toEqual([{ url: expect.stringMatching(/\/torneos\/t1\/parejas$/), metodo: "POST", cuerpo: { equipoId: "e1", codigo: "abc123" } }]);
    });

    it("quien organiza se apunta con el código que ya tiene", async () => {
      equipos = [equipo("e1", "Los Zurdos")];
      pintar(conQr({ miRol: "creador", codigoInscripcion: "suyo" }));
      const d = await abrir();
      await d.findByRole("radio", { name: /Los Zurdos/ });
      await userEvent.click(d.getByRole("button", { name: "Apuntarme" }));
      expect(cambios()[0].cuerpo).toEqual({ equipoId: "e1", codigo: "suyo" });
    });

    it("sin sesión, entrar no pierde ni el enlace ni el código del QR", () => {
      setAuthMock({ user: null, token: null });
      pintar(conQr(), { enlace: "tok", codigo: "abc123" });
      expect(screen.getByRole("link", { name: "Inicia sesión para apuntarte" })).toHaveAttribute(
        "href",
        `/app/login?next=${encodeURIComponent("/app/torneos/t1?t=tok&i=abc123")}`
      );
    });
  });

  describe("apuntarse libre", () => {
    it("se elige equipo y ya está; si el torneo se ve con enlace, lo manda", async () => {
      equipos = [equipo("e1", "Los Zurdos")];
      pintar(torneo({ modosInscripcion: ["libre"], visibilidad: "privado" }), { enlace: "tok" });
      const d = await abrir();
      await d.findByRole("radio", { name: /Los Zurdos/ });
      expect(d.queryByLabelText("Contraseña del torneo")).not.toBeInTheDocument();
      await userEvent.click(d.getByRole("button", { name: "Apuntarme" }));
      expect(cambios()[0].cuerpo).toEqual({ equipoId: "e1", enlace: "tok" });
    });
  });

  describe("apuntarse con aprobación", () => {
    const conAprobacion = (extra: Partial<TorneoDTO> = {}) => torneo({ modosInscripcion: ["aprobacion"], ...extra });

    it("se pide plaza con un equipo", async () => {
      equipos = [equipo("e1", "Los Zurdos")];
      pintar(conAprobacion());
      expect(screen.getByText("Quien organiza acepta a cada pareja.")).toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: "Pedir plaza" }));
      const d = within(screen.getByRole("dialog", { name: "Pedir plaza" }));
      await d.findByRole("radio", { name: /Los Zurdos/ });
      await userEvent.click(d.getByRole("button", { name: "Pedir plaza" }));
      expect(cambios()[0].cuerpo).toEqual({ equipoId: "e1" });
    });

    it("con la plaza pedida dice que falta que acepten, y deja retirar la solicitud", async () => {
      pintar(conAprobacion({ parejas: [{ ...pareja("p1", "Los Zurdos"), estado: "pendiente" }], miParejaId: "p1" }));
      expect(screen.getByText("Habéis pedido plaza con Los Zurdos. Falta que os acepten.")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Pedir plaza" })).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: "Retirar solicitud" }));
      await userEvent.click(within(screen.getByRole("dialog", { name: "¿Retirar la solicitud?" })).getByRole("button", { name: "Sí, retirarla" }));
      expect(cambios()).toEqual([{ url: expect.stringMatching(/\/torneos\/t1\/parejas\/p1$/), metodo: "DELETE", cuerpo: undefined }]);
    });

    it("una solicitud sin aceptar no llena el torneo", () => {
      pintar(torneo({ modosInscripcion: ["aprobacion"], parejas: [pareja("p1", "A"), { ...pareja("p2", "B"), estado: "pendiente" }] }, { plazas: 2 }));
      expect(screen.getByRole("button", { name: "Pedir plaza" })).toBeInTheDocument();
    });
  });

  describe("con varias formas a la vez", () => {
    const con = (modosInscripcion: TorneoDTO["modosInscripcion"], extra: Partial<TorneoDTO> = {}) => torneo({ modosInscripcion, ...extra });
    beforeEach(() => {
      equipos = [equipo("e1", "Los Zurdos")];
    });

    it("QR y contraseña, habiendo escaneado: entra sin escribir nada", async () => {
      pintar(con(["qr", "contrasena"]), { codigo: "abc123" });
      const d = await abrir();
      await d.findByRole("radio", { name: /Los Zurdos/ });
      expect(d.queryByLabelText("Contraseña del torneo")).not.toBeInTheDocument();
      await userEvent.click(d.getByRole("button", { name: "Apuntarme" }));
      expect(cambios()[0].cuerpo).toEqual({ equipoId: "e1", codigo: "abc123" });
    });

    it("QR y contraseña, sin escanear: pide la contraseña", async () => {
      pintar(con(["qr", "contrasena"]));
      const d = await abrir();
      await d.findByRole("radio", { name: /Los Zurdos/ });
      await userEvent.click(d.getByRole("button", { name: "Apuntarme" }));
      expect(d.getByText("Escribe la contraseña que te ha dado quien organiza.")).toBeInTheDocument();
      await userEvent.type(d.getByLabelText("Contraseña del torneo"), "futbolin");
      await userEvent.click(d.getByRole("button", { name: "Apuntarme" }));
      expect(cambios()[0].cuerpo).toEqual({ equipoId: "e1", password: "futbolin" });
    });

    it("contraseña y aprobación: con la contraseña entra; sin ella pide plaza", async () => {
      pintar(con(["contrasena", "aprobacion"]));
      const d = await abrir();
      await d.findByRole("radio", { name: /Los Zurdos/ });
      expect(d.getByText("Si no tienes la contraseña, déjala vacía y pedirás plaza.")).toBeInTheDocument();
      await userEvent.click(d.getByRole("button", { name: "Apuntarme" }));
      expect(cambios()[0].cuerpo).toEqual({ equipoId: "e1" });
    });

    it("QR y aprobación, sin escanear: pide plaza", async () => {
      pintar(con(["qr", "aprobacion"]));
      expect(screen.getByRole("button", { name: "Pedir plaza" })).toBeInTheDocument();
      expect(screen.queryByText("Para apuntarte, escanea el QR del torneo.")).not.toBeInTheDocument();
    });
  });

  describe("cuando no toca apuntarse", () => {
    it("sin sesión invita a entrar y vuelve luego al torneo", () => {
      setAuthMock({ user: null, token: null });
      pintar(torneo());
      expect(screen.getByRole("link", { name: "Inicia sesión para apuntarte" })).toHaveAttribute("href", "/app/login?next=%2Fapp%2Ftorneos%2Ft1");
      expect(screen.queryByRole("button", { name: "Apuntarme" })).not.toBeInTheDocument();
    });

    it("si las parejas las añade quien organiza, lo dice y no ofrece apuntarse", () => {
      pintar(torneo({ modosInscripcion: ["manual"] }));
      expect(screen.getByText("En este torneo las parejas las apunta quien organiza. Pídele que te añada.")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Apuntarme" })).not.toBeInTheDocument();
    });

    it("a quien organiza un torneo de alta manual no le dice nada: ya tiene su panel", () => {
      const { container } = pintar(torneo({ modosInscripcion: ["manual"], miRol: "creador" }));
      expect(container).toBeEmptyDOMElement();
    });

    it("con la inscripción cerrada lo dice", () => {
      pintar(torneo({ inscripcionAbierta: false }));
      expect(screen.getByText("La inscripción está cerrada.")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Apuntarme" })).not.toBeInTheDocument();
    });

    it("con las plazas completas lo dice", () => {
      pintar(torneo({ parejas: [pareja("p1", "A"), pareja("p2", "B")] }, { plazas: 2 }));
      expect(screen.getByText("No quedan plazas.")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Apuntarme" })).not.toBeInTheDocument();
    });

    it("empezado el torneo no pinta nada", () => {
      const { container } = pintar(torneo({ estado: "en_curso", inscripcionAbierta: false }, { fase: "cuadro" }));
      expect(container).toBeEmptyDOMElement();
    });
  });

  describe("ya apuntado", () => {
    const apuntado = () => torneo({ parejas: [pareja("p1", "Los Zurdos")], miParejaId: "p1" });

    it("dice con qué equipo y no ofrece apuntarse otra vez", () => {
      pintar(apuntado());
      expect(screen.getByText("Estás apuntado con Los Zurdos.")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Apuntarme" })).not.toBeInTheDocument();
    });

    it("puede borrarse antes del sorteo, tras confirmarlo", async () => {
      pintar(apuntado());
      await userEvent.click(screen.getByRole("button", { name: "Borrarme del torneo" }));
      expect(cambios()).toEqual([]);
      await userEvent.click(within(screen.getByRole("dialog", { name: "¿Borrarte del torneo?" })).getByRole("button", { name: "Sí, borrarme" }));
      expect(cambios()).toEqual([{ url: expect.stringMatching(/\/torneos\/t1\/parejas\/p1$/), metodo: "DELETE", cuerpo: undefined }]);
    });
  });
});
