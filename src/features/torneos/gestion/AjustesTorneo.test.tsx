import { createQueryWrapper } from "@/src/tests/utils/wrappers";
import { render as pintar, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TorneoDTO } from "../types";
import { AjustesTorneo } from "./AjustesTorneo";

// La sección de colaboradores busca jugadores: todo se pinta con react-query alrededor
const render = (ui: React.ReactElement) => pintar(ui, { wrapper: createQueryWrapper() });

const torneo = (extra: Partial<TorneoDTO> = {}): TorneoDTO => ({
  id: "t1", tipo: "bar", nombre: "Torneo del Bar Pepe", fecha: "2027-01-10T12:00:00.000Z",
  estado: "inscripcion", visibilidad: "publico", spot: null, inscripcionAbierta: true,
  modosInscripcion: ["contrasena"], pausado: false, version: 1, mesas: [{ numero: 1 }, { numero: 2 }],
  categorias: [{
    id: "cat", nombre: "General", formato: "eliminatoria", fase: "inscripcion", numGrupos: null, pasan: null,
    formatoGrupos: null, formatoCuadro: { golesPorJuego: 7, mejorDe: 1 }, tercerPuesto: false, grupos: [],
  }],
  parejas: [], partidos: [], miRol: "creador", miParejaId: null, tokenSeguimiento: "tok123", ...extra,
});

const fetchMock = vi.fn();
const cuerpo = (n = 0) => JSON.parse(fetchMock.mock.calls[n][1].body);
const seccion = (name: string) => within(screen.getByRole("region", { name }));

describe("AjustesTorneo", () => {
  beforeEach(() => {
    fetchMock.mockReset().mockImplementation(async () => new Response(JSON.stringify({ data: {} })));
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  describe("zona de peligro", () => {
    it("eliminar pide confirmación; al decir que no, no borra nada", async () => {
      render(<AjustesTorneo torneo={torneo()} />);
      await userEvent.click(seccion("Zona de peligro").getByRole("button", { name: "Eliminar torneo" }));
      const dialogo = within(screen.getByRole("dialog", { name: "¿Eliminar «Torneo del Bar Pepe»?" }));
      await userEvent.click(dialogo.getByRole("button", { name: "No" }));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("al confirmar borra el torneo", async () => {
      render(<AjustesTorneo torneo={torneo()} />);
      await userEvent.click(seccion("Zona de peligro").getByRole("button", { name: "Eliminar torneo" }));
      await userEvent.click(screen.getByRole("button", { name: "Sí, eliminar" }));
      const [url, o] = fetchMock.mock.calls[0];
      expect(url).toMatch(/\/torneos\/t1$/);
      expect(o.method).toBe("DELETE");
    });

    it("si la API se niega, el motivo sale en el diálogo y sigue abierto", async () => {
      fetchMock.mockImplementation(async () => new Response(JSON.stringify({ message: "Un torneo ya sorteado no se puede borrar" }), { status: 409 }));
      render(<AjustesTorneo torneo={torneo()} />);
      await userEvent.click(seccion("Zona de peligro").getByRole("button", { name: "Eliminar torneo" }));
      await userEvent.click(screen.getByRole("button", { name: "Sí, eliminar" }));
      expect(await screen.findByRole("alert")).toBeInTheDocument();
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("ya sorteado, el botón sale apagado y se explica por qué", () => {
      render(<AjustesTorneo torneo={torneo({ estado: "en_curso" })} />);
      expect(seccion("Zona de peligro").getByRole("button", { name: "Eliminar torneo" })).toBeDisabled();
      expect(seccion("Zona de peligro").getByText(/ya sorteado no se puede eliminar/)).toBeInTheDocument();
    });

    it("solo la ve quien creó el torneo", () => {
      render(<AjustesTorneo torneo={torneo({ miRol: "organizador" })} />);
      expect(screen.queryByRole("region", { name: "Zona de peligro" })).not.toBeInTheDocument();
    });
  });

  describe("cómo se apunta la gente", () => {
    const formas = () => within(seccion("Inscripción").getByRole("group", { name: "¿Cómo se apunta la gente?" }));

    it("parte de lo que hay, deja marcar varias y guarda la lista", async () => {
      render(<AjustesTorneo torneo={torneo()} />);
      expect(formas().getAllByRole("switch", { checked: true })).toHaveLength(1);
      expect(formas().getByRole("switch", { name: /Con una contraseña/ })).toBeChecked();
      expect(seccion("Inscripción").queryByRole("button", { name: "Guardar" })).not.toBeInTheDocument();
      await userEvent.click(formas().getByRole("switch", { name: /Con QR/ }));
      expect(formas().getByRole("status")).toHaveTextContent("Se apunta quien escanee el QR o tenga la contraseña.");
      await userEvent.click(seccion("Inscripción").getByRole("button", { name: "Guardar" }));
      expect(cuerpo()).toEqual({ inscripcion: { modos: ["qr", "contrasena"] } });
    });

    it("añadir la contraseña pide una", async () => {
      render(<AjustesTorneo torneo={torneo({ modosInscripcion: ["qr"] })} />);
      await userEvent.click(formas().getByRole("switch", { name: /Con una contraseña/ }));
      await userEvent.click(seccion("Inscripción").getByRole("button", { name: "Guardar" }));
      expect(fetchMock).not.toHaveBeenCalled();
      expect(seccion("Inscripción").getByText("Al menos 4 letras o números.")).toBeInTheDocument();
      await userEvent.type(seccion("Inscripción").getByLabelText("Contraseña para apuntarse"), "futbolin");
      await userEvent.click(seccion("Inscripción").getByRole("button", { name: "Guardar" }));
      expect(cuerpo()).toEqual({ inscripcion: { modos: ["qr", "contrasena"], password: "futbolin" } });
    });

    it("en uno solo para participantes solo ofrece el QR", () => {
      render(<AjustesTorneo torneo={torneo({ visibilidad: "participantes", modosInscripcion: ["qr"] })} />);
      expect(formas().getAllByRole("switch")).toHaveLength(1);
      expect(formas().getByRole("switch", { name: /Con QR/ })).toBeChecked();
    });

    it("con QR, el de apuntarse va en un botón y se abre en un diálogo: a la vista solo queda el del enlace", async () => {
      render(<AjustesTorneo torneo={torneo({ modosInscripcion: ["qr"], codigoInscripcion: "abc123" })} />);
      expect(screen.getAllByRole("img")).toHaveLength(1);
      await userEvent.click(seccion("Inscripción").getByRole("button", { name: "QR para apuntarse" }));
      expect(within(screen.getByRole("dialog")).getByRole("img", { name: "QR para apuntarse a Torneo del Bar Pepe" })).toBeInTheDocument();
    });

    it("solo con QR, el enlace del torneo avisa de que no sirve para apuntarse; con otras formas no", () => {
      const { unmount } = render(<AjustesTorneo torneo={torneo({ modosInscripcion: ["qr"], codigoInscripcion: "abc123" })} />);
      expect(seccion("Enlace del torneo").getByText(/No sirve para apuntarse/)).toBeInTheDocument();
      unmount();
      render(<AjustesTorneo torneo={torneo({ modosInscripcion: ["qr", "contrasena"], codigoInscripcion: "abc123" })} />);
      expect(seccion("Enlace del torneo").queryByText(/No sirve para apuntarse/)).not.toBeInTheDocument();
    });
  });

  describe("datos del torneo", () => {
    it("parte de los datos actuales y guarda solo lo que cambia", async () => {
      render(<AjustesTorneo torneo={torneo()} />);
      const datos = seccion("Datos del torneo");
      expect(datos.getByLabelText("Nombre")).toHaveValue("Torneo del Bar Pepe");
      expect(datos.getByLabelText("Día")).toHaveValue("2027-01-10");
      expect(datos.getByLabelText("Futbolines")).toHaveValue(2);

      await userEvent.clear(datos.getByLabelText("Nombre"));
      await userEvent.type(datos.getByLabelText("Nombre"), "Torneo de Reyes");
      await userEvent.click(datos.getByRole("button", { name: "Guardar cambios" }));
      const [url, o] = fetchMock.mock.calls[0];
      expect(String(url)).toMatch(/\/torneos\/t1$/);
      expect(o.method).toBe("PATCH");
      expect(cuerpo()).toEqual({ nombre: "Torneo de Reyes" });
      expect(await datos.findByRole("status")).toHaveTextContent("Guardado");
    });

    it("cambia el día, los futbolines y quién lo puede ver", async () => {
      render(<AjustesTorneo torneo={torneo()} />);
      const datos = seccion("Datos del torneo");
      await userEvent.clear(datos.getByLabelText("Día"));
      await userEvent.type(datos.getByLabelText("Día"), "2027-02-14");
      await userEvent.clear(datos.getByLabelText("Futbolines"));
      await userEvent.type(datos.getByLabelText("Futbolines"), "3");
      await userEvent.selectOptions(datos.getByLabelText("Quién lo ve"), "Solo con el enlace");
      await userEvent.click(datos.getByRole("button", { name: "Guardar cambios" }));
      expect(cuerpo()).toEqual({ fecha: "2027-02-14T12:00:00.000Z", numMesas: 3, visibilidad: "privado" });
    });

    it("sin cambios no hay nada que guardar, y un nombre vacío no se manda", async () => {
      render(<AjustesTorneo torneo={torneo()} />);
      const datos = seccion("Datos del torneo");
      expect(datos.getByRole("button", { name: "Guardar cambios" })).toBeDisabled();
      await userEvent.clear(datos.getByLabelText("Nombre"));
      await userEvent.click(datos.getByRole("button", { name: "Guardar cambios" }));
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("si la API no acepta el cambio, enseña el motivo", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "Hay partidos en las mesas que quieres quitar" }), { status: 409 }));
      render(<AjustesTorneo torneo={torneo()} />);
      const datos = seccion("Datos del torneo");
      await userEvent.clear(datos.getByLabelText("Futbolines"));
      await userEvent.type(datos.getByLabelText("Futbolines"), "1");
      await userEvent.click(datos.getByRole("button", { name: "Guardar cambios" }));
      expect(await datos.findByRole("alert")).toHaveTextContent("Hay partidos en las mesas que quieres quitar");
    });
  });

  describe("inscripción", () => {
    it("se cierra y se vuelve a abrir a mano mientras no se ha sorteado", async () => {
      const { rerender } = render(<AjustesTorneo torneo={torneo()} />);
      await userEvent.click(seccion("Inscripción").getByRole("button", { name: "Cerrar inscripción" }));
      expect(cuerpo()).toEqual({ inscripcionAbierta: false });
      rerender(<AjustesTorneo torneo={torneo({ inscripcionAbierta: false })} />);
      await userEvent.click(seccion("Inscripción").getByRole("button", { name: "Abrir inscripción" }));
      expect(cuerpo(1)).toEqual({ inscripcionAbierta: true });
    });

    it("cambia la contraseña para apuntarse", async () => {
      render(<AjustesTorneo torneo={torneo()} />);
      const ins = seccion("Inscripción");
      await userEvent.type(ins.getByLabelText("Nueva contraseña"), "reyes2027");
      await userEvent.click(ins.getByRole("button", { name: "Cambiar contraseña" }));
      expect(cuerpo()).toEqual({ password: "reyes2027" });
      expect(ins.getByLabelText("Nueva contraseña")).toHaveValue("");
    });

    it("una contraseña de menos de 4 letras no se manda", async () => {
      render(<AjustesTorneo torneo={torneo()} />);
      const ins = seccion("Inscripción");
      await userEvent.type(ins.getByLabelText("Nueva contraseña"), "abc");
      await userEvent.click(ins.getByRole("button", { name: "Cambiar contraseña" }));
      expect(fetchMock).not.toHaveBeenCalled();
      expect(ins.getByText("Al menos 4 letras o números.")).toBeInTheDocument();
    });

    it("con alta manual no hay contraseña que cambiar, y empezado el torneo no hay inscripción que abrir", () => {
      const { rerender } = render(<AjustesTorneo torneo={torneo({ modosInscripcion: ["manual"] })} />);
      expect(seccion("Inscripción").queryByLabelText("Nueva contraseña")).not.toBeInTheDocument();
      const base = torneo();
      rerender(<AjustesTorneo torneo={torneo({ estado: "en_curso", categorias: [{ ...base.categorias[0], fase: "cuadro" }] })} />);
      expect(screen.queryByRole("region", { name: "Inscripción" })).not.toBeInTheDocument();
    });
  });

  describe("compartir", () => {
    it("da el QR y el enlace del torneo, y lo copia", async () => {
      const writeText = vi.fn();
      Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
      render(<AjustesTorneo torneo={torneo()} />);
      const compartir = seccion("Enlace del torneo");
      expect(compartir.getByRole("img", { name: "QR de Torneo del Bar Pepe" })).toBeInTheDocument();
      const enlace = `${window.location.origin}/torneo/t1`;
      expect(compartir.getByText(enlace)).toBeInTheDocument();
      await userEvent.click(compartir.getByRole("button", { name: "Copiar enlace" }));
      expect(writeText).toHaveBeenCalledWith(enlace);
      expect(compartir.getByRole("button", { name: "Enlace copiado" })).toBeInTheDocument();
    });

    it("uno solo para participantes también lleva el código: con él se llega a apuntarse", () => {
      render(<AjustesTorneo torneo={torneo({ visibilidad: "participantes" })} />);
      expect(screen.getByRole("option", { name: "Solo participantes" })).toBeInTheDocument();
      expect(document.body.innerHTML).toContain("?t=");
    });

    it("en un torneo privado el enlace lleva su código, porque sin él no se puede abrir", () => {
      render(<AjustesTorneo torneo={torneo({ visibilidad: "privado" })} />);
      expect(seccion("Enlace del torneo").getByText(`${window.location.origin}/torneo/t1?t=tok123`)).toBeInTheDocument();
    });
  });

  describe("colaboradores", () => {
    const ARBI = { userId: "u9", nombre: "arbi", rol: "arbitro" as const };
    const conBusqueda = () =>
      fetchMock.mockImplementation(async (url: string) =>
        new Response(JSON.stringify({ data: String(url).includes("/equipos/jugadores") ? [{ id: "u7", nombre: "pablo", imagen: null }] : {} }))
      );
    const cambio = () => fetchMock.mock.calls.find(([, o]) => o?.method && o.method !== "GET")!;

    it("quien creó el torneo busca a un jugador y lo añade como árbitro u organizador", async () => {
      conBusqueda();
      render(<AjustesTorneo torneo={torneo({ colaboradores: [] })} />);
      const col = seccion("Colaboradores");
      await userEvent.type(col.getByRole("combobox", { name: "Jugador" }), "pa");
      await userEvent.click(await col.findByRole("option", { name: /pablo/ }));
      await userEvent.selectOptions(col.getByLabelText("Qué puede hacer"), "Organizar: todo menos borrar el torneo y gestionar colaboradores");
      await userEvent.click(col.getByRole("button", { name: "Añadir colaborador" }));
      const [url, o] = cambio();
      expect(String(url)).toMatch(/\/torneos\/t1\/colaboradores$/);
      expect(o.method).toBe("POST");
      expect(JSON.parse(o.body)).toEqual({ username: "pablo", rol: "organizador" });
    });

    it("por defecto se añade como árbitro, y sin elegir jugador no se manda nada", async () => {
      conBusqueda();
      render(<AjustesTorneo torneo={torneo({ colaboradores: [] })} />);
      const col = seccion("Colaboradores");
      await userEvent.click(col.getByRole("button", { name: "Añadir colaborador" }));
      expect(fetchMock.mock.calls.some(([, o]) => o?.method === "POST")).toBe(false);
      await userEvent.type(col.getByRole("combobox", { name: "Jugador" }), "pa");
      await userEvent.click(await col.findByRole("option", { name: /pablo/ }));
      await userEvent.click(col.getByRole("button", { name: "Añadir colaborador" }));
      expect(JSON.parse(cambio()[1].body)).toEqual({ username: "pablo", rol: "arbitro" });
    });

    it("lista quién colabora con lo que puede hacer, y deja quitarlo", async () => {
      render(<AjustesTorneo torneo={torneo({ tipo: "grande", colaboradores: [ARBI] })} />);
      const col = seccion("Colaboradores");
      expect(col.getByText("arbi")).toBeInTheDocument();
      expect(col.getByText("Árbitro")).toBeInTheDocument();
      await userEvent.click(col.getByRole("button", { name: "Quitar a arbi" }));
      const [url, o] = cambio();
      expect(String(url)).toMatch(/\/torneos\/t1\/colaboradores\/u9$/);
      expect(o.method).toBe("DELETE");
    });

    it("un torneo de bar admite un colaborador: con uno ya no ofrece añadir más", () => {
      render(<AjustesTorneo torneo={torneo({ colaboradores: [ARBI] })} />);
      const col = seccion("Colaboradores");
      expect(col.queryByRole("button", { name: "Añadir colaborador" })).not.toBeInTheDocument();
      expect(col.getByText("Un torneo de bar admite un colaborador.")).toBeInTheDocument();
    });

    it("solo quien creó el torneo gestiona colaboradores", () => {
      render(<AjustesTorneo torneo={torneo({ miRol: "organizador", colaboradores: [ARBI] })} />);
      expect(screen.queryByRole("region", { name: "Colaboradores" })).not.toBeInTheDocument();
    });
  });

  describe("formato", () => {
    const cambio = () => fetchMock.mock.calls.find(([, o]) => o?.method === "PATCH")!;

    it("antes del sorteo dice cómo se juega y deja cambiarlo en un diálogo que parte de lo que hay", async () => {
      render(<AjustesTorneo torneo={torneo()} />);
      const formato = seccion("Formato");
      expect(formato.getByText("Eliminatoria directa · A un juego, a 7 goles")).toBeInTheDocument();
      await userEvent.click(formato.getByRole("button", { name: "Cambiar formato" }));

      const d = within(screen.getByRole("dialog", { name: "Cambiar formato" }));
      expect(d.getByRole("radio", { name: /^Eliminatoria/ })).toBeChecked();
      await userEvent.click(d.getByRole("radio", { name: /Al mejor de 3/ }));
      await userEvent.click(d.getByRole("checkbox", { name: "Partido por el tercer puesto" }));
      await userEvent.click(d.getByRole("button", { name: "Guardar formato" }));

      expect(String(cambio()[0])).toMatch(/\/torneos\/t1$/);
      expect(JSON.parse(cambio()[1].body)).toEqual({
        categoria: { formato: "eliminatoria", formatoCuadro: { golesPorJuego: 7, mejorDe: 3 }, tercerPuesto: true },
      });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("se puede pasar a grupos y cerrar el número de parejas", async () => {
      render(<AjustesTorneo torneo={torneo()} />);
      await userEvent.click(seccion("Formato").getByRole("button", { name: "Cambiar formato" }));
      const d = within(screen.getByRole("dialog", { name: "Cambiar formato" }));
      await userEvent.click(d.getByRole("radio", { name: /Fase de grupos/ }));
      await userEvent.click(d.getByRole("button", { name: "Guardar formato" }));
      expect(JSON.parse(cambio()[1].body).categoria).toMatchObject({ formato: "grupos_eliminatoria", formatoGrupos: { golesPorJuego: 5, mejorDe: 1 } });
    });

    it("si la API no acepta el formato, enseña el motivo y no cierra", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "Ya hay 12 parejas apuntadas" }), { status: 409 }));
      render(<AjustesTorneo torneo={torneo()} />);
      await userEvent.click(seccion("Formato").getByRole("button", { name: "Cambiar formato" }));
      const d = within(screen.getByRole("dialog", { name: "Cambiar formato" }));
      await userEvent.click(d.getByRole("button", { name: "Guardar formato" }));
      expect(await d.findByRole("alert")).toHaveTextContent("Ya hay 12 parejas apuntadas");
    });

    it("cancelar no guarda nada", async () => {
      render(<AjustesTorneo torneo={torneo()} />);
      await userEvent.click(seccion("Formato").getByRole("button", { name: "Cambiar formato" }));
      await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancelar" }));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("hecho el sorteo, el formato ya no se cambia", () => {
      const base = torneo();
      render(<AjustesTorneo torneo={torneo({ estado: "en_curso", categorias: [{ ...base.categorias[0], fase: "cuadro" }] })} />);
      expect(screen.queryByRole("region", { name: "Formato" })).not.toBeInTheDocument();
    });
  });
});
