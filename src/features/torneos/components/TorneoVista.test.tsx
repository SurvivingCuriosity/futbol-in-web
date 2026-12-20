import { createQueryWrapper } from "@/src/tests/utils/wrappers";
import { render as pintar, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ParejaDTO, PartidoDTO, TorneoDTO } from "../types";
import { TorneoVista } from "./TorneoVista";

// Los ajustes buscan jugadores: toda la vista se pinta con react-query alrededor
const render = (ui: React.ReactElement) => pintar(ui, { wrapper: createQueryWrapper() });

const pareja = (id: string, nombre: string): ParejaDTO => ({
  id, nombre, categoriaId: "cat", equipoId: null, color: "#E5484D", fotoUrl: null,
  jugadores: [{ userId: null, nombre: `${nombre} 1` }, { userId: null, nombre: `${nombre} 2` }],
  cabezaDeSerie: null, estado: "activa", puestoFinal: null,
});

const partido = (clave: string, ronda: number, posicion: number, extra: Partial<PartidoDTO>): PartidoDTO => ({
  id: clave, clave, categoriaId: "cat", fase: "cuadro", ronda, posicion,
  parejaA: null, parejaB: null, estado: "pendiente", juegos: [], ganador: null, mesa: null,
  enviadoPor: null, confirmarAntesDe: null, llamadoEn: null, ...extra,
});

const torneo = (extra: Partial<TorneoDTO> = {}): TorneoDTO => ({
  id: "t1", tipo: "bar", nombre: "Torneo del Bar Pepe", fecha: "2027-01-10T17:00:00.000Z",
  estado: "en_curso", visibilidad: "publico", spot: null, inscripcionAbierta: false,
  modosInscripcion: ["contrasena"], pausado: false, version: 3, mesas: [{ numero: 1 }, { numero: 2 }],
  categorias: [{
    id: "cat", nombre: "General", formato: "eliminatoria", fase: "cuadro", numGrupos: null, pasan: null,
    formatoGrupos: null, formatoCuadro: { golesPorJuego: 7, mejorDe: 1 }, tercerPuesto: false, grupos: [],
  }],
  parejas: [pareja("p1", "Los Zurdos"), pareja("p2", "Doble Pared"), pareja("p3", "Tiki Taka"), pareja("p4", "Ana y Pablo")],
  partidos: [
    partido("c-r1-0", 1, 0, {
      parejaA: "p1", parejaB: "p2", estado: "finalizado", juegos: [{ a: 7, b: 3 }], ganador: "p1", mesa: 1,
      siguienteGanador: { partido: "c-r2-0", lado: "A" },
    }),
    partido("c-r1-1", 1, 1, {
      parejaA: "p3", parejaB: "p4", estado: "llamado", mesa: 2,
      siguienteGanador: { partido: "c-r2-0", lado: "B" },
    }),
    partido("c-r2-0", 2, 0, { parejaA: "p1" }),
  ],
  miRol: null, miParejaId: null,
  ...extra,
});

/** La vista por rondas y el cuadro completo se pintan a la vez (el CSS enseña una): se mira la primera */
const rondas = () => within(screen.getAllByRole("tablist")[1]);
/** Se entra por Inicio (o por Mesas quien lleva el torneo): a lo demás se va por su pestaña */
const irA = (nombre: string) => userEvent.click(screen.getByRole("tab", { name: nombre }));

describe("TorneoVista: pestaña Inicio", () => {
  it("quien no lleva el torneo entra por Inicio, con la presentación y el estado como piloto en la barra", () => {
    render(<TorneoVista torneo={torneo()} />);
    expect(screen.getByRole("tab", { name: "Inicio" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("heading", { level: 1, name: "Torneo del Bar Pepe" })).toBeInTheDocument();
    expect(screen.getByText("En juego")).toBeInTheDocument();
  });

  it("en las demás pestañas solo queda la barra con el nombre: el contenido sube arriba", async () => {
    render(<TorneoVista torneo={torneo()} />);
    await irA("Cuadro");
    expect(screen.getAllByText("Torneo del Bar Pepe")).toHaveLength(1);
  });
});

describe("TorneoVista: organización", () => {
  const enInscripcion = (extra: Partial<TorneoDTO> = {}) => {
    const base = torneo();
    return torneo({
      estado: "inscripcion", inscripcionAbierta: true, partidos: [],
      categorias: [{ ...base.categorias[0], fase: "inscripcion" }],
      ...extra,
    });
  };
  const recienSorteado = (extra: Partial<TorneoDTO> = {}) =>
    torneo({
      partidos: [partido("c-r1-0", 1, 0, { parejaA: "p1", parejaB: "p2", estado: "llamado", mesa: 1 }), partido("c-r1-1", 1, 1, { parejaA: "p3", parejaB: "p4" })],
      ...extra,
    });

  it("un torneo cancelado lo dice bien claro", () => {
    render(<TorneoVista torneo={torneo({ estado: "cancelado", inscripcionAbierta: false })} />);
    expect(screen.getByText("Cancelado")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Este torneo se ha cancelado: quien lo organizaba ya no tiene cuenta.");
  });

  it("quien organiza ve el panel para apuntar parejas y empezar mientras hay inscripción", () => {
    render(<TorneoVista torneo={enInscripcion({ miRol: "creador" })} />);
    expect(screen.getByRole("button", { name: "Empezar torneo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Añadir pareja" })).toBeInTheDocument();
  });

  it("quien mira un torneo con inscripción por contraseña puede apuntarse", () => {
    render(<TorneoVista torneo={enInscripcion({ modosInscripcion: ["contrasena"] })} />);
    expect(screen.getByRole("button", { name: "Apuntarme" })).toBeInTheDocument();
  });

  it("el resto no lo ve: ni quien mira ni quien arbitra", () => {
    const { rerender } = render(<TorneoVista torneo={enInscripcion()} />);
    expect(screen.queryByRole("button", { name: "Empezar torneo" })).not.toBeInTheDocument();
    rerender(<TorneoVista torneo={enInscripcion({ miRol: "arbitro" })} />);
    expect(screen.queryByRole("button", { name: "Empezar torneo" })).not.toBeInTheDocument();
  });

  it("empezado el torneo el panel desaparece", () => {
    render(<TorneoVista torneo={recienSorteado({ miRol: "creador" })} />);
    expect(screen.queryByRole("button", { name: "Empezar torneo" })).not.toBeInTheDocument();
  });

  it("recién sorteado, quien organiza puede deshacer el sorteo tras confirmarlo", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ data: {} })));
    vi.stubGlobal("fetch", fetchMock);
    render(<TorneoVista torneo={recienSorteado({ miRol: "organizador" })} />);
    // No está a la vista: va en Ajustes, lejos de un toque por error
    expect(screen.queryByRole("button", { name: "Deshacer sorteo" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Ajustes" }));
    await userEvent.click(screen.getByRole("button", { name: "Deshacer sorteo" }));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "¿Deshacer el sorteo?" })).toHaveAccessibleDescription("Se borran los partidos y se vuelve a la inscripción.");
    await userEvent.click(screen.getByRole("button", { name: "Sí, deshacer" }));
    const [url, opciones] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/torneos\/t1\/deshacer-sorteo$/);
    expect(opciones.method).toBe("POST");
    // La API valida el cuerpo aunque vaya vacío: sin él responde 400
    expect(opciones.body).toBe("{}");
    vi.unstubAllGlobals();
  });

  it("con algún partido ya jugado no se ofrece deshacer, y dice por qué", async () => {
    render(<TorneoVista torneo={torneo({ miRol: "creador" })} />);
    await userEvent.click(screen.getByRole("tab", { name: "Ajustes" }));
    expect(screen.queryByRole("button", { name: "Deshacer sorteo" })).not.toBeInTheDocument();
    expect(screen.getByText("El sorteo ya no se puede deshacer: se han jugado partidos.")).toBeInTheDocument();
  });

  it("quien no organiza no tiene ajustes, ni siendo árbitro", () => {
    const { rerender } = render(<TorneoVista torneo={recienSorteado()} />);
    expect(screen.queryByRole("tab", { name: "Ajustes" })).not.toBeInTheDocument();
    rerender(<TorneoVista torneo={recienSorteado({ miRol: "arbitro" })} />);
    expect(screen.queryByRole("tab", { name: "Ajustes" })).not.toBeInTheDocument();
  });

  describe("mesa de control", () => {
    afterEach(() => vi.unstubAllGlobals());

    it("con el torneo en juego, quien organiza o arbitra entra directo a las mesas", () => {
      const { rerender } = render(<TorneoVista torneo={torneo({ miRol: "creador" })} />);
      expect(screen.getByRole("tab", { name: "Mesas" })).toHaveAttribute("aria-selected", "true");
      expect(screen.getByRole("region", { name: "Mesa 2" })).toBeInTheDocument();
      rerender(<TorneoVista torneo={torneo({ miRol: "arbitro" })} />);
      expect(screen.getByRole("tab", { name: "Mesas" })).toBeInTheDocument();
    });

    it("desde una mesa se abre el partido para meter el resultado", async () => {
      render(<TorneoVista torneo={torneo({ miRol: "creador" })} />);
      await userEvent.click(within(screen.getByRole("region", { name: "Mesa 2" })).getByRole("button", { name: "Tiki Taka contra Ana y Pablo" }));
      expect(within(screen.getByRole("dialog", { name: "Tiki Taka contra Ana y Pablo" })).getByRole("button", { name: "Guardar resultado" })).toBeInTheDocument();
    });

    it("quien juega o mira no tiene mesa de control, ni la hay antes de empezar o al acabar", () => {
      const { rerender } = render(<TorneoVista torneo={torneo({ miParejaId: "p4" })} />);
      expect(screen.queryByRole("tab", { name: "Mesas" })).not.toBeInTheDocument();
      rerender(<TorneoVista torneo={enInscripcion({ miRol: "creador" })} />);
      expect(screen.queryByRole("tab", { name: "Mesas" })).not.toBeInTheDocument();
      rerender(<TorneoVista torneo={torneo({ miRol: "creador", estado: "finalizado" })} />);
      expect(screen.queryByRole("tab", { name: "Mesas" })).not.toBeInTheDocument();
    });

    it("quien organiza retira una pareja desde la lista, tras confirmarlo", async () => {
      const fetchMock = vi.fn(async () => new Response(JSON.stringify({ data: {} })));
      vi.stubGlobal("fetch", fetchMock);
      render(<TorneoVista torneo={torneo({ miRol: "creador" })} />);
      await userEvent.click(screen.getByRole("tab", { name: "Parejas" }));
      await userEvent.click(screen.getByRole("button", { name: "Retirar a Tiki Taka" }));
      expect(fetchMock).not.toHaveBeenCalled();
      const d = within(screen.getByRole("dialog", { name: "¿Retirar a Tiki Taka?" }));
      expect(d.getByText("Pierde todos los partidos que le queden. No se puede deshacer.")).toBeInTheDocument();
      await userEvent.click(d.getByRole("button", { name: "Sí, retirar" }));
      const [url, o] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
      expect(url).toMatch(/\/torneos\/t1\/parejas\/p3$/);
      expect(o.method).toBe("DELETE");
    });

    it("no se ofrece retirar a quien no organiza, ni a una pareja ya retirada", async () => {
      const base = torneo();
      const { rerender } = render(<TorneoVista torneo={torneo({ miParejaId: "p4" })} />);
      await userEvent.click(screen.getByRole("tab", { name: "Parejas" }));
      expect(screen.queryByRole("button", { name: /Retirar a/ })).not.toBeInTheDocument();
      rerender(<TorneoVista torneo={torneo({ miRol: "creador", parejas: [{ ...base.parejas[0], estado: "retirada" }, ...base.parejas.slice(1)] })} />);
      expect(screen.queryByRole("button", { name: "Retirar a Los Zurdos" })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Retirar a Tiki Taka" })).toBeInTheDocument();
    });
  });

  describe("cartel", () => {
    afterEach(() => vi.unstubAllGlobals());

    it("quien organiza lo sube desde Ajustes", async () => {
      const fetchMock = vi.fn(async () => new Response(JSON.stringify({ data: {} })));
      vi.stubGlobal("fetch", fetchMock);
      render(<TorneoVista torneo={torneo({ miRol: "creador" })} />);
      await userEvent.click(screen.getByRole("tab", { name: "Ajustes" }));
      const fichero = new File(["imagen"], "cartel.png", { type: "image/png" });
      await userEvent.upload(screen.getByLabelText("Subir cartel"), fichero);

      const [url, opciones] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
      expect(url).toMatch(/\/torneos\/t1\/cartel$/);
      expect(opciones.method).toBe("PUT");
      expect((opciones.body as FormData).get("file")).toBe(fichero);
      expect((opciones.headers as Record<string, string>).Authorization).toBe("Bearer MOCK_TOKEN");
    });

    it("si la subida falla, enseña el motivo", async () => {
      vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ message: "La imagen pesa demasiado" }), { status: 400 })));
      render(<TorneoVista torneo={torneo({ miRol: "creador" })} />);
      await userEvent.click(screen.getByRole("tab", { name: "Ajustes" }));
      await userEvent.upload(screen.getByLabelText("Subir cartel"), new File(["x"], "cartel.png", { type: "image/png" }));
      expect(await screen.findByRole("alert")).toHaveTextContent("La imagen pesa demasiado");
    });

    it("con cartel, cualquiera lo ve en la cabecera y quien organiza puede cambiarlo", async () => {
      render(<TorneoVista torneo={torneo({ miRol: "creador", cartelUrl: "https://cdn.test/cartel.png" })} />);
      await irA("Inicio");
      expect(screen.getByRole("img", { name: "Cartel de Torneo del Bar Pepe" })).toHaveAttribute("src", "https://cdn.test/cartel.png");
      await userEvent.click(screen.getByRole("tab", { name: "Ajustes" }));
      expect(screen.getByLabelText("Cambiar cartel")).toBeInTheDocument();
    });

    it("sin cartel no hay imagen en la cabecera", () => {
      render(<TorneoVista torneo={torneo()} />);
      expect(screen.queryByRole("img", { name: /Cartel/ })).not.toBeInTheDocument();
    });
  });
});

describe("TorneoVista: partidos", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** p4 (Ana y Pablo) mirando el torneo con su partido llamado en la mesa 2 */
  const conAviso = () => {
    const llamado = torneo().partidos.find((p) => p.estado === "llamado")!;
    return torneo({
      miParejaId: "p4",
      misAvisos: [{ tipo: "te_toca", torneoId: "t1", torneo: "Torneo del Bar Pepe", partidoId: llamado.id, rival: "Tiki Taka", mesa: 2, formato: { golesPorJuego: 7, mejorDe: 1 } }],
    });
  };

  it("dice a quien juega lo que le toca, sin repetir el nombre del torneo", () => {
    render(<TorneoVista torneo={conAviso()} />);
    // "Mesa 2" sale también en la lista de partidos: se mira dentro de la tarjeta
    const tarjeta = within(screen.getByText("Te toca jugar contra Tiki Taka").closest("li")!);
    expect(tarjeta.getByText("Mesa 2")).toBeInTheDocument();
    // El nombre sale en la barra de arriba y en la presentación de Inicio, no otra vez en la tarjeta
    expect(tarjeta.queryByText("Torneo del Bar Pepe")).not.toBeInTheDocument();
  });

  it("si se llega con un partido señalado, lo abre directamente", () => {
    const t = conAviso();
    render(<TorneoVista torneo={t} partidoInicial={t.misAvisos![0].tipo === "te_toca" ? t.misAvisos![0].partidoId : undefined} />);
    expect(screen.getByRole("dialog", { name: "Tiki Taka contra Ana y Pablo" })).toBeInTheDocument();
  });

  it("la tarjeta de lo que me toca abre el partido para meter el resultado", async () => {
    render(<TorneoVista torneo={conAviso()} />);
    await userEvent.click(screen.getByRole("button", { name: "Meter resultado" }));
    const ficha = within(screen.getByRole("dialog", { name: "Tiki Taka contra Ana y Pablo" }));
    expect(ficha.getByRole("button", { name: "Enviar resultado" })).toBeInTheDocument();
    await userEvent.click(ficha.getByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  const gruposJugados = (extra: Partial<TorneoDTO> = {}) => {
    const base = torneo();
    return torneo({
      categorias: [{ ...base.categorias[0], formato: "grupos_eliminatoria", fase: "grupos", grupos: [{ parejas: ["p1", "p2"], tabla: [] }, { parejas: ["p3", "p4"], tabla: [] }] }],
      partidos: [
        partido("g0-0", 1, 0, { fase: "grupos", grupo: 0, parejaA: "p1", parejaB: "p2", estado: "finalizado", juegos: [{ a: 7, b: 3 }], ganador: "p1" }),
        partido("g1-0", 1, 0, { fase: "grupos", grupo: 1, parejaA: "p3", parejaB: "p4", estado: "finalizado", juegos: [{ a: 7, b: 3 }], ganador: "p3" }),
      ],
      ...extra,
    });
  };

  it("terminados los grupos, quien organiza abre el cuadro", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ data: {} })));
    vi.stubGlobal("fetch", fetchMock);
    render(<TorneoVista torneo={gruposJugados({ miRol: "creador" })} />);
    await irA("Inicio");
    await userEvent.click(screen.getByRole("button", { name: "Abrir el cuadro" }));
    const [url, opciones] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/torneos\/t1\/cuadro$/);
    expect(opciones.method).toBe("POST");
    expect(opciones.body).toBe("{}");
  });

  it("con partidos de grupo por jugar no se ofrece abrir el cuadro, ni a quien no organiza", () => {
    const base = gruposJugados({ miRol: "creador" });
    const { rerender } = render(<TorneoVista torneo={{ ...base, partidos: [{ ...base.partidos[0], estado: "llamado", juegos: [], ganador: null }, base.partidos[1]] }} />);
    expect(screen.queryByRole("button", { name: "Abrir el cuadro" })).not.toBeInTheDocument();
    rerender(<TorneoVista torneo={gruposJugados()} />);
    expect(screen.queryByRole("button", { name: "Abrir el cuadro" })).not.toBeInTheDocument();
  });
});

describe("TorneoVista", () => {
  it("muestra el nombre, el estado y el resumen del torneo", () => {
    render(<TorneoVista torneo={torneo()} />);
    expect(screen.getByRole("heading", { name: "Torneo del Bar Pepe" })).toBeInTheDocument();
    expect(screen.getByText("En juego")).toBeInTheDocument();
    expect(screen.getByText(/4 parejas · 2 mesas · Eliminatoria directa/)).toBeInTheDocument();
  });

  it("a quien no juega no le enseña ninguna tarjeta de avisos", () => {
    render(<TorneoVista torneo={torneo({ miParejaId: null })} />);
    expect(screen.queryByText(/Te toca/)).not.toBeInTheDocument();
  });

  it("por rondas abre la ronda que se está jugando y deja cambiar a la final", async () => {
    render(<TorneoVista torneo={torneo()} />);
    await irA("Cuadro");
    expect(rondas().getByRole("tab", { name: "Semifinales" })).toHaveAttribute("aria-selected", "true");

    await userEvent.click(rondas().getByRole("tab", { name: "Final" }));

    expect(rondas().getByRole("tab", { name: "Final" })).toHaveAttribute("aria-selected", "true");
  });

  it("antes del sorteo explica que aún no hay cuadro", async () => {
    const sinSorteo = torneo({ estado: "inscripcion", inscripcionAbierta: true, partidos: [] });
    render(<TorneoVista torneo={sinSorteo} />);
    expect(screen.getByText("Inscripción abierta")).toBeInTheDocument();
    await irA("Cuadro");
    expect(screen.getByText(/aparecerá aquí cuando se haga el sorteo/)).toBeInTheDocument();
  });

  it("lista las parejas con sus jugadores", async () => {
    render(<TorneoVista torneo={torneo()} />);
    await userEvent.click(screen.getByRole("tab", { name: "Parejas" }));
    expect(screen.getByText("Ana y Pablo 1 · Ana y Pablo 2")).toBeInTheDocument();
  });

  it("al tocar un partido avisa de cuál es", async () => {
    const onPartido = vi.fn();
    render(<TorneoVista torneo={torneo()} onPartido={onPartido} />);
    await irA("Cuadro");
    await userEvent.click(screen.getAllByRole("button", { name: /Tiki Taka/ })[0]);
    expect(onPartido).toHaveBeenCalledWith(expect.objectContaining({ clave: "c-r1-1" }));
  });

  describe("plazas sin cuenta e historial", () => {
    const PAREJAS_PLAZAS: ParejaDTO[] = [
      pareja("m", "Apuntada a Mano"),
      { ...pareja("e", "Equipo Fijo"), equipoId: "eq1", jugadores: [{ userId: "a", nombre: "ana" }, { userId: "b", nombre: "pablo" }] },
    ];
    const torneoPlazas = (extra: Partial<TorneoDTO>) => torneo({ estado: "en_curso", parejas: PAREJAS_PLAZAS, ...extra });
    const manual = PAREJAS_PLAZAS[0];
    beforeEach(() => vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ data: [] })))));
    afterEach(() => vi.unstubAllGlobals());

    it("quien organiza abre las cuentas de una pareja apuntada a mano; las de un equipo no", async () => {
      render(<TorneoVista torneo={torneoPlazas({ miRol: "creador" })} />);
      await userEvent.click(screen.getByRole("tab", { name: "Parejas" }));
      expect(screen.queryByRole("button", { name: "Cuentas de Equipo Fijo" })).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: `Cuentas de ${manual.nombre}` }));
      expect(screen.getByRole("dialog", { name: `Cuentas de ${manual.nombre}` })).toBeInTheDocument();
    });

    it("un jugador no ve el botón de cuentas, pero sí cómo vincular su plaza", async () => {
      render(<TorneoVista torneo={torneoPlazas({ miRol: null })} />);
      expect(screen.getByRole("button", { name: "Tengo un código" })).toBeInTheDocument();
      await userEvent.click(screen.getByRole("tab", { name: "Parejas" }));
      expect(screen.queryByRole("button", { name: /^Cuentas de/ })).not.toBeInTheDocument();
    });

    it("al llegar con el código de una plaza se abre el diálogo para vincularla", () => {
      render(<TorneoVista torneo={torneoPlazas({ miRol: null })} plazaInicial="ABCDEFGH" />);
      expect(screen.getByRole("dialog", { name: "Vincular tu plaza" })).toBeInTheDocument();
    });

    it("la última pestaña es el historial, solo para quien organiza", async () => {
      render(<TorneoVista torneo={torneoPlazas({ miRol: "creador" })} />);
      const pestanas = screen.getAllByRole("tab");
      expect(pestanas[pestanas.length - 1]).toHaveTextContent("Historial");
      await userEvent.click(pestanas[pestanas.length - 1]);
      expect(await screen.findByText("Todavía no hay nada.")).toBeInTheDocument();
    });

    it("quien no organiza no tiene pestaña de historial", () => {
      render(<TorneoVista torneo={torneoPlazas({ miRol: "arbitro" })} />);
      expect(screen.queryByRole("tab", { name: "Historial" })).not.toBeInTheDocument();
    });
  });
});

describe("TorneoVista: doble eliminación", () => {
  const doble = () =>
    torneo({
      partidos: [
        partido("c-r1-0", 1, 0, {
          cuadro: "ganadores", parejaA: "p1", parejaB: "p2", estado: "finalizado", juegos: [{ a: 7, b: 3 }], ganador: "p1",
          siguienteGanador: { partido: "c-r2-0", lado: "A" }, siguientePerdedor: { partido: "p-r1-0", lado: "A" },
        }),
        partido("c-r1-1", 1, 1, {
          cuadro: "ganadores", parejaA: "p3", parejaB: "p4", estado: "llamado", mesa: 2,
          siguienteGanador: { partido: "c-r2-0", lado: "B" }, siguientePerdedor: { partido: "p-r1-0", lado: "B" },
        }),
        partido("c-r2-0", 2, 0, { cuadro: "ganadores", parejaA: "p1", siguienteGanador: { partido: "f", lado: "A" }, siguientePerdedor: { partido: "p-r2-0", lado: "B" } }),
        partido("p-r1-0", 1, 0, { cuadro: "perdedores", parejaA: "p2", siguienteGanador: { partido: "p-r2-0", lado: "A" } }),
        partido("p-r2-0", 2, 0, { cuadro: "perdedores", siguienteGanador: { partido: "f", lado: "B" } }),
        partido("f", 3, 0, { cuadro: "final" }),
      ],
    });
  const cuadros = () => within(screen.getByRole("group", { name: "Qué cuadro ver" }));

  it("un torneo de KO directo no enseña el selector de cuadros", () => {
    render(<TorneoVista torneo={torneo()} />);
    expect(screen.queryByRole("group", { name: "Qué cuadro ver" })).not.toBeInTheDocument();
  });

  it("el cuadro abre por el de ganadores, con sus rondas numeradas", async () => {
    render(<TorneoVista torneo={doble()} />);
    await irA("Cuadro");
    expect(cuadros().getByRole("button", { name: "Ganadores" })).toHaveAttribute("aria-pressed", "true");
    expect(rondas().getAllByRole("tab").map((x) => x.textContent)).toEqual(["Ronda 1", "Ronda 2"]);
    expect(screen.getAllByText("Tiki Taka").length).toBeGreaterThan(0);
  });

  it("el cuadro de perdedores enseña solo sus partidos", async () => {
    render(<TorneoVista torneo={doble()} />);
    await irA("Cuadro");
    await userEvent.click(cuadros().getByRole("button", { name: "Perdedores" }));
    expect(screen.getAllByText("Doble Pared").length).toBeGreaterThan(0);
    expect(screen.queryByText("Tiki Taka")).not.toBeInTheDocument();
  });

  it("la final tiene su propia vista", async () => {
    render(<TorneoVista torneo={doble()} />);
    await irA("Cuadro");
    await userEvent.click(cuadros().getByRole("button", { name: "Final" }));
    expect(rondas().getAllByRole("tab").map((x) => x.textContent)).toEqual(["Final"]);
  });
});

describe("TorneoVista: torneo solo para participantes, visto con el enlace", () => {
  const restringido = () => {
    const base = torneo();
    return torneo({
      estado: "inscripcion", inscripcionAbierta: true, visibilidad: "participantes", restringido: true,
      parejas: [], partidos: [], categorias: [{ ...base.categorias[0], fase: "inscripcion" }],
    });
  };

  it("avisa de que es privado y no enseña cuadro, partidos ni parejas", () => {
    render(<TorneoVista torneo={restringido()} />);
    expect(screen.getByRole("heading", { name: "Torneo del Bar Pepe" })).toBeInTheDocument();
    expect(screen.getByText("Este torneo es privado: solo lo ven sus participantes.")).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(screen.queryByText(/0 parejas/)).not.toBeInTheDocument();
  });

  it("pero deja apuntarse", () => {
    render(<TorneoVista torneo={restringido()} />);
    expect(screen.getByRole("button", { name: "Apuntarme" })).toBeInTheDocument();
  });
});

describe("TorneoVista: solicitudes de plaza", () => {
  it("no cuentan como parejas, y en la lista salen marcadas como pendientes", async () => {
    const base = torneo();
    render(<TorneoVista torneo={torneo({
      estado: "inscripcion", inscripcionAbierta: true, partidos: [], miParejaId: "p2",
      categorias: [{ ...base.categorias[0], fase: "inscripcion" }],
      parejas: [pareja("p1", "Los Zurdos"), { ...pareja("p2", "Los Nuevos"), estado: "pendiente" }],
    })} />);
    expect(screen.getByText(/1 pareja · 2 mesas/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Parejas" }));
    expect(screen.getByText("Los Nuevos").closest("li")).toHaveTextContent("Pendiente de aceptar");
  });
});
