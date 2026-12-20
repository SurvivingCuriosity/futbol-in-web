import { pushMock } from "@/src/tests/mocks/router.mock";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CrearTorneo } from "./CrearTorneo";

vi.mock("@/src/shared/hooks/useGetAllFutbolines", () => ({
  useAllFutbolines: () => ({ data: [{ id: "s1", nombre: "Bar Pepe", ciudad: "Lugo", direccion: "Rúa 1" }] }),
}));
vi.mock("@/src/shared/components/SelectorDireccion/SelectorDireccion", () => ({ default: () => null }));

const fetchMock = vi.fn();
const clic = (rol: "button" | "radio" | "switch", name: string | RegExp) => userEvent.click(screen.getByRole(rol, { name }));
/** Elige torneo de bar (lo que viene marcado) y entra al asistente */
const empezar = async () => {
  const pintado = render(<CrearTorneo puedeGrandes={false} />);
  await clic("button", "Comenzar");
  return pintado;
};
const siguiente = () => clic("button", /Siguiente/);
const pasoActual = () => screen.getByRole("listitem", { current: "step" });
const rellenarDatos = async () => {
  await userEvent.type(screen.getByLabelText("Nombre del torneo"), "Torneo del Bar Pepe");
  await userEvent.type(screen.getByLabelText("Día"), "2027-01-10");
  await userEvent.type(screen.getByLabelText("Busca el bar"), "pepe");
  await clic("button", /Bar Pepe/);
};
/** Del primer paso (parejas) al de formato */
const hastaFormato = () => siguiente();
/** De inscripción al resumen, pasando por nombre, día y lugar, que es lo último que se pide */
const aResumen = async () => {
  await siguiente();
  await rellenarDatos();
  await siguiente();
};
/** Pulsa "Siguiente" hasta que aparece lo que se busca; si ya está a la vista, no hace nada */
const irA = async (visible: () => unknown) => {
  for (let i = 0; i < 7 && !visible(); i++) await siguiente();
};
// Tras elegir el formato vienen sus detalles: grupos (si los hay y se saben las parejas), cómo se elimina, y partidos y goles
const aGrupos = () => irA(() => screen.queryByRole("group", { name: "Partidos de grupo" }));
const aEliminacion = () => irA(() => screen.queryByRole("group", { name: "¿Cómo se elimina?" }));
const aPartidos = () => irA(() => screen.queryByRole("group", { name: "Partidos del cuadro" }));
const aVisibilidad = () => irA(() => screen.queryByRole("group", { name: "Visibilidad" }));
const aInscripcion = () => irA(() => screen.queryByRole("switch", { name: /Con QR/ }));
const hastaInscripcion = aInscripcion;
const cuerpoEnviado = () => JSON.parse(fetchMock.mock.calls[0][1].body);

describe("CrearTorneo", () => {
  beforeEach(() => {
    pushMock.mockClear();
    fetchMock.mockReset().mockResolvedValue(new Response(JSON.stringify({ data: { id: "t9" } })));
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("enseña un paso cada vez", async () => {
    await empezar();
    expect(screen.getByRole("radio", { name: /No lo sé todavía/ })).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Nombre del torneo" })).not.toBeInTheDocument();
    expect(screen.queryByRole("radio", { name: /^Eliminatoria/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Crear torneo" })).not.toBeInTheDocument();
  });

  it("recorre los pasos, crea el torneo con lo elegido y abre su página", async () => {
    await empezar();
    await siguiente();
    await clic("radio", /Fase de grupos \+ Eliminatoria/);
    await siguiente();
    expect(pasoActual()).toHaveTextContent("Fase de grupos");
    await userEvent.click(within(screen.getByRole("group", { name: "Partidos de grupo" })).getByRole("radio", { name: /Al mejor de 3/ }));
    await siguiente();
    expect(pasoActual()).toHaveTextContent("Eliminación");
    await siguiente();
    expect(pasoActual()).toHaveTextContent("Cuadro");
    await siguiente();
    // La visibilidad tiene su pantalla, antes de cómo se apunta la gente
    await siguiente();
    await clic("switch", /Con una contraseña/);
    await userEvent.type(screen.getByLabelText("Contraseña para apuntarse"), "futbolin");
    await siguiente();
    // Nombre, día y lugar van juntos y son lo último antes del resumen
    await rellenarDatos();
    await clic("button", "Más futbolines");
    await siguiente();
    await clic("button", "Crear torneo");

    const [url] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/torneos$/);
    expect(cuerpoEnviado()).toMatchObject({
      tipo: "bar",
      nombre: "Torneo del Bar Pepe",
      spotId: "s1",
      numMesas: 2,
      inscripcion: { modos: ["qr", "contrasena"], password: "futbolin" },
      categoria: {
        formato: "grupos_eliminatoria",
        formatoGrupos: { golesPorJuego: 5, mejorDe: 3 },
        formatoCuadro: { golesPorJuego: 7, mejorDe: 1 },
      },
    });
    // No se sabe cuántas parejas habrá: grupos y cuántas pasan se deciden al empezar
    for (const campo of ["numGrupos", "pasan", "plazas"]) expect(cuerpoEnviado().categoria).not.toHaveProperty(campo);
    expect(pushMock).toHaveBeenCalledWith("/app/torneos/t9");
  });

  /** Hasta la pantalla de nombre, día y lugar, con las parejas apuntadas a mano para no pedir contraseña */
  const hastaDatos = async () => {
    await empezar();
    await hastaInscripcion();
    await clic("switch", /Con QR/);
    await siguiente();
  };

  it("el cartel es opcional: si se elige, se sube al torneo recién creado antes de abrirlo; se puede quitar", async () => {
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:cartel", revokeObjectURL: () => undefined }));
    fetchMock.mockImplementation(async () => new Response(JSON.stringify({ data: { id: "t9" } })));
    await empezar();
    await aInscripcion();
    await siguiente();
    await rellenarDatos();
    const foto = new File(["x"], "cartel.png", { type: "image/png" });
    await userEvent.upload(screen.getByLabelText("Subir cartel"), foto);
    await clic("button", "Quitar");
    expect(screen.queryByLabelText("Cambiar cartel")).not.toBeInTheDocument();
    await userEvent.upload(screen.getByLabelText("Subir cartel"), foto);
    await siguiente();
    await clic("button", "Crear torneo");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [ruta, opciones] = fetchMock.mock.calls[1];
    expect(ruta).toMatch(/\/torneos\/t9\/cartel$/);
    expect(opciones.method).toBe("PUT");
    expect(opciones.body.get("file")).toBe(foto);
    expect(pushMock).toHaveBeenCalledWith("/app/torneos/t9");
  });

  it("sin cartel solo se crea el torneo, y si el cartel falla el torneo se abre igual", async () => {
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:cartel", revokeObjectURL: () => undefined }));
    fetchMock.mockImplementation(async (ruta: string) =>
      ruta.endsWith("/cartel") ? new Response("{}", { status: 503 }) : new Response(JSON.stringify({ data: { id: "t9" } }))
    );
    await empezar();
    await aInscripcion();
    await siguiente();
    await rellenarDatos();
    await userEvent.upload(screen.getByLabelText("Subir cartel"), new File(["x"], "cartel.png", { type: "image/png" }));
    await siguiente();
    await clic("button", "Crear torneo");
    expect(pushMock).toHaveBeenCalledWith("/app/torneos/t9");
  });

  it("sin nombre no se pasa de paso: dice qué falta y lleva el foco al campo", async () => {
    await hastaDatos();
    await siguiente();
    expect(screen.queryByRole("region", { name: "Así queda tu torneo" })).not.toBeInTheDocument();
    expect(screen.getByText("Ponle un nombre de al menos 3 letras.")).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre del torneo")).toHaveFocus();
  });

  it("la visibilidad y cómo se apunta la gente llevan un dibujo en cada opción", async () => {
    await empezar();
    await aVisibilidad();
    const conDibujo = (opcion: HTMLElement) => expect(opcion.closest("label")!.querySelectorAll("svg")).toHaveLength(1);
    const visibilidad = within(screen.getByRole("group", { name: "Visibilidad" })).getAllByRole("radio");
    expect(visibilidad).toHaveLength(3);
    visibilidad.forEach(conDibujo);
    await siguiente();
    const formas = within(screen.getByRole("group", { name: "¿Cómo se apunta la gente?" })).getAllByRole("switch");
    expect(formas).toHaveLength(4);
    formas.forEach(conDibujo);
  });

  it("primero se elige la visibilidad, en su pantalla, y después cómo se apunta la gente", async () => {
    await empezar();
    await aVisibilidad();
    const visibilidad = within(screen.getByRole("group", { name: "Visibilidad" }));
    expect(screen.queryByRole("group", { name: "¿Cómo se apunta la gente?" })).not.toBeInTheDocument();
    expect(visibilidad.getByRole("radio", { name: /Cualquiera/ })).toBeChecked();
    await userEvent.click(visibilidad.getByRole("radio", { name: /Privado.*Solo lo ven quienes participan/ }));
    await siguiente();
    expect(screen.queryByRole("group", { name: "Visibilidad" })).not.toBeInTheDocument();
    expect(screen.getByRole("group", { name: "¿Cómo se apunta la gente?" })).toBeInTheDocument();
    await aResumen();
    expect(within(screen.getByRole("region", { name: "Así queda tu torneo" })).getByText("Lo ve solo quien participa")).toBeInTheDocument();
    await clic("button", "Crear torneo");
    expect(cuerpoEnviado().visibilidad).toBe("participantes");
  });

  it("por defecto la gente se apunta con QR, sin inventar contraseña, y una frase lo dice claro", async () => {
    await empezar();
    await aInscripcion();
    expect(screen.getByRole("switch", { name: /Con QR/ })).toBeChecked();
    expect(screen.queryByRole("textbox", { name: "Contraseña para apuntarse" })).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Se apunta quien escanee el QR. Tú puedes apuntar parejas a mano en cualquier caso.");
    await aResumen();
    expect(within(screen.getByRole("region", { name: "Así queda tu torneo" })).getByText("Se apunta quien escanee el QR.")).toBeInTheDocument();
    await clic("button", "Crear torneo");
    expect(cuerpoEnviado().inscripcion).toEqual({ modos: ["qr"] });
  });

  it("QR, contraseña y aprobación se encienden por separado, y la frase dice qué pasará", async () => {
    await empezar();
    await aInscripcion();
    const frase = () => screen.getByRole("status").textContent;
    await clic("switch", /Con tu aprobación/);
    await clic("switch", /Con una contraseña/);
    for (const nombre of [/Con QR/, /Con una contraseña/, /Con tu aprobación/]) expect(screen.getByRole("switch", { name: nombre })).toBeChecked();
    expect(frase()).toContain("Quien escanee el QR o tenga la contraseña entra directamente. Los demás piden plaza y tú decides.");
    await clic("switch", /Con una contraseña/);
    expect(frase()).toContain("Quien escanee el QR entra directamente. Los demás piden plaza y tú decides.");
    await aResumen();
    expect(within(screen.getByRole("region", { name: "Así queda tu torneo" })).getByText("Quien escanee el QR entra directamente. Los demás piden plaza y tú decides.")).toBeInTheDocument();
    await clic("button", "Crear torneo");
    expect(cuerpoEnviado().inscripcion).toEqual({ modos: ["qr", "aprobacion"] });
  });

  it("la inscripción libre no pide nada: al encenderla desaparecen las demás formas", async () => {
    await empezar();
    await aInscripcion();
    await clic("switch", /Inscripción libre/);
    expect(screen.getAllByRole("switch")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveTextContent("Se apunta quien quiera, sin QR ni contraseña.");
    await aResumen();
    await clic("button", "Crear torneo");
    expect(cuerpoEnviado().inscripcion).toEqual({ modos: ["libre"] });
  });

  it("con todo apagado solo apunta quien organiza, y la frase lo dice", async () => {
    await empezar();
    await aInscripcion();
    await clic("switch", /Con QR/);
    expect(screen.getAllByRole("switch", { checked: false })).toHaveLength(4);
    expect(screen.getByRole("status")).toHaveTextContent(/^Solo tú apuntas a las parejas\.$/);
    await aResumen();
    await clic("button", "Crear torneo");
    expect(cuerpoEnviado().inscripcion).toEqual({ modos: ["manual"] });
  });

  it("en un torneo privado solo se ofrece el QR, y lo explica; al volver a público salen todas", async () => {
    await empezar();
    await aInscripcion();
    await clic("switch", /Con una contraseña/);
    await clic("button", "Atrás");
    await clic("radio", /Privado/);
    await siguiente();
    expect(screen.getAllByRole("switch")).toHaveLength(1);
    // La contraseña elegida antes deja de valer: se queda el QR
    expect(screen.getByRole("switch", { name: /Con QR/ })).toBeChecked();
    expect(screen.queryByRole("textbox", { name: "Contraseña para apuntarse" })).not.toBeInTheDocument();
    expect(screen.getByText("En un torneo privado la gente solo puede apuntarse con el QR.")).toBeInTheDocument();
    await clic("button", "Atrás");
    await clic("radio", /Cualquiera/);
    await siguiente();
    expect(screen.getAllByRole("switch")).toHaveLength(4);
  });

  it("sin contraseña no se llega al resumen", async () => {
    await empezar();
    await hastaInscripcion();
    await clic("switch", /Con una contraseña/);
    await siguiente();
    expect(screen.queryByRole("textbox", { name: "Nombre del torneo" })).not.toBeInTheDocument();
    expect(screen.getByText("La contraseña necesita al menos 4 caracteres.")).toBeInTheDocument();
  });

  it("pulsar Intro en un campo avanza de paso, no crea el torneo a medias", async () => {
    await hastaDatos();
    await rellenarDatos();
    await userEvent.type(screen.getByLabelText("Nombre del torneo"), "{Enter}");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByRole("region", { name: "Así queda tu torneo" })).toBeInTheDocument();
  });

  it("se puede volver a un paso anterior sin perder lo escrito", async () => {
    await hastaDatos();
    await rellenarDatos();
    await siguiente();
    await clic("button", "Atrás");
    expect(screen.getByLabelText("Nombre del torneo")).toHaveValue("Torneo del Bar Pepe");
  });

  it("sin sitio no se pasa al resumen y se dice qué falta", async () => {
    await hastaDatos();
    await userEvent.type(screen.getByLabelText("Nombre del torneo"), "Torneo del Bar Pepe");
    await userEvent.type(screen.getByLabelText("Día"), "2027-01-10");
    await siguiente();
    expect(screen.getByText(/Elige dónde se juega/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Crear torneo" })).not.toBeInTheDocument();
  });

  it("nombre, día y lugar se piden juntos en la misma pantalla", async () => {
    await hastaDatos();
    for (const campo of ["Nombre del torneo", "Día", "Busca el bar"]) expect(screen.getByLabelText(campo)).toBeVisible();
  });

  describe("antes de empezar: qué tipo de torneo", () => {
    const comenzar = () => screen.getByRole("button", { name: "Comenzar" });

    it("al entrar solo se elige entre torneo de bar y torneo grande", () => {
      render(<CrearTorneo puedeGrandes={false} />);
      expect(screen.getByRole("radio", { name: /Torneo de bar/ })).toBeChecked();
      expect(comenzar()).toBeEnabled();
      expect(screen.queryByRole("textbox", { name: "Nombre del torneo" })).not.toBeInTheDocument();
      expect(screen.queryByRole("listitem", { current: "step" })).not.toBeInTheDocument();
    });

    it("cada tipo lleva su dibujo y el de bar no habla de un máximo de futbolines", () => {
      render(<CrearTorneo puedeGrandes={false} />);
      for (const nombre of [/Torneo de bar/, /Torneo grande/]) {
        expect(screen.getByRole("radio", { name: nombre }).closest("label")!.querySelectorAll("svg")).toHaveLength(1);
      }
      expect(screen.getByRole("radio", { name: /Torneo de bar/ }).closest("label")).not.toHaveTextContent(/futbol/i);
    });

    it("un torneo de bar puede tener más de 4 futbolines", async () => {
      await empezar();
      await aInscripcion();
      await clic("switch", /Con QR/);
      await siguiente();
      for (let i = 0; i < 5; i++) await clic("button", "Más futbolines");
      expect(screen.getByRole("button", { name: "Más futbolines" })).toBeEnabled();
    });

    it("sin acceso, el torneo grande sale bloqueado y debajo se explica cómo pedirlo", () => {
      render(<CrearTorneo puedeGrandes={false} />);
      expect(screen.getByRole("radio", { name: /Torneo grande/ })).toBeDisabled();
      expect(screen.getByRole("link", { name: /Instagram/ })).toHaveAttribute("href", "https://www.instagram.com/futbolinapp/");
      expect(comenzar()).toBeEnabled();
    });

    it("mientras no se sabe si tiene acceso, espera bloqueado y sin el aviso", () => {
      render(<CrearTorneo />);
      expect(screen.getByRole("radio", { name: /Torneo grande/ })).toBeDisabled();
      expect(screen.queryByRole("link", { name: /Instagram/ })).not.toBeInTheDocument();
    });

    it("con acceso, el torneo grande se puede comenzar", async () => {
      render(<CrearTorneo puedeGrandes />);
      await clic("radio", /Torneo grande/);
      expect(comenzar()).toBeEnabled();
      expect(screen.queryByRole("link", { name: /Instagram/ })).not.toBeInTheDocument();
    });

    it("al comenzar aparecen los pasos, y lo primero es si se sabe cuántas parejas habrá", async () => {
      await empezar();
      expect(screen.getByRole("radio", { name: /No lo sé todavía/ })).toBeChecked();
      expect(screen.queryByRole("radio", { name: /Torneo grande/ })).not.toBeInTheDocument();
    });

    describe("la barra de pasos", () => {
      // Solo los de la barra: en la página hay más listas
      const pasos = () => [...pasoActual().parentElement!.children];
      const sinBarra = () => expect(screen.queryByRole("listitem", { current: "step" })).not.toBeInTheDocument();

      it("no sale al elegir parejas ni formato: solo en los detalles del formato", async () => {
        await empezar();
        sinBarra();
        await siguiente();
        expect(screen.getByRole("radio", { name: /^Eliminatoria/ })).toBeInTheDocument();
        sinBarra();
        await siguiente();
        expect(pasoActual()).toHaveTextContent("Eliminación");
        expect(pasos()).toHaveLength(2);
        await aInscripcion();
        sinBarra();
      });

      it("con grupos gana un paso, que recoge también cómo son sus partidos", async () => {
        await empezar();
        await siguiente();
        await clic("radio", /Fase de grupos \+ Eliminatoria/);
        await siguiente();
        expect(pasoActual()).toHaveTextContent("Fase de grupos");
        expect(pasos()).toHaveLength(3);
        // El nombre del paso ya lo dice la barra: sin título repetido debajo
        expect(screen.queryByRole("heading", { name: "Fase de grupos" })).not.toBeInTheDocument();
        expect(screen.getByRole("group", { name: "Partidos de grupo" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Más goles en grupos" })).toBeInTheDocument();
        // Sin saber las parejas, los grupos se reparten al empezar
        const aviso = screen.getByText("La cantidad de grupos la eliges al comenzar el torneo.");
        // Va abajo, pegado a los botones: después de todo lo demás del paso
        expect(screen.getByRole("button", { name: "Más goles en grupos" }).compareDocumentPosition(aviso) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        await siguiente();
        expect(screen.queryByText("La cantidad de grupos la eliges al comenzar el torneo.")).not.toBeInTheDocument();
        await siguiente();
        expect(pasoActual()).toHaveTextContent("Cuadro");
        expect(screen.queryByRole("group", { name: "Partidos de grupo" })).not.toBeInTheDocument();
      });

      it("con las parejas sabidas, en ese paso se reparten además los grupos", async () => {
        await empezar();
        await clic("radio", /Sí, el número está cerrado/);
        await siguiente();
        await clic("radio", /Fase de grupos \+ Eliminatoria/);
        await siguiente();
        expect(pasoActual()).toHaveTextContent("Fase de grupos");
        expect(screen.getByRole("button", { name: "Más grupos" })).toBeInTheDocument();
      });
    });

    it("desde el primer paso se puede volver a elegir el tipo", async () => {
      await empezar();
      await clic("button", "Atrás");
      expect(screen.getByRole("radio", { name: /Torneo de bar/ })).toBeChecked();
    });
  });

  it("cada opción de partidos lleva tantas copas como partidos hay que ganar", async () => {
    await empezar();
    await hastaFormato();
    await clic("radio", /Fase de grupos \+ Eliminatoria/);
    const copas = (grupo: string, nombre: RegExp | string) =>
      within(screen.getByRole("group", { name: grupo })).getByRole("radio", { name: nombre }).closest("label")!.querySelectorAll("svg");
    for (const [paso, grupo] of [[aGrupos, "Partidos de grupo"], [aPartidos, "Partidos del cuadro"]] as const) {
      await paso();
      expect(copas(grupo, "Partido único")).toHaveLength(1);
      expect(copas(grupo, /Al mejor de 3/)).toHaveLength(2);
      expect(copas(grupo, /Al mejor de 5/)).toHaveLength(3);
    }
  });

  it("los partidos se explican con lo que hay que ganar, y los goles para ganar van después", async () => {
    await empezar();
    await hastaFormato();
    await clic("radio", /Fase de grupos \+ Eliminatoria/);
    await aGrupos();
    // En grupos nadie "pasa" por ganar un partido: se gana
    expect(within(screen.getByRole("group", { name: "Partidos de grupo" })).getByRole("radio", { name: /Al mejor de 3.*Gana el que gane 2 partidos/ })).toBeInTheDocument();
    await aPartidos();
    const cuadro = within(screen.getByRole("group", { name: "Partidos del cuadro" }));
    expect(cuadro.getByRole("radio", { name: "Partido único" })).toBeChecked();
    expect(cuadro.getByRole("radio", { name: /Al mejor de 3.*Pasa el que gane 2 partidos/ })).toBeInTheDocument();
    expect(cuadro.getByRole("radio", { name: /Al mejor de 5.*Pasa el que gane 3 partidos/ })).toBeInTheDocument();

    // Se lee como una frase, con el número en medio: "Gana el que llegue a 7 goles"
    const goles = screen.getByText("Gana el que llegue a");
    expect(goles.parentElement).toHaveTextContent("Gana el que llegue a7goles");
    expect(screen.queryByText("Goles para ganar")).not.toBeInTheDocument();
    expect(screen.queryByText("Goles por juego")).not.toBeInTheDocument();
    // Después de los partidos del cuadro en la página
    expect(screen.getByRole("group", { name: "Partidos del cuadro" }).compareDocumentPosition(goles) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  describe("KO directo o doble KO", () => {
    const enFormato = async () => {
      await empezar();
      await aEliminacion();
    };
    const crear = async () => {
      await aInscripcion();
      await aResumen();
      await clic("button", "Crear torneo");
    };

    it("cada forma de eliminar lleva su dibujo: un cuadro, o dos que acaban en la misma final", async () => {
      await enFormato();
      const dibujo = (nombre: RegExp) => screen.getByRole("radio", { name: nombre }).closest("label")!.querySelectorAll("svg");
      expect(dibujo(/KO directo/)).toHaveLength(1);
      expect(dibujo(/Doble KO/)).toHaveLength(1);
      expect(dibujo(/Doble KO/)[0].innerHTML).not.toBe(dibujo(/KO directo/)[0].innerHTML);
    });

    it("de entrada es KO directo", async () => {
      await enFormato();
      expect(within(screen.getByRole("group", { name: "¿Cómo se elimina?" })).getByRole("radio", { name: /KO directo/ })).toBeChecked();
    });

    it("con doble KO desaparece el partido por el tercer puesto y se crea así", async () => {
      await enFormato();
      await clic("radio", /Doble KO/);
      await aPartidos();
      expect(screen.queryByRole("checkbox", { name: "Partido por el tercer puesto" })).not.toBeInTheDocument();
      await crear();
      expect(cuerpoEnviado().categoria).toMatchObject({ eliminacion: "doble", tercerPuesto: false });
    });

    it("solo con grupos y doble KO se pregunta qué pasa con las que no se clasifican", async () => {
      await enFormato();
      const pregunta = () => screen.queryByRole("group", { name: "¿Y las parejas que no pasan de grupos?" });
      await clic("radio", /Doble KO/);
      expect(pregunta()).not.toBeInTheDocument();
      await clic("button", "Atrás");
      await clic("radio", /Fase de grupos \+ Eliminatoria/);
      await aEliminacion();
      expect(within(pregunta()!).getByRole("radio", { name: /Quedan fuera/ })).toBeChecked();
      await userEvent.click(within(pregunta()!).getByRole("radio", { name: /Bajan al cuadro de perdedores/ }));
      await crear();
      expect(cuerpoEnviado().categoria).toMatchObject({ eliminacion: "doble", repesca: true });
    });

    it("con las parejas sabidas, cada opción dice cuántos partidos salen", async () => {
      await empezar();
      await clic("radio", /Sí, el número está cerrado/);
      await aEliminacion();
      const grupo = within(screen.getByRole("group", { name: "¿Cómo se elimina?" }));
      expect(grupo.getByRole("radio", { name: /KO directo.*15 partidos/ })).toBeInTheDocument();
      expect(grupo.getByRole("radio", { name: /Doble KO.*30 partidos/ })).toBeInTheDocument();
    });
  });

  describe("semifinales y final distintas", () => {
    const enFormato = async () => {
      await empezar();
      await aPartidos();
    };
    const semis = () => screen.getByRole("checkbox", { name: "Semifinales distintas" });
    const final = () => screen.getByRole("checkbox", { name: "Final distinta" });
    /** Las dos casillas a la vez */
    const activar = async () => {
      await userEvent.click(semis());
      await userEvent.click(final());
    };

    it("de entrada no se ve nada de rondas: todo el cuadro va igual", async () => {
      await enFormato();
      expect(semis()).not.toBeChecked();
      expect(final()).not.toBeChecked();
      expect(screen.queryByRole("group", { name: "Semifinales" })).not.toBeInTheDocument();
      expect(screen.queryByRole("group", { name: "Final" })).not.toBeInTheDocument();
    });

    it("cada ronda tiene su casilla: se puede cambiar solo la final", async () => {
      await enFormato();
      await userEvent.click(final());
      expect(screen.queryByRole("group", { name: "Semifinales" })).not.toBeInTheDocument();
      await userEvent.click(within(screen.getByRole("group", { name: "Final" })).getByRole("radio", { name: "Al mejor de 3" }));
      await aInscripcion();
      await clic("switch", /Con QR/);
      await aResumen();
      const resumen = within(screen.getByRole("region", { name: "Así queda tu torneo" }));
      expect(resumen.getByText("Final al mejor de 3, a 7 goles")).toBeInTheDocument();
      expect(resumen.queryByText(/^Semifinales/)).not.toBeInTheDocument();
      await clic("button", "Crear torneo");
      expect(cuerpoEnviado().categoria).toMatchObject({ formatoFinal: { golesPorJuego: 7, mejorDe: 3 } });
      expect(cuerpoEnviado().categoria).not.toHaveProperty("formatoSemifinal");
    });

    it("o solo las semifinales, y entonces avisa de cómo se juega el tercer puesto", async () => {
      await enFormato();
      await userEvent.click(semis());
      expect(screen.getByRole("group", { name: "Semifinales" })).toBeInTheDocument();
      expect(screen.queryByRole("group", { name: "Final" })).not.toBeInTheDocument();
      expect(screen.getByText("El partido por el tercer puesto se juega como las semifinales.")).toBeInTheDocument();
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
      const enFinal = within(screen.getByRole("group", { name: "Final" }));
      await userEvent.click(enFinal.getByRole("radio", { name: "Al mejor de 5" }));
      await userEvent.click(enFinal.getByRole("button", { name: "Más goles en la final" }));
      await aInscripcion();
      await clic("switch", /Con QR/);
      await aResumen();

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
      await aInscripcion();
      await clic("switch", /Con QR/);
      await aResumen();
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
    // Es el primer paso
    const hastaParejas = empezar;
    const sabidas = () => clic("radio", /Sí, el número está cerrado/);
    const hastaResumen = async () => {
      await aInscripcion();
      await clic("switch", /Con QR/);
      await aResumen();
    };

    it("cada respuesta lleva su dibujo", async () => {
      await hastaParejas();
      for (const nombre of [/No lo sé todavía/, /Sí, el número está cerrado/]) {
        expect(screen.getByRole("radio", { name: nombre }).closest("label")!.querySelectorAll("svg")).toHaveLength(1);
      }
    });

    it("pregunta si se sabe cuántas parejas habrá; de entrada, que no", async () => {
      await hastaParejas();
      expect(screen.getByRole("radio", { name: /No lo sé todavía/ })).toBeChecked();
      expect(screen.queryByRole("button", { name: "Más parejas" })).not.toBeInTheDocument();
    });

    it("sabiéndolo se dice cuántas son, y en formato se deciden ya grupos y cuántas pasan", async () => {
      await hastaParejas();
      await sabidas();
      await clic("button", "Menos parejas");
      await hastaFormato();
      await clic("radio", /Fase de grupos \+ Eliminatoria/);
      await aGrupos();
      expect(screen.queryByText("La cantidad de grupos la eliges al comenzar el torneo.")).not.toBeInTheDocument();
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
      await hastaFormato();
      await clic("radio", /Fase de grupos \+ Eliminatoria/);
      await aGrupos();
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
      await hastaFormato();
      await clic("radio", /Fase de grupos \+ Eliminatoria/);
      await aGrupos();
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
        await hastaFormato();
        await clic("radio", /Fase de grupos \+ Eliminatoria/);
      await aGrupos();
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
      await hastaFormato();
      await clic("radio", /Fase de grupos \+ Eliminatoria/);
      await aGrupos();
      // 5 parejas: como mucho 2 grupos (de 2 y 3)
      expect(within(screen.getByRole("region", { name: "Con 5 parejas" })).getByText("2 grupos de 2 o 3, todas contra todas")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Más grupos" })).toBeDisabled();
    });

    it("en eliminatoria con las parejas sabidas dice de cuántas es el cuadro y manda las plazas", async () => {
      await hastaParejas();
      await sabidas();
      await hastaFormato();
      expect(within(screen.getByRole("region", { name: "Con 16 parejas" })).getByText("15 partidos")).toBeInTheDocument();
      await hastaResumen();
      await clic("button", "Crear torneo");
      expect(cuerpoEnviado().categoria).toMatchObject({ formato: "eliminatoria", plazas: 16 });
    });
  });

  it("los goles para ganar se eligen aparte en grupos y en el cuadro", async () => {
    await empezar();
    await hastaFormato();
    await clic("radio", /Fase de grupos \+ Eliminatoria/);
    await aGrupos();
    // El de grupos va con los partidos de grupo, en su propio paso; el del cuadro, en el suyo
    const enGrupos = screen.getByRole("button", { name: "Menos goles en grupos" });
    expect(screen.queryByRole("group", { name: "Partidos del cuadro" })).not.toBeInTheDocument();
    await userEvent.click(enGrupos);
    await userEvent.click(enGrupos);
    await aPartidos();
    expect(screen.queryByRole("button", { name: "Menos goles en grupos" })).not.toBeInTheDocument();
    await clic("button", "Más goles");
    await aInscripcion();
    await clic("switch", /Con QR/);
    await aResumen();

    const resumen = within(screen.getByRole("region", { name: "Así queda tu torneo" }));
    expect(resumen.getByText("Partidos de grupo a un partido, a 3 goles")).toBeInTheDocument();
    expect(resumen.getByText("Partidos del cuadro a un partido, a 8 goles")).toBeInTheDocument();
    await clic("button", "Crear torneo");
    expect(cuerpoEnviado().categoria).toMatchObject({
      formatoGrupos: { golesPorJuego: 3, mejorDe: 1 },
      formatoCuadro: { golesPorJuego: 8, mejorDe: 1 },
    });
  });

  it("lo oculto a la vista queda anclado a su tarjeta, no a la página", async () => {
    // Un elemento sr-only sin ancestro posicionado se ancla al <body>: no se mueve con el
    // contenido, alarga la página y al bajar se desplaza todo, menú lateral incluido
    const { container } = await empezar();
    await hastaFormato();
    await clic("radio", /Fase de grupos \+ Eliminatoria/);
    await aPartidos();
    await userEvent.click(screen.getByRole("checkbox", { name: "Semifinales distintas" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Final distinta" }));
    const ocultos = [...container.querySelectorAll(".sr-only")];
    expect(ocultos.length).toBeGreaterThan(15);
    for (const el of ocultos) expect(el.parentElement!.closest(".relative")).not.toBeNull();
  });

  it("cada formato lleva su dibujo: solo cuadro, o grupos y cuadro", async () => {
    await empezar();
    await hastaFormato();
    const tarjeta = (nombre: RegExp) => screen.getByRole("radio", { name: nombre }).closest("label")!;
    expect(tarjeta(/^Eliminatoria/).querySelectorAll("svg")).toHaveLength(1);
    expect(tarjeta(/Fase de grupos \+ Eliminatoria/).querySelectorAll("svg")).toHaveLength(2);
  });

  it("con grupos no pregunta cuántos: avisa de que se deciden al empezar", async () => {
    await empezar();
    await hastaFormato();
    await clic("radio", /Fase de grupos \+ Eliminatoria/);
    await aGrupos();
    expect(screen.queryByRole("button", { name: "Más grupos" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Más parejas" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Que pasen más" })).not.toBeInTheDocument();
    expect(screen.getByText("La cantidad de grupos la eliges al comenzar el torneo.")).toBeInTheDocument();
  });

  it("el resumen repasa lo elegido antes de crear", async () => {
    await empezar();
    await siguiente();
    await clic("radio", /Fase de grupos \+ Eliminatoria/);
    await aInscripcion();
    await clic("switch", /Con QR/);
    await siguiente();
    await rellenarDatos();
    await siguiente();
    const resumen = within(screen.getByRole("region", { name: "Así queda tu torneo" }));
    expect(resumen.getByText("Torneo del Bar Pepe")).toBeInTheDocument();
    expect(resumen.getByText("Bar Pepe · Lugo")).toBeInTheDocument();
    expect(resumen.getByText("Fase de grupos + Eliminatoria")).toBeInTheDocument();
    expect(resumen.getByText("Las que se apunten")).toBeInTheDocument();
    expect(resumen.getByText("Grupos y cuántas pasan se deciden al empezar.")).toBeInTheDocument();
    expect(resumen.getByText("Partidos de grupo a un partido, a 5 goles")).toBeInTheDocument();
    expect(resumen.getByText("Partidos del cuadro a un partido, a 7 goles")).toBeInTheDocument();
    expect(resumen.getByText("1 futbolín")).toBeInTheDocument();
    expect(resumen.getByText("Solo tú apuntas a las parejas.")).toBeInTheDocument();
  });

  it("si la API lo rechaza, enseña su motivo y deja reintentar", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "Ese bar ya tiene un torneo ese día" }), { status: 403 }));
    await empezar();
    await hastaInscripcion();
    await clic("switch", /Con QR/);
    await aResumen();
    await clic("button", "Crear torneo");
    expect(await screen.findByRole("alert")).toHaveTextContent("Ese bar ya tiene un torneo ese día");
    expect(screen.getByRole("button", { name: "Crear torneo" })).toBeEnabled();
  });
});
