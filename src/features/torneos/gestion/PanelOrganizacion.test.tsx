import { createQueryWrapper } from "@/src/tests/utils/wrappers";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CategoriaDTO, ParejaDTO, TorneoDTO } from "../types";
import { PanelOrganizacion } from "./PanelOrganizacion";

const pareja = (id: string, nombre: string, cabezaDeSerie: number | null = null): ParejaDTO => ({
  id, nombre, categoriaId: "cat", equipoId: null, color: null, fotoUrl: null,
  jugadores: [{ userId: null, nombre: `${nombre} 1` }, { userId: null, nombre: `${nombre} 2` }],
  cabezaDeSerie, estado: "activa", puestoFinal: null,
});
const varias = (n: number) => Array.from({ length: n }, (_, i) => pareja(`p${i + 1}`, `Pareja ${i + 1}`));

const torneo = (parejas: ParejaDTO[], categoria: Partial<CategoriaDTO> = {}, extra: Partial<TorneoDTO> = {}): TorneoDTO => ({
  id: "t1", tipo: "bar", nombre: "Torneo del Bar Pepe", fecha: "2027-01-10T12:00:00.000Z",
  estado: "inscripcion", visibilidad: "publico", spot: null, inscripcionAbierta: true,
  modosInscripcion: ["manual"], pausado: false, version: 1, mesas: [{ numero: 1 }],
  categorias: [{
    id: "cat", nombre: "General", formato: "eliminatoria", fase: "inscripcion", numGrupos: null, pasan: null,
    formatoGrupos: null, formatoCuadro: { golesPorJuego: 7, mejorDe: 1 }, tercerPuesto: false, grupos: [], ...categoria,
  }],
  parejas, partidos: [], miRol: "creador", miParejaId: null, ...extra,
});
const GRUPOS = { formato: "grupos_eliminatoria" as const, formatoGrupos: { golesPorJuego: 7, mejorDe: 1 as const } };

const fetchMock = vi.fn();
const PABLO = { id: "u2", nombre: "pablo", imagen: null };
const ZURDOS = { id: "e1", nombre: "Los Zurdos", color: "#E5484D", fotoUrl: null, jugadores: [{ nombre: "ana" }, { nombre: "pablo" }] };
/** Peticiones que cambian algo: las búsquedas de equipos y jugadores no cuentan */
const cambios = () => fetchMock.mock.calls.filter(([, o]) => o?.method && o.method !== "GET");
const pintar = (ui: React.ReactElement) => render(ui, { wrapper: createQueryWrapper() });
const llamada = (n = 0) => {
  const [url, opciones] = cambios()[n];
  return { url: String(url), metodo: opciones.method, cuerpo: opciones.body ? JSON.parse(opciones.body) : undefined };
};
const clic = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));

describe("PanelOrganizacion", () => {
  beforeEach(() => {
    fetchMock.mockReset().mockImplementation(async (url: string) => {
      const ruta = String(url);
      const data = ruta.includes("/equipos/buscar") ? [ZURDOS] : ruta.includes("/equipos/jugadores") ? [PABLO] : {};
      return new Response(JSON.stringify({ data }));
    });
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  describe("solicitudes de plaza", () => {
    const conSolicitud = () => torneo([pareja("p1", "Pareja 1"), { ...pareja("p9", "Los Nuevos"), estado: "pendiente" }], { plazas: 2 }, { modosInscripcion: ["aprobacion"] });

    it("van aparte de las apuntadas, que no las cuentan", () => {
      pintar(<PanelOrganizacion torneo={conSolicitud()} />);
      expect(screen.getByRole("heading", { name: "1 de 2 parejas apuntadas" })).toBeInTheDocument();
      const solicitudes = within(screen.getByRole("region", { name: "Solicitudes" }));
      expect(solicitudes.getByText("Los Nuevos")).toBeInTheDocument();
      expect(solicitudes.getByText("Las que no aceptes antes de empezar se quedan fuera.")).toBeInTheDocument();
      // Ni cabeza de serie ni nada más hasta que entren
      expect(screen.queryByRole("button", { name: /cabeza de serie.*Los Nuevos|Los Nuevos.*cabeza de serie/i })).not.toBeInTheDocument();
    });

    it("se aceptan con un toque", async () => {
      pintar(<PanelOrganizacion torneo={conSolicitud()} />);
      await clic("Aceptar a Los Nuevos");
      expect(llamada()).toEqual({ url: expect.stringMatching(/\/torneos\/t1\/parejas\/p9\/aceptar$/), metodo: "POST", cuerpo: undefined });
    });

    it("rechazar pide confirmación y la borra", async () => {
      pintar(<PanelOrganizacion torneo={conSolicitud()} />);
      await clic("Rechazar a Los Nuevos");
      expect(cambios()).toEqual([]);
      await clic("Sí, quitar");
      expect(llamada()).toMatchObject({ url: expect.stringMatching(/\/torneos\/t1\/parejas\/p9$/), metodo: "DELETE" });
    });

    it("sin solicitudes no hay sección", () => {
      pintar(<PanelOrganizacion torneo={torneo(varias(2))} />);
      expect(screen.queryByRole("region", { name: "Solicitudes" })).not.toBeInTheDocument();
    });
  });

  describe("QR para apuntarse", () => {
    const conQr = () => torneo([], {}, { modosInscripcion: ["qr"], codigoInscripcion: "abc123", tokenSeguimiento: "tok" });

    /** Abre el diálogo y devuelve el enlace que copia su botón */
    const copiado = async () => {
      const escribir = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText: escribir } });
      await clic("QR para apuntarse");
      await clic("Copiar enlace");
      vi.unstubAllGlobals();
      return escribir.mock.calls[0][0] as string;
    };

    it("queda en un botón: al pulsarlo se abre el QR en un diálogo, sin el enlace escrito", async () => {
      pintar(<PanelOrganizacion torneo={conQr()} />);
      expect(screen.queryByRole("img", { name: "QR para apuntarse a Torneo del Bar Pepe" })).not.toBeInTheDocument();
      await clic("QR para apuntarse");
      const dialogo = within(screen.getByRole("dialog", { name: "QR para apuntarse" }));
      expect(dialogo.getByRole("img", { name: "QR para apuntarse a Torneo del Bar Pepe" })).toBeInTheDocument();
      expect(dialogo.queryByText(/\/torneo\/t1/)).not.toBeInTheDocument();
    });

    it("el enlace que se copia apunta directamente", async () => {
      pintar(<PanelOrganizacion torneo={conQr()} />);
      expect(await copiado()).toMatch(/\/torneo\/t1\?i=abc123$/);
    });

    it("en un torneo que no es público el enlace lleva también el del torneo", async () => {
      pintar(<PanelOrganizacion torneo={{ ...conQr(), visibilidad: "participantes" }} />);
      expect(await copiado()).toMatch(/\/torneo\/t1\?t=tok&i=abc123$/);
    });

    it("se puede generar otro, tras confirmar que el de ahora deja de valer", async () => {
      pintar(<PanelOrganizacion torneo={conQr()} />);
      await clic("QR para apuntarse");
      await clic("Generar otro");
      expect(cambios()).toEqual([]);
      expect(screen.getByText("El QR de ahora dejará de valer. Quien ya se apuntó sigue apuntado.")).toBeInTheDocument();
      await clic("Sí, generar otro");
      expect(llamada()).toEqual({ url: expect.stringMatching(/\/torneos\/t1\/inscripcion\/codigo$/), metodo: "POST", cuerpo: undefined });
    });

    it("sin QR entre las formas de apuntarse no sale", () => {
      pintar(<PanelOrganizacion torneo={torneo([])} />);
      expect(screen.queryByRole("button", { name: "QR para apuntarse" })).not.toBeInTheDocument();
    });

  });

  describe("parejas", () => {
    it("dice cuántas hay apuntadas, y de cuántas plazas si están cerradas", () => {
      const { rerender } = render(<PanelOrganizacion torneo={torneo(varias(3))} />);
      expect(screen.getByRole("heading", { name: "3 parejas apuntadas" })).toBeInTheDocument();
      rerender(<PanelOrganizacion torneo={torneo(varias(3), { plazas: 12 })} />);
      expect(screen.getByRole("heading", { name: "3 de 12 parejas apuntadas" })).toBeInTheDocument();
    });

    it("si un jugador ya está inscrito, lo avisa en un diálogo con su nombre y no borra lo escrito", async () => {
      fetchMock.mockImplementation(async (_url: string, o?: RequestInit) =>
        o?.method === "POST"
          ? new Response(JSON.stringify({ message: "ana ya está inscrito en este torneo", error: { code: "JUGADOR_YA_INSCRITO" } }), { status: 409 })
          : new Response(JSON.stringify({ data: {} }))
      );
      pintar(<PanelOrganizacion torneo={torneo([])} />);
      await clic("Añadir pareja");
      await userEvent.type(screen.getByLabelText("Jugador 1"), "Ana");
      await userEvent.type(screen.getByLabelText("Jugador 2"), "Luis");
      await clic("Añadir");

      const aviso = within(await screen.findByRole("dialog", { name: "Jugador ya inscrito" }));
      expect(aviso.getByText("ana ya está inscrito en este torneo")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      await userEvent.click(aviso.getByRole("button", { name: "Entendido" }));
      expect(screen.queryByRole("dialog", { name: "Jugador ya inscrito" })).not.toBeInTheDocument();
      expect(screen.getByLabelText("Jugador 1")).toHaveValue("Ana");
    });

    it("añade una pareja a mano y deja el formulario listo para la siguiente", async () => {
      pintar(<PanelOrganizacion torneo={torneo([])} />);
      await clic("Añadir pareja");
      await userEvent.type(screen.getByLabelText("Nombre de la pareja"), "Los Zurdos");
      await userEvent.type(screen.getByLabelText("Jugador 1"), "Ana");
      await userEvent.type(screen.getByLabelText("Jugador 2"), "Luis");
      await clic("Añadir");

      expect(llamada()).toEqual({
        url: expect.stringMatching(/\/torneos\/t1\/parejas\/manual$/),
        metodo: "POST",
        cuerpo: { nombre: "Los Zurdos", jugadores: ["Ana", "Luis"] },
      });
      // Se apunta en un diálogo que sigue abierto y confirma la que acaba de entrar
      const dialogo = screen.getByRole("dialog", { name: "Añadir pareja" });
      expect(dialogo).toHaveClass("torneos");
      expect(within(dialogo).getByRole("status")).toHaveTextContent("Los Zurdos añadida.");
      expect(screen.getByLabelText("Nombre de la pareja")).toHaveValue("");
      expect(screen.getByLabelText("Jugador 1")).toHaveValue("");
      // El foco vuelve al primer campo para apuntar la siguiente sin tocar el ratón
      expect(screen.getByLabelText("Jugador 1")).toHaveFocus();
    });

    it("cerrar el diálogo de añadir vuelve a la lista", async () => {
      pintar(<PanelOrganizacion torneo={torneo([])} />);
      await clic("Añadir pareja");
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      await clic("Cerrar");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Añadir pareja" })).toBeInTheDocument();
    });

    it("si la API no deja añadirla, el motivo sale en el diálogo y no se pierde lo escrito", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "El torneo está completo" }), { status: 409 }));
      pintar(<PanelOrganizacion torneo={torneo([])} />);
      await clic("Añadir pareja");
      await userEvent.type(screen.getByLabelText("Jugador 1"), "Ana");
      await userEvent.type(screen.getByLabelText("Jugador 2"), "Luis");
      await clic("Añadir");
      expect(await within(screen.getByRole("dialog")).findByRole("alert")).toHaveTextContent("El torneo está completo");
      expect(screen.getByLabelText("Jugador 1")).toHaveValue("Ana");
    });

    it("se busca un equipo que ya existe y se apunta con un toque", async () => {
      pintar(<PanelOrganizacion torneo={torneo([])} />);
      await clic("Añadir pareja");
      const d = within(screen.getByRole("dialog", { name: "Añadir pareja" }));
      await userEvent.type(d.getByLabelText("Buscar un equipo"), "zur");
      await userEvent.click(await d.findByRole("option", { name: /Los Zurdos.*ana \/ pablo/ }));

      expect(llamada()).toEqual({ url: expect.stringMatching(/\/torneos\/t1\/parejas\/equipo$/), metodo: "POST", cuerpo: { equipoId: "e1" } });
      expect(await d.findByRole("status")).toHaveTextContent("Los Zurdos añadida.");
      // Listo para buscar el siguiente
      expect(d.getByLabelText("Buscar un equipo")).toHaveValue("");
    });

    it("al apuntar a mano, un jugador con cuenta se elige de la lista y queda enlazado", async () => {
      pintar(<PanelOrganizacion torneo={torneo([])} />);
      await clic("Añadir pareja");
      await userEvent.type(screen.getByLabelText("Jugador 1"), "pab");
      await userEvent.click(await screen.findByRole("option", { name: "pablo" }));
      await userEvent.type(screen.getByLabelText("Jugador 2"), "Luis");
      await clic("Añadir");

      expect(llamada().cuerpo).toEqual({ nombre: "pablo y Luis", jugadores: [{ userId: "u2" }, "Luis"] });
    });

    it("sin nombre de pareja usa el de sus jugadores", async () => {
      pintar(<PanelOrganizacion torneo={torneo([])} />);
      await clic("Añadir pareja");
      await userEvent.type(screen.getByLabelText("Jugador 1"), "Ana");
      await userEvent.type(screen.getByLabelText("Jugador 2"), "Luis");
      await clic("Añadir");
      expect(llamada().cuerpo).toEqual({ nombre: "Ana y Luis", jugadores: ["Ana", "Luis"] });
    });

    it("no manda una pareja a la que le falta un jugador", async () => {
      pintar(<PanelOrganizacion torneo={torneo([])} />);
      await clic("Añadir pareja");
      await userEvent.type(screen.getByLabelText("Jugador 1"), "Ana");
      await clic("Añadir");
      expect(cambios()).toHaveLength(0);
      expect(screen.getByText("Escribe el nombre de los dos jugadores.")).toBeInTheDocument();
    });

    it("con las plazas llenas no ofrece añadir más", () => {
      pintar(<PanelOrganizacion torneo={torneo(varias(4), { plazas: 4 })} />);
      expect(screen.queryByRole("button", { name: "Añadir pareja" })).not.toBeInTheDocument();
      expect(screen.getByText("Plazas completas.")).toBeInTheDocument();
    });

    it("quitar una pareja pide confirmación antes de borrarla", async () => {
      pintar(<PanelOrganizacion torneo={torneo(varias(2))} />);
      await clic("Quitar Pareja 2");
      expect(cambios()).toHaveLength(0);
      const dialogo = screen.getByRole("dialog", { name: "¿Quitar a Pareja 2?" });
      expect(dialogo).toHaveClass("torneos");
      expect(dialogo).toHaveAccessibleDescription("Dejará de estar apuntada al torneo.");
      await clic("Sí, quitar");
      expect(llamada()).toMatchObject({ url: expect.stringMatching(/\/torneos\/t1\/parejas\/p2$/), metodo: "DELETE" });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("decir que no cierra el diálogo sin quitar a nadie", async () => {
      pintar(<PanelOrganizacion torneo={torneo(varias(2))} />);
      await clic("Quitar Pareja 2");
      await clic("No");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(cambios()).toHaveLength(0);
    });

    it("si la API rechaza un cambio, enseña su motivo", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "El torneo está completo" }), { status: 409 }));
      pintar(<PanelOrganizacion torneo={torneo(varias(2))} />);
      await clic("Quitar Pareja 2");
      await clic("Sí, quitar");
      // El motivo sale en el propio diálogo, que sigue abierto para reintentar
      expect(await within(screen.getByRole("dialog")).findByRole("alert")).toHaveTextContent("El torneo está completo");
    });
  });

  describe("lista larga", () => {
    const muchas = Array.from({ length: 16 }, (_, i) => pareja(`p${i + 1}`, `Pareja ${i + 1}`, i === 15 ? 1 : null));

    it("enseña las 6 primeras, con las cabezas de serie delante, y un botón para ver todas", () => {
      pintar(<PanelOrganizacion torneo={torneo(muchas)} />);
      // Solo el nombre: cada fila lleva también el puesto y los jugadores
      expect(screen.getAllByRole("listitem").map((li) => li.querySelector(".font-semibold")!.textContent)).toEqual(
        ["Pareja 16", "Pareja 1", "Pareja 2", "Pareja 3", "Pareja 4", "Pareja 5"]
      );
      expect(screen.getByRole("button", { name: "Ver todas (16)" })).toBeInTheDocument();
    });

    it("ver todas abre la lista completa en un diálogo, con las mismas acciones", async () => {
      pintar(<PanelOrganizacion torneo={torneo(muchas)} />);
      await userEvent.click(screen.getByRole("button", { name: "Ver todas (16)" }));
      const d = within(screen.getByRole("dialog", { name: "16 parejas apuntadas" }));
      expect(d.getAllByRole("listitem")).toHaveLength(16);
      await userEvent.click(d.getByRole("button", { name: "Hacer cabeza de serie a Pareja 12" }));
      expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ parejaIds: ["p16", "p12"] });
      await userEvent.click(d.getByRole("button", { name: "Cerrar" }));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("con 6 o menos no hay nada que desplegar", () => {
      pintar(<PanelOrganizacion torneo={torneo(muchas.slice(0, 6))} />);
      expect(screen.getAllByRole("listitem")).toHaveLength(6);
      expect(screen.queryByRole("button", { name: /Ver todas/ })).not.toBeInTheDocument();
    });
  });

  describe("cabezas de serie", () => {
    const conCabezas = () => torneo([pareja("p1", "Los Zurdos", 2), pareja("p2", "Doble Pared", 1), pareja("p3", "Tiki Taka")]);
    const filas = () => screen.getAllByRole("listitem").map((li) => li.textContent);
    const mandadas = () => llamada().cuerpo.parejaIds;

    it("van primero y numeradas por su orden; el resto, detrás", () => {
      pintar(<PanelOrganizacion torneo={conCabezas()} />);
      expect(filas()[0]).toMatch(/^1.*Doble Pared/);
      expect(filas()[1]).toMatch(/^2.*Los Zurdos/);
      expect(filas()[2]).toMatch(/Tiki Taka/);
    });

    it("una pareja pasa a ser la última cabeza de serie", async () => {
      pintar(<PanelOrganizacion torneo={conCabezas()} />);
      await clic("Hacer cabeza de serie a Tiki Taka");
      expect(llamada()).toMatchObject({ url: expect.stringMatching(/\/torneos\/t1\/cabezas-de-serie$/), metodo: "PUT" });
      expect(mandadas()).toEqual(["p2", "p1", "p3"]);
    });

    it("se pueden subir y bajar de puesto", async () => {
      pintar(<PanelOrganizacion torneo={conCabezas()} />);
      await clic("Subir a Los Zurdos");
      expect(mandadas()).toEqual(["p1", "p2"]);
    });

    it("la primera no sube y la última no baja", () => {
      pintar(<PanelOrganizacion torneo={conCabezas()} />);
      expect(screen.getByRole("button", { name: "Subir a Doble Pared" })).toBeDisabled();
      expect(screen.getByRole("button", { name: "Bajar a Los Zurdos" })).toBeDisabled();
    });

    it("dejar de ser cabeza de serie recoloca a las demás", async () => {
      pintar(<PanelOrganizacion torneo={conCabezas()} />);
      await clic("Quitar de cabezas de serie a Doble Pared");
      expect(mandadas()).toEqual(["p1"]);
    });
  });

  describe("empezar", () => {
    it("con menos de 2 parejas no se puede empezar y dice por qué", () => {
      pintar(<PanelOrganizacion torneo={torneo(varias(1))} />);
      expect(screen.getByRole("button", { name: "Empezar torneo" })).toBeDisabled();
      expect(screen.getByText("Hacen falta al menos 2 parejas para empezar.")).toBeInTheDocument();
    });

    it("en eliminatoria confirma el cuadro que sale y sortea", async () => {
      pintar(<PanelOrganizacion torneo={torneo(varias(5))} />);
      await clic("Empezar torneo");
      const dialogo = screen.getByRole("dialog", { name: "Empezar con 5 parejas" });
      // El diálogo se pinta fuera de la sección de torneos: lleva su clase para conservar el acento morado
      expect(dialogo).toHaveClass("torneos");
      expect(dialogo).toHaveAccessibleDescription("Al sortear se cierra la inscripción y se llama a los primeros partidos.");
      const paso = within(dialogo);
      expect(paso.getByText("Cuadro de 8: 3 parejas pasan la primera ronda sin jugar.")).toBeInTheDocument();
      expect(paso.getByText("4 partidos")).toBeInTheDocument();
      await userEvent.click(paso.getByRole("button", { name: "Sortear y empezar" }));
      expect(llamada()).toEqual({ url: expect.stringMatching(/\/torneos\/t1\/sortear$/), metodo: "POST", cuerpo: {} });
    });

    it("con un cuadro exacto no habla de exenciones", async () => {
      pintar(<PanelOrganizacion torneo={torneo(varias(8))} />);
      await clic("Empezar torneo");
      expect(screen.getByText("Cuadro de 8.")).toBeInTheDocument();
    });

    it("con grupos sin decidir propone un reparto y deja cambiarlo antes de sortear", async () => {
      pintar(<PanelOrganizacion torneo={torneo(varias(9), GRUPOS)} />);
      await clic("Empezar torneo");
      // 9 parejas: grupos de unas 4
      expect(screen.getByText("Se harán 2 grupos de 4 o 5 parejas (1 grupo de 4 y uno de 5).")).toBeInTheDocument();
      await clic("Más grupos");
      expect(screen.getByText("Se harán 3 grupos de 3 parejas cada uno.")).toBeInTheDocument();
      expect(screen.getByText("9 + 5 partidos")).toBeInTheDocument();
      await clic("Sortear y empezar");
      expect(llamada().cuerpo).toEqual({ numGrupos: 3, pasan: 2 });
    });

    it("con grupos previstos al crear, parte de ellos", async () => {
      pintar(<PanelOrganizacion torneo={torneo(varias(12), { ...GRUPOS, numGrupos: 3, pasan: "todas", plazas: 12 })} />);
      await clic("Empezar torneo");
      expect(screen.getByText("Se harán 3 grupos de 4 parejas cada uno.")).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: "Pasan todas las parejas" })).toBeChecked();
      await clic("Sortear y empezar");
      expect(llamada().cuerpo).toEqual({ numGrupos: 3, pasan: "todas" });
    });

    it("si se previeron más grupos de los que llenan las parejas que vinieron, los recorta", async () => {
      pintar(<PanelOrganizacion torneo={torneo(varias(5), { ...GRUPOS, numGrupos: 4, pasan: 2, plazas: 16 })} />);
      await clic("Empezar torneo");
      expect(screen.getByText("Se harán 2 grupos de 2 o 3 parejas (1 grupo de 2 y uno de 3).")).toBeInTheDocument();
    });

    it("Escape cierra el diálogo sin sortear", async () => {
      pintar(<PanelOrganizacion torneo={torneo(varias(4))} />);
      await clic("Empezar torneo");
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      await userEvent.keyboard("{Escape}");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(cambios()).toHaveLength(0);
    });

    it("al volver a abrirlo no arrastra los cambios que se cancelaron", async () => {
      pintar(<PanelOrganizacion torneo={torneo(varias(9), GRUPOS)} />);
      await clic("Empezar torneo");
      await clic("Más grupos");
      await clic("Cancelar");
      await clic("Empezar torneo");
      expect(screen.getByText("Se harán 2 grupos de 4 o 5 parejas (1 grupo de 4 y uno de 5).")).toBeInTheDocument();
    });

    it("cancelar vuelve a la lista sin sortear", async () => {
      pintar(<PanelOrganizacion torneo={torneo(varias(4))} />);
      await clic("Empezar torneo");
      await clic("Cancelar");
      expect(cambios()).toHaveLength(0);
      expect(screen.getByRole("button", { name: "Añadir pareja" })).toBeInTheDocument();
    });

    it("si el sorteo falla enseña el motivo y deja reintentar", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "Con 5 parejas caben como mucho 2 grupos" }), { status: 400 }));
      pintar(<PanelOrganizacion torneo={torneo(varias(5), GRUPOS)} />);
      await clic("Empezar torneo");
      await clic("Sortear y empezar");
      expect(await screen.findByRole("alert")).toHaveTextContent("Con 5 parejas caben como mucho 2 grupos");
      expect(screen.getByRole("button", { name: "Sortear y empezar" })).toBeEnabled();
    });
  });
});
