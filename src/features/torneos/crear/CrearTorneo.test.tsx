import { pushMock } from "@/src/tests/mocks/router.mock";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CrearTorneo } from "./CrearTorneo";

vi.mock("@/src/shared/hooks/useGetAllFutbolines", () => ({
  useAllFutbolines: () => ({ data: [{ id: "s1", nombre: "Bar Pepe", ciudad: "Lugo", direccion: "Rúa 1" }] }),
}));
vi.mock("@/src/shared/components/SelectorDireccion/SelectorDireccion", () => ({ default: () => null }));

const fetchMock = vi.fn();
const clic = (rol: "button" | "radio", name: string | RegExp) => userEvent.click(screen.getByRole(rol, { name }));
const siguiente = () => clic("button", /Siguiente/);
const pasoActual = () => screen.getByRole("listitem", { current: "step" });
const rellenarDatos = async () => {
  await userEvent.type(screen.getByLabelText("Nombre del torneo"), "Torneo del Bar Pepe");
  await userEvent.type(screen.getByLabelText("Día"), "2027-01-10");
};
/** Del primer paso al de formato, sin tocar nada: torneo → lugar → parejas → formato */
const hastaFormato = async () => {
  await rellenarDatos();
  await siguiente();
  await siguiente();
  await siguiente();
};
/** Del primer paso al de inscripción, sin tocar nada por el camino */
const hastaInscripcion = async () => {
  await hastaFormato();
  await siguiente();
};
const cuerpoEnviado = () => JSON.parse(fetchMock.mock.calls[0][1].body);

describe("CrearTorneo", () => {
  beforeEach(() => {
    pushMock.mockClear();
    fetchMock.mockReset().mockResolvedValue(new Response(JSON.stringify({ data: { id: "t9" } })));
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("enseña un paso cada vez", async () => {
    render(<CrearTorneo puedeGrandes={false} />);
    expect(pasoActual()).toHaveTextContent("Torneo");
    expect(screen.getByRole("textbox", { name: "Nombre del torneo" })).toBeInTheDocument();
    expect(screen.queryByRole("radio", { name: /^Eliminatoria/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Crear torneo" })).not.toBeInTheDocument();
  });

  it("recorre los pasos, crea el torneo con lo elegido y abre su página", async () => {
    render(<CrearTorneo puedeGrandes={false} />);
    await rellenarDatos();
    await siguiente();
    expect(pasoActual()).toHaveTextContent("Lugar");
    await userEvent.type(screen.getByLabelText("Busca el bar"), "pepe");
    await clic("button", /Bar Pepe/);
    await clic("button", "Más futbolines");
    await siguiente();
    expect(pasoActual()).toHaveTextContent("Parejas");
    await siguiente();
    await clic("radio", /Fase de grupos \+ Eliminatoria/);
    await userEvent.click(within(screen.getByRole("group", { name: "Partidos de grupo" })).getByRole("radio", { name: /Al mejor de 3/ }));
    await siguiente();
    await userEvent.type(screen.getByLabelText("Contraseña para apuntarse"), "futbolin");
    await siguiente();
    expect(pasoActual()).toHaveTextContent("Resumen");
    await clic("button", "Crear torneo");

    const [url] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/torneos$/);
    expect(cuerpoEnviado()).toMatchObject({
      tipo: "bar",
      nombre: "Torneo del Bar Pepe",
      spotId: "s1",
      numMesas: 2,
      inscripcion: { modo: "contrasena", password: "futbolin" },
      categoria: {
        formato: "grupos_eliminatoria",
        formatoGrupos: { golesPorJuego: 7, mejorDe: 3 },
        formatoCuadro: { golesPorJuego: 7, mejorDe: 1 },
      },
    });
    // No se sabe cuántas parejas habrá: grupos y cuántas pasan se deciden al empezar
    for (const campo of ["numGrupos", "pasan", "plazas"]) expect(cuerpoEnviado().categoria).not.toHaveProperty(campo);
    expect(pushMock).toHaveBeenCalledWith("/app/torneos/t9");
  });

  it("sin nombre no se pasa de paso: dice qué falta y lleva el foco al campo", async () => {
    render(<CrearTorneo puedeGrandes={false} />);
    await siguiente();
    expect(pasoActual()).toHaveTextContent("Torneo");
    expect(screen.getByText("Ponle un nombre de al menos 3 letras.")).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre del torneo")).toHaveFocus();
  });

  it("sin contraseña no se llega al resumen", async () => {
    render(<CrearTorneo puedeGrandes={false} />);
    await hastaInscripcion();
    await siguiente();
    expect(pasoActual()).toHaveTextContent("Inscripción");
    expect(screen.getByText("La contraseña necesita al menos 4 caracteres.")).toBeInTheDocument();
  });

  it("pulsar Intro en un campo avanza de paso, no crea el torneo a medias", async () => {
    render(<CrearTorneo puedeGrandes={false} />);
    await rellenarDatos();
    await userEvent.type(screen.getByLabelText("Nombre del torneo"), "{Enter}");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(pasoActual()).toHaveTextContent("Lugar");
  });

  it("se puede volver a un paso anterior sin perder lo escrito", async () => {
    render(<CrearTorneo puedeGrandes={false} />);
    await rellenarDatos();
    await siguiente();
    await clic("button", /Torneo/);
    expect(screen.getByLabelText("Nombre del torneo")).toHaveValue("Torneo del Bar Pepe");
  });

  it("el torneo grande está cerrado para quien no tiene acceso", () => {
    render(<CrearTorneo puedeGrandes={false} />);
    expect(screen.getByRole("radio", { name: /Torneo grande/ })).toBeDisabled();
    // El motivo va dentro de la propia tarjeta bloqueada, no suelto debajo
    const tarjeta = screen.getByRole("radio", { name: /Torneo grande/ }).closest("label")!;
    expect(tarjeta).toHaveClass("cursor-not-allowed");
    expect(within(tarjeta).getByRole("link", { name: /Instagram/ })).toHaveAttribute("href", "https://www.instagram.com/futbolinapp/");
  });

  it("los partidos se explican con lo que hay que ganar, y los goles para ganar van después", async () => {
    render(<CrearTorneo puedeGrandes={false} />);
    await hastaFormato();
    const cuadro = within(screen.getByRole("group", { name: "Partidos del cuadro" }));
    expect(cuadro.getByRole("radio", { name: "Partido único" })).toBeChecked();
    expect(cuadro.getByRole("radio", { name: /Al mejor de 3.*Pasa el que gane 2 partidos/ })).toBeInTheDocument();
    expect(cuadro.getByRole("radio", { name: /Al mejor de 5.*Pasa el que gane 3 partidos/ })).toBeInTheDocument();

    const goles = screen.getByText("Goles para ganar");
    expect(screen.queryByText("Goles por juego")).not.toBeInTheDocument();
    // Después de los partidos del cuadro en la página
    expect(screen.getByRole("group", { name: "Partidos del cuadro" }).compareDocumentPosition(goles) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    await clic("radio", /Fase de grupos \+ Eliminatoria/);
    // En grupos nadie "pasa" por ganar un partido: se gana
    expect(within(screen.getByRole("group", { name: "Partidos de grupo" })).getByRole("radio", { name: /Al mejor de 3.*Gana el que gane 2 partidos/ })).toBeInTheDocument();
  });

  describe("semifinales y final distintas", () => {
    const enFormato = async () => {
      render(<CrearTorneo puedeGrandes={false} />);
      await hastaFormato();
    };
    const activar = () => userEvent.click(screen.getByRole("checkbox", { name: "Semifinales y final distintas" }));

    it("de entrada no se ve nada de rondas: todo el cuadro va igual", async () => {
      await enFormato();
      expect(screen.getByRole("checkbox", { name: "Semifinales y final distintas" })).not.toBeChecked();
      expect(screen.queryByRole("group", { name: "Semifinales" })).not.toBeInTheDocument();
    });

    it("al activarlo, semifinales y final arrancan con lo mismo que el resto", async () => {
      await enFormato();
      await clic("button", "Más goles");
      await clic("radio", /Al mejor de 3/);
      await activar();
      for (const ronda of ["Semifinales", "Final"]) {
        const fila = within(screen.getByRole("group", { name: ronda }));
        expect(fila.getByRole("radio", { name: "Al mejor de 3" })).toBeChecked();
        expect(fila.getByRole("status")).toHaveTextContent("8");
      }
    });

    it("manda lo que se cambie en cada ronda", async () => {
      await enFormato();
      await activar();
      await userEvent.click(within(screen.getByRole("group", { name: "Semifinales" })).getByRole("radio", { name: "Al mejor de 3" }));
      const final = within(screen.getByRole("group", { name: "Final" }));
      await userEvent.click(final.getByRole("radio", { name: "Al mejor de 5" }));
      await userEvent.click(final.getByRole("button", { name: "Más goles en la final" }));
      await siguiente();
      await clic("radio", /Las apunto yo/);
      await siguiente();

      const resumen = within(screen.getByRole("region", { name: "Así queda tu torneo" }));
      expect(resumen.getByText("Semifinales al mejor de 3, a 7 goles")).toBeInTheDocument();
      expect(resumen.getByText("Final al mejor de 5, a 8 goles")).toBeInTheDocument();

      await clic("button", "Crear torneo");
      expect(cuerpoEnviado().categoria).toMatchObject({
        formatoCuadro: { golesPorJuego: 7, mejorDe: 1 },
        formatoSemifinal: { golesPorJuego: 7, mejorDe: 3 },
        formatoFinal: { golesPorJuego: 8, mejorDe: 5 },
      });
    });

    it("al desactivarlo vuelve a ir todo igual", async () => {
      await enFormato();
      await activar();
      await userEvent.click(within(screen.getByRole("group", { name: "Final" })).getByRole("radio", { name: "Al mejor de 5" }));
      await activar();
      await siguiente();
      await clic("radio", /Las apunto yo/);
      await siguiente();
      await clic("button", "Crear torneo");
      expect(cuerpoEnviado().categoria).not.toHaveProperty("formatoFinal");
    });

    it("avisa de que el tercer puesto se juega como las semifinales", async () => {
      await enFormato();
      await activar();
      expect(screen.getByText("El partido por el tercer puesto se juega como las semifinales.")).toBeInTheDocument();
    });
  });

  describe("parejas sabidas o no", () => {
    const hastaParejas = async () => {
      render(<CrearTorneo puedeGrandes={false} />);
      await rellenarDatos();
      await siguiente();
      await siguiente();
    };
    const sabidas = () => clic("radio", /Sí, el número está cerrado/);
    const hastaResumen = async () => {
      await siguiente();
      await clic("radio", /Las apunto yo/);
      await siguiente();
    };

    it("pregunta si se sabe cuántas parejas habrá; de entrada, que no", async () => {
      await hastaParejas();
      expect(screen.getByRole("radio", { name: /No lo sé todavía/ })).toBeChecked();
      expect(screen.queryByRole("button", { name: "Más parejas" })).not.toBeInTheDocument();
    });

    it("sabiéndolo se dice cuántas son, y en formato se deciden ya grupos y cuántas pasan", async () => {
      await hastaParejas();
      await sabidas();
      await clic("button", "Menos parejas");
      await siguiente();
      await clic("radio", /Fase de grupos \+ Eliminatoria/);
      expect(screen.queryByText(/lo decides al empezar/)).not.toBeInTheDocument();
      await clic("button", "Menos grupos");

      const cuentas = within(screen.getByRole("region", { name: "Con 15 parejas" }));
      expect(cuentas.getByText("3 grupos de 5, todas contra todas")).toBeInTheDocument();
      expect(cuentas.getByText("30 + 5 partidos")).toBeInTheDocument();

      await hastaResumen();
      const resumen = within(screen.getByRole("region", { name: "Así queda tu torneo" }));
      expect(resumen.getByText("15 parejas, plazas cerradas")).toBeInTheDocument();
      expect(resumen.getByText("3 grupos, pasan 2 de cada uno")).toBeInTheDocument();
      await clic("button", "Crear torneo");
      expect(cuerpoEnviado().categoria).toMatchObject({ plazas: 15, numGrupos: 3, pasan: 2 });
    });

    it("bajo el selector de grupos dice cómo quedan repartidas las parejas", async () => {
      await hastaParejas();
      await sabidas();
      await siguiente();
      await clic("radio", /Fase de grupos \+ Eliminatoria/);
      expect(screen.getByText("Se harán 4 grupos de 4 parejas cada uno.")).toBeInTheDocument();
      await clic("button", "Menos grupos");
      // 16 parejas en 3 grupos: uno de 6 y dos de 5
      expect(screen.getByText("Se harán 3 grupos de 5 o 6 parejas (2 grupos de 5 y uno de 6).")).toBeInTheDocument();
      for (let i = 0; i < 2; i++) await clic("button", "Más grupos");
      expect(screen.getByText("Se harán 5 grupos de 3 o 4 parejas (4 grupos de 3 y uno de 4).")).toBeInTheDocument();
      await clic("button", "Más grupos");
      expect(screen.getByText("Se harán 6 grupos de 2 o 3 parejas (2 grupos de 2 y 4 de 3).")).toBeInTheDocument();
      for (let i = 0; i < 3; i++) await clic("button", "Menos grupos");
      for (let i = 0; i < 2; i++) await clic("button", "Menos grupos");
      expect(screen.getByText("Se hará 1 grupo con las 16 parejas.")).toBeInTheDocument();
    });

    it("pueden pasar todas: los grupos deciden solo el sitio en el cuadro", async () => {
      await hastaParejas();
      await sabidas();
      await siguiente();
      await clic("radio", /Fase de grupos \+ Eliminatoria/);
      await userEvent.click(screen.getByRole("checkbox", { name: "Pasan todas las parejas" }));
      expect(screen.getByText("Los ganadores se cruzarán con los perdedores en las primeras rondas.")).toBeInTheDocument();
      expect(within(screen.getByRole("region", { name: "Con 16 parejas" })).getByText("24 + 15 partidos")).toBeInTheDocument();
      await hastaResumen();
      await clic("button", "Crear torneo");
      expect(cuerpoEnviado().categoria.pasan).toBe("todas");
    });

    describe("«Pasan todas» y el número van juntos", () => {
      const todas = () => screen.getByRole("checkbox", { name: "Pasan todas las parejas" });
      const pasan = () => within(screen.getByRole("button", { name: "Que pasen más" }).parentElement!).getByRole("status");
      // 16 parejas en 4 grupos de 4
      const enGrupos = async () => {
        await hastaParejas();
        await sabidas();
        await siguiente();
        await clic("radio", /Fase de grupos \+ Eliminatoria/);
      };

      it("al subir el número hasta el tamaño del grupo se marca sola", async () => {
        await enGrupos();
        await clic("button", "Que pasen más");
        expect(todas()).not.toBeChecked();
        await clic("button", "Que pasen más");
        expect(pasan()).toHaveTextContent("4");
        expect(todas()).toBeChecked();
        expect(screen.getByRole("button", { name: "Que pasen más" })).toBeDisabled();
      });

      it("al marcarla el número sube al máximo", async () => {
        await enGrupos();
        expect(pasan()).toHaveTextContent("2");
        await userEvent.click(todas());
        expect(pasan()).toHaveTextContent("4");
      });

      it("al bajar el número se desmarca", async () => {
        await enGrupos();
        await userEvent.click(todas());
        await clic("button", "Que pasen menos");
        expect(pasan()).toHaveTextContent("3");
        expect(todas()).not.toBeChecked();
      });

      it("al desmarcarla baja una del máximo", async () => {
        await enGrupos();
        await userEvent.click(todas());
        await userEvent.click(todas());
        expect(pasan()).toHaveTextContent("3");
      });

      it("con grupos desiguales el máximo es el grupo más grande", async () => {
        await enGrupos();
        await clic("button", "Menos grupos");
        // 3 grupos: uno de 6 y dos de 5
        await userEvent.click(todas());
        expect(pasan()).toHaveTextContent("6");
        await clic("button", "Que pasen menos");
        expect(pasan()).toHaveTextContent("5");
        expect(todas()).not.toBeChecked();
      });

      it("si al cambiar los grupos el número ya los cubre, se marca sola", async () => {
        await enGrupos();
        // Pasan 2; con 8 grupos de 2, dos son todas
        for (let i = 0; i < 4; i++) await clic("button", "Más grupos");
        expect(todas()).toBeChecked();
      });
    });

    it("no deja pedir más grupos de los que las parejas llenan", async () => {
      await hastaParejas();
      await sabidas();
      for (let i = 0; i < 11; i++) await clic("button", "Menos parejas");
      await siguiente();
      await clic("radio", /Fase de grupos \+ Eliminatoria/);
      // 5 parejas: como mucho 2 grupos (de 2 y 3)
      expect(within(screen.getByRole("region", { name: "Con 5 parejas" })).getByText("2 grupos de 2 o 3, todas contra todas")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Más grupos" })).toBeDisabled();
    });

    it("en eliminatoria con las parejas sabidas dice de cuántas es el cuadro y manda las plazas", async () => {
      await hastaParejas();
      await sabidas();
      await siguiente();
      expect(within(screen.getByRole("region", { name: "Con 16 parejas" })).getByText("15 partidos")).toBeInTheDocument();
      await hastaResumen();
      await clic("button", "Crear torneo");
      expect(cuerpoEnviado().categoria).toMatchObject({ formato: "eliminatoria", plazas: 16 });
    });
  });

  it("los goles para ganar se eligen aparte en grupos y en el cuadro", async () => {
    render(<CrearTorneo puedeGrandes={false} />);
    await hastaFormato();
    expect(screen.queryByRole("button", { name: "Más goles en grupos" })).not.toBeInTheDocument();
    await clic("radio", /Fase de grupos \+ Eliminatoria/);
    // El de grupos va con los partidos de grupo, antes que los del cuadro
    const enGrupos = screen.getByRole("button", { name: "Menos goles en grupos" });
    expect(enGrupos.compareDocumentPosition(screen.getByRole("group", { name: "Partidos del cuadro" })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await userEvent.click(enGrupos);
    await userEvent.click(enGrupos);
    await clic("button", "Más goles");
    await siguiente();
    await clic("radio", /Las apunto yo/);
    await siguiente();

    const resumen = within(screen.getByRole("region", { name: "Así queda tu torneo" }));
    expect(resumen.getByText("Partidos de grupo a un partido, a 5 goles")).toBeInTheDocument();
    expect(resumen.getByText("Partidos del cuadro a un partido, a 8 goles")).toBeInTheDocument();
    await clic("button", "Crear torneo");
    expect(cuerpoEnviado().categoria).toMatchObject({
      formatoGrupos: { golesPorJuego: 5, mejorDe: 1 },
      formatoCuadro: { golesPorJuego: 8, mejorDe: 1 },
    });
  });

  it("lo oculto a la vista queda anclado a su tarjeta, no a la página", async () => {
    // Un elemento sr-only sin ancestro posicionado se ancla al <body>: no se mueve con el
    // contenido, alarga la página y al bajar se desplaza todo, menú lateral incluido
    const { container } = render(<CrearTorneo puedeGrandes={false} />);
    await hastaFormato();
    await clic("radio", /Fase de grupos \+ Eliminatoria/);
    await userEvent.click(screen.getByRole("checkbox", { name: "Semifinales y final distintas" }));
    const ocultos = [...container.querySelectorAll(".sr-only")];
    expect(ocultos.length).toBeGreaterThan(15);
    for (const el of ocultos) expect(el.parentElement!.closest(".relative")).not.toBeNull();
  });

  it("cada formato lleva su dibujo: solo cuadro, o grupos y cuadro", async () => {
    render(<CrearTorneo puedeGrandes={false} />);
    await hastaFormato();
    const tarjeta = (nombre: RegExp) => screen.getByRole("radio", { name: nombre }).closest("label")!;
    expect(tarjeta(/^Eliminatoria/).querySelectorAll("svg")).toHaveLength(1);
    expect(tarjeta(/Fase de grupos \+ Eliminatoria/).querySelectorAll("svg")).toHaveLength(2);
  });

  it("con grupos no pregunta cuántos: avisa de que se deciden al empezar", async () => {
    render(<CrearTorneo puedeGrandes={false} />);
    await hastaFormato();
    await clic("radio", /Fase de grupos \+ Eliminatoria/);
    expect(screen.queryByRole("button", { name: "Más grupos" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Más parejas" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Que pasen más" })).not.toBeInTheDocument();
    expect(screen.getByText(/Cuántos grupos hay y cuántas parejas pasan de cada uno lo decides al empezar/)).toBeInTheDocument();
  });

  it("el resumen repasa lo elegido antes de crear", async () => {
    render(<CrearTorneo puedeGrandes={false} />);
    await rellenarDatos();
    await siguiente();
    await userEvent.type(screen.getByLabelText("Busca el bar"), "pepe");
    await clic("button", /Bar Pepe/);
    await siguiente();
    await siguiente();
    await clic("radio", /Fase de grupos \+ Eliminatoria/);
    await siguiente();
    await clic("radio", /Las apunto yo/);
    await siguiente();
    const resumen = within(screen.getByRole("region", { name: "Así queda tu torneo" }));
    expect(resumen.getByText("Torneo del Bar Pepe")).toBeInTheDocument();
    expect(resumen.getByText("Bar Pepe · Lugo")).toBeInTheDocument();
    expect(resumen.getByText("Fase de grupos + Eliminatoria")).toBeInTheDocument();
    expect(resumen.getByText("Las que se apunten")).toBeInTheDocument();
    expect(resumen.getByText("Grupos y cuántas pasan se deciden al empezar.")).toBeInTheDocument();
    expect(resumen.getByText("Partidos de grupo a un partido, a 7 goles")).toBeInTheDocument();
    expect(resumen.getByText("Partidos del cuadro a un partido, a 7 goles")).toBeInTheDocument();
    expect(resumen.getByText("1 futbolín")).toBeInTheDocument();
    expect(resumen.getByText("Las apunto yo")).toBeInTheDocument();
  });

  it("si la API lo rechaza, enseña su motivo y deja reintentar", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "La creación de torneos está en pruebas" }), { status: 403 }));
    render(<CrearTorneo puedeGrandes={false} />);
    await hastaInscripcion();
    await clic("radio", /Las apunto yo/);
    await siguiente();
    await clic("button", "Crear torneo");
    expect(await screen.findByRole("alert")).toHaveTextContent("La creación de torneos está en pruebas");
    expect(screen.getByRole("button", { name: "Crear torneo" })).toBeEnabled();
  });
});
