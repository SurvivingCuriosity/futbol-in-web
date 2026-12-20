import { createQueryWrapper } from "@/src/tests/utils/wrappers";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MisEquipos } from "./MisEquipos";
import { EquipoDTO } from "./types";

const jugador = (nombre: string) => ({ userId: nombre, nombre, imagen: null });
const equipo = (extra: Partial<EquipoDTO> = {}): EquipoDTO => ({
  id: "e1", nombre: "Los Zurdos", color: "#E5484D", fotoUrl: null, estado: "activo",
  jugadores: [jugador("ana"), jugador("pablo")], soyCreador: true, pendienteDeMi: false, ...extra,
});

// El recorte necesita un lienzo de verdad, que aquí no hay: se da por hecho con la foto tal cual
vi.mock("@/src/shared/components/RecortarFoto/RecortarFoto", () => ({
  RecortarFoto: ({ fichero, onListo }: { fichero: File; onListo: (f: File) => void }) => (
    <button type="button" onClick={() => onListo(fichero)}>Usar esta foto</button>
  ),
}));

const fetchMock = vi.fn();
/** La petición n-ésima que cambia algo (las búsquedas de jugadores no cuentan) */
const llamada = (n = 0) => {
  const [url, opciones] = fetchMock.mock.calls.filter(([, o]) => o?.method && o.method !== "GET")[n];
  const json = typeof opciones.body === "string";
  return { url: String(url), metodo: opciones.method, cuerpo: json ? JSON.parse(opciones.body) : opciones.body };
};
const cambios = () => fetchMock.mock.calls.filter(([, o]) => o?.method && o.method !== "GET");
const pintar = (ui: React.ReactElement) => render(ui, { wrapper: createQueryWrapper() });
const PABLO = { id: "u2", nombre: "pablo", imagen: null };
const clic = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));
const tarjeta = (nombre: string) => within(screen.getByRole("listitem", { name: nombre }));

describe("MisEquipos", () => {
  beforeEach(() => {
    fetchMock.mockReset().mockImplementation(async (url: string) =>
      new Response(JSON.stringify({ data: String(url).includes("/equipos/jugadores") ? [PABLO] : {} }))
    );
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("sin equipos explica qué es un equipo e invita a crear el primero", () => {
    pintar(<MisEquipos equipos={[]} />);
    expect(screen.getByText("Todavía no tienes ningún equipo.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Crear equipo" })).toBeInTheDocument();
  });

  describe("lista", () => {
    it("un equipo activo dice con quién juego, sea yo quien lo creó o no", () => {
      pintar(<MisEquipos equipos={[equipo(), equipo({ id: "e2", nombre: "Tiki Taka", soyCreador: false, jugadores: [jugador("marta"), jugador("ana")] })]} />);
      expect(tarjeta("Los Zurdos").getByText("Con pablo")).toBeInTheDocument();
      expect(tarjeta("Tiki Taka").getByText("Con marta")).toBeInTheDocument();
    });

    it("con un compañero sin cuenta lo dice y da el enlace para que ocupe su plaza, sin buscador de usuarios", async () => {
      const escribir = vi.fn(async () => {});
      vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText: escribir } });
      pintar(<MisEquipos equipos={[equipo({ tokenUnion: "codigo-de-union", jugadores: [jugador("ana"), { userId: null, nombre: "Pablo el del bar", imagen: null }] })]} />);
      expect(tarjeta("Los Zurdos").getByText("Con Pablo el del bar, que aún no tiene cuenta")).toBeInTheDocument();

      await userEvent.click(tarjeta("Los Zurdos").getByRole("button", { name: "Enlace para Pablo el del bar" }));
      const d = within(screen.getByRole("dialog", { name: "Enlace para Pablo el del bar" }));
      expect(d.getByRole("img", { name: "Código QR para unirse a Los Zurdos" })).toBeInTheDocument();
      expect(d.queryByRole("combobox")).not.toBeInTheDocument();
      await userEvent.click(d.getByRole("button", { name: "Copiar enlace" }));
      expect(escribir).toHaveBeenCalledWith(expect.stringMatching(/\/app\/equipos\/unirse\?c=codigo-de-union$/));
    });

    it("un equipo activo con los dos con cuenta no ofrece ningún enlace", () => {
      pintar(<MisEquipos equipos={[equipo()]} />);
      expect(tarjeta("Los Zurdos").queryByRole("button", { name: /Enlace para/ })).not.toBeInTheDocument();
    });

    it("un equipo con la invitación sin responder dice a quién espera", () => {
      pintar(<MisEquipos equipos={[equipo({ estado: "pendiente", tokenUnion: "codigo-de-union" })]} />);
      expect(tarjeta("Los Zurdos").getByText("Esperando a que pablo acepte")).toBeInTheDocument();
    });

    it("un equipo sin compañero lo dice y ofrece invitarle", () => {
      pintar(<MisEquipos equipos={[equipo({ estado: "pendiente", jugadores: [jugador("ana")], tokenUnion: "codigo-de-union" })]} />);
      expect(tarjeta("Los Zurdos").getByText("Sin compañero todavía")).toBeInTheDocument();
      expect(tarjeta("Los Zurdos").getByRole("button", { name: "Invitar compañero" })).toBeInTheDocument();
    });
  });

  describe("invitaciones que me han hecho", () => {
    const invitacion = equipo({ id: "e9", nombre: "Doble Pared", estado: "pendiente", soyCreador: false, pendienteDeMi: true, jugadores: [jugador("marta"), jugador("ana")] });
    const zona = () => within(screen.getByRole("region", { name: "Invitaciones" }));

    it("van aparte, arriba, con quién me invita", () => {
      pintar(<MisEquipos equipos={[equipo(), invitacion]} />);
      expect(zona().getByText("marta te invita a su equipo")).toBeInTheDocument();
      expect(zona().queryByText("Los Zurdos")).not.toBeInTheDocument();
    });

    it("se aceptan con un toque", async () => {
      pintar(<MisEquipos equipos={[invitacion]} />);
      await userEvent.click(zona().getByRole("button", { name: "Aceptar" }));
      expect(llamada()).toMatchObject({ url: expect.stringMatching(/\/equipos\/e9\/aceptar$/), metodo: "POST" });
    });

    it("o se rechazan", async () => {
      pintar(<MisEquipos equipos={[invitacion]} />);
      await userEvent.click(zona().getByRole("button", { name: "Rechazar" }));
      expect(llamada()).toMatchObject({ url: expect.stringMatching(/\/equipos\/e9\/rechazar$/), metodo: "POST" });
    });

    it("sin invitaciones no aparece la sección", () => {
      pintar(<MisEquipos equipos={[equipo()]} />);
      expect(screen.queryByRole("region", { name: "Invitaciones" })).not.toBeInTheDocument();
    });
  });

  describe("crear", () => {
    const abrir = async () => {
      await clic("Crear equipo");
      return within(screen.getByRole("dialog", { name: "Crear equipo" }));
    };

    it("crea el equipo con nombre, color y el usuario del compañero", async () => {
      pintar(<MisEquipos equipos={[]} />);
      const d = await abrir();
      await userEvent.type(d.getByLabelText("Nombre del equipo"), "Los Zurdos");
      await userEvent.click(d.getByRole("radio", { name: "Azul" }));
      await userEvent.type(d.getByLabelText("Tu compañero"), "pab");
      await userEvent.click(await d.findByRole("option", { name: "pablo" }));
      await userEvent.click(d.getByRole("button", { name: "Crear equipo" }));

      expect(llamada()).toEqual({
        url: expect.stringMatching(/\/equipos$/), metodo: "POST",
        cuerpo: { nombre: "Los Zurdos", color: "#3E63DD", companero: "pablo" },
      });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("con un compañero sin cuenta manda solo su nombre", async () => {
      pintar(<MisEquipos equipos={[]} />);
      const d = await abrir();
      await userEvent.type(d.getByLabelText("Nombre del equipo"), "Los Zurdos");
      await userEvent.click(d.getByRole("switch", { name: "Mi compañero no tiene cuenta" }));
      expect(d.queryByLabelText("Tu compañero")).not.toBeInTheDocument();

      // Sin su nombre no se crea
      await userEvent.click(d.getByRole("button", { name: "Crear equipo" }));
      expect(cambios()).toHaveLength(0);

      await userEvent.type(d.getByLabelText("Nombre de tu compañero"), "Pablo el del bar");
      await userEvent.click(d.getByRole("button", { name: "Crear equipo" }));
      expect(llamada().cuerpo).toEqual({ nombre: "Los Zurdos", color: "#E5484D", companeroSinCuenta: "Pablo el del bar" });
    });

    it("sin compañero no lo manda: se le invita después", async () => {
      pintar(<MisEquipos equipos={[]} />);
      const d = await abrir();
      await userEvent.type(d.getByLabelText("Nombre del equipo"), "Los Zurdos");
      await userEvent.click(d.getByRole("button", { name: "Crear equipo" }));
      expect(llamada().cuerpo).toEqual({ nombre: "Los Zurdos", color: "#E5484D" });
    });

    it("no manda un equipo sin nombre", async () => {
      pintar(<MisEquipos equipos={[]} />);
      const d = await abrir();
      await userEvent.click(d.getByRole("button", { name: "Crear equipo" }));
      expect(cambios()).toHaveLength(0);
      expect(d.getByText("El nombre necesita al menos 2 letras.")).toBeInTheDocument();
    });

    it("si la API no deja crearlo, lo dice en el diálogo y conserva lo escrito", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "Ya tienes un equipo con este compañero" }), { status: 409 }));
      pintar(<MisEquipos equipos={[]} />);
      const d = await abrir();
      await userEvent.type(d.getByLabelText("Nombre del equipo"), "Los Zurdos");
      await userEvent.click(d.getByRole("button", { name: "Crear equipo" }));
      expect(await d.findByRole("alert")).toHaveTextContent("Ya tienes un equipo con este compañero");
      expect(d.getByLabelText("Nombre del equipo")).toHaveValue("Los Zurdos");
    });
  });

  describe("invitar buscando al compañero", () => {
    it("se le busca por su nombre de usuario y se le manda la invitación", async () => {
      pintar(<MisEquipos equipos={[equipo({ estado: "pendiente", jugadores: [jugador("ana")], tokenUnion: "codigo-de-union" })]} />);
      await userEvent.click(tarjeta("Los Zurdos").getByRole("button", { name: "Invitar compañero" }));
      const d = within(screen.getByRole("dialog", { name: "Invita a tu compañero" }));
      await userEvent.type(d.getByLabelText("Búscale por su nombre de usuario"), "pab");
      await userEvent.click(await d.findByRole("option", { name: "pablo" }));
      await userEvent.click(d.getByRole("button", { name: "Invitar a pablo" }));

      expect(llamada()).toEqual({ url: expect.stringMatching(/\/equipos\/e1\/invitar$/), metodo: "POST", cuerpo: { companero: "pablo" } });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("sin nadie elegido no hay botón de invitar: quedan el QR y el enlace", async () => {
      pintar(<MisEquipos equipos={[equipo({ estado: "pendiente", jugadores: [jugador("ana")], tokenUnion: "codigo-de-union" })]} />);
      await userEvent.click(tarjeta("Los Zurdos").getByRole("button", { name: "Invitar compañero" }));
      expect(screen.queryByRole("button", { name: /^Invitar a / })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Copiar enlace" })).toBeInTheDocument();
    });
  });

  describe("invitar con enlace o QR", () => {
    it("enseña el QR y deja copiar el enlace de unión", async () => {
      const escribir = vi.fn(async () => {});
      vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText: escribir } });
      pintar(<MisEquipos equipos={[equipo({ estado: "pendiente", jugadores: [jugador("ana")], tokenUnion: "codigo-de-union" })]} />);
      await userEvent.click(tarjeta("Los Zurdos").getByRole("button", { name: "Invitar compañero" }));
      const d = within(screen.getByRole("dialog", { name: "Invita a tu compañero" }));
      expect(d.getByRole("img", { name: "Código QR para unirse a Los Zurdos" })).toBeInTheDocument();
      await userEvent.click(d.getByRole("button", { name: "Copiar enlace" }));
      expect(escribir).toHaveBeenCalledWith(expect.stringMatching(/\/app\/equipos\/unirse\?c=codigo-de-union$/));
      expect(d.getByRole("button", { name: "Enlace copiado" })).toBeInTheDocument();
    });
  });

  describe("retirar, editar y disolver", () => {
    it("quien invitó puede retirar la invitación, tras confirmarlo", async () => {
      pintar(<MisEquipos equipos={[equipo({ estado: "pendiente", tokenUnion: "codigo-de-union" })]} />);
      await userEvent.click(tarjeta("Los Zurdos").getByRole("button", { name: "Retirar invitación" }));
      expect(cambios()).toHaveLength(0);
      await userEvent.click(within(screen.getByRole("dialog", { name: "¿Retirar la invitación?" })).getByRole("button", { name: "Sí, retirar" }));
      expect(llamada()).toMatchObject({ url: expect.stringMatching(/\/equipos\/e1\/rechazar$/), metodo: "POST" });
    });

    it("se edita el nombre y el color partiendo de los que tiene", async () => {
      pintar(<MisEquipos equipos={[equipo()]} />);
      await userEvent.click(tarjeta("Los Zurdos").getByRole("button", { name: "Editar Los Zurdos" }));
      const d = within(screen.getByRole("dialog", { name: "Editar equipo" }));
      expect(d.getByLabelText("Nombre del equipo")).toHaveValue("Los Zurdos");
      expect(d.getByRole("radio", { name: "Rojo" })).toBeChecked();
      // El compañero no se cambia: para eso se crea otro equipo
      expect(d.queryByLabelText("Tu compañero")).not.toBeInTheDocument();
      await userEvent.clear(d.getByLabelText("Nombre del equipo"));
      await userEvent.type(d.getByLabelText("Nombre del equipo"), "Zurdos FC");
      await userEvent.click(d.getByRole("radio", { name: "Verde" }));
      await userEvent.click(d.getByRole("button", { name: "Guardar" }));
      expect(llamada()).toEqual({ url: expect.stringMatching(/\/equipos\/e1$/), metodo: "PATCH", cuerpo: { nombre: "Zurdos FC", color: "#30A46C" } });
    });

    it("al editar se puede subir una foto", async () => {
      pintar(<MisEquipos equipos={[equipo()]} />);
      await userEvent.click(tarjeta("Los Zurdos").getByRole("button", { name: "Editar Los Zurdos" }));
      const foto = new File(["x"], "foto.png", { type: "image/png" });
      await userEvent.upload(screen.getByLabelText("Añadir foto"), foto);
      // Nada se sube hasta dar por bueno el recorte
      expect(cambios()).toHaveLength(0);
      await clic("Usar esta foto");
      const { url, metodo, cuerpo } = llamada();
      expect(url).toMatch(/\/equipos\/e1\/foto$/);
      expect(metodo).toBe("PUT");
      expect((cuerpo as FormData).get("file")).toBe(foto);
    });

    it("al crear se puede elegir una foto: se sube en cuanto existe el equipo", async () => {
      vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:foto" }));
      fetchMock.mockImplementation(async () => new Response(JSON.stringify({ data: { id: "e9", fotoUrl: null } })));
      pintar(<MisEquipos equipos={[]} />);
      await clic("Crear equipo");
      const d = within(screen.getByRole("dialog"));
      const foto = new File(["x"], "foto.png", { type: "image/png" });
      await userEvent.upload(d.getByLabelText("Añadir foto"), foto);
      await clic("Usar esta foto");
      // Aún no hay equipo al que ponérsela
      expect(cambios()).toHaveLength(0);
      await userEvent.type(d.getByLabelText("Nombre del equipo"), "Los Nuevos");
      await userEvent.click(d.getByRole("button", { name: "Crear equipo" }));
      await vi.waitFor(() => expect(cambios()).toHaveLength(2));
      expect(llamada(0)).toMatchObject({ url: expect.stringMatching(/\/equipos$/), metodo: "POST" });
      expect(llamada(1).url).toMatch(/\/equipos\/e9\/foto$/);
      expect((llamada(1).cuerpo as FormData).get("file")).toBe(foto);
    });

    it("disolver pide confirmación", async () => {
      pintar(<MisEquipos equipos={[equipo()]} />);
      await userEvent.click(tarjeta("Los Zurdos").getByRole("button", { name: "Disolver Los Zurdos" }));
      expect(cambios()).toHaveLength(0);
      await userEvent.click(within(screen.getByRole("dialog", { name: "¿Disolver Los Zurdos?" })).getByRole("button", { name: "Sí, disolver" }));
      expect(llamada()).toMatchObject({ url: expect.stringMatching(/\/equipos\/e1$/), metodo: "DELETE" });
    });

    it("un equipo pendiente no se edita ni se disuelve: se retira la invitación", () => {
      pintar(<MisEquipos equipos={[equipo({ estado: "pendiente", tokenUnion: "codigo-de-union" })]} />);
      expect(screen.queryByRole("button", { name: "Disolver Los Zurdos" })).not.toBeInTheDocument();
    });
  });

  it("de un equipo activo se pueden ver los torneos que ha jugado", async () => {
    const fetchMock = vi.fn(async (url: string) =>
      new Response(JSON.stringify({ data: String(url).includes("/torneos/trayectoria") ? [{ torneoId: "t1", torneo: "Torneo del Bar Pepe", fecha: "2027-01-10T12:00:00.000Z", cartelUrl: null, equipoId: "e1", pareja: "Los Zurdos", companero: "pablo", puestoFinal: 2, parejas: 8, jugados: 3, ganados: 2 }] : [] }))
    );
    vi.stubGlobal("fetch", fetchMock);
    const activo = { id: "e1", nombre: "Los Zurdos", color: "#E5484D", fotoUrl: null, estado: "activo", jugadores: [{ userId: "a", nombre: "ana", imagen: null }, { userId: "p", nombre: "pablo", imagen: null }], soyCreador: true, pendienteDeMi: false };
    render(<MisEquipos equipos={[activo as never]} />, { wrapper: createQueryWrapper() });
    await userEvent.click(screen.getByRole("button", { name: "Torneos de Los Zurdos" }));
    const d = within(screen.getByRole("dialog", { name: "Torneos de Los Zurdos" }));
    expect(await d.findByText("Torneo del Bar Pepe")).toBeInTheDocument();
    expect(d.getByText(/2\.º de 8/)).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([u]) => /trayectoria\?equipoId=e1$/.test(String(u)))).toBe(true);
    vi.unstubAllGlobals();
  });
});
