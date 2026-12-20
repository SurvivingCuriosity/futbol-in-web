import { pushMock } from "@/src/tests/mocks/router.mock";
import { createQueryWrapper } from "@/src/tests/utils/wrappers";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UnirseEquipo } from "./UnirseEquipo";

const INVITACION = { nombre: "Los Zurdos", color: "#E5484D", fotoUrl: null, creador: { nombre: "ana", imagen: null }, plaza: null as string | null };
const fetchMock = vi.fn();
const responder = (cuerpo: unknown, status = 200) => new Response(JSON.stringify(cuerpo), { status });

describe("UnirseEquipo", () => {
  beforeEach(() => {
    pushMock.mockReset();
    fetchMock.mockReset().mockImplementation(async () => responder({ data: INVITACION }));
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());
  const pintar = (codigo = "codigo-de-union") => render(<UnirseEquipo codigo={codigo} />, { wrapper: createQueryWrapper() });

  it("dice quién invita y a qué equipo antes de aceptar nada", async () => {
    pintar();
    expect(await screen.findByRole("heading", { name: "ana te invita a Los Zurdos" })).toBeInTheDocument();
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/equipos\/invitacion\/codigo-de-union$/);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("si es la plaza de un compañero sin cuenta, dice de quién es y que sus torneos pasan a contar", async () => {
    fetchMock.mockImplementation(async () => responder({ data: { ...INVITACION, plaza: "Pablo el del bar" } }));
    pintar();
    expect(await screen.findByText(/Vas a ocupar la plaza de «Pablo el del bar»/)).toBeInTheDocument();
  });

  it("al unirse manda el código y lleva a mis equipos", async () => {
    pintar();
    await userEvent.click(await screen.findByRole("button", { name: "Unirme al equipo" }));
    const [url, opciones] = fetchMock.mock.calls[1];
    expect(String(url)).toMatch(/\/equipos\/unirse$/);
    expect(opciones.method).toBe("POST");
    expect(JSON.parse(opciones.body)).toEqual({ token: "codigo-de-union" });
    expect(pushMock).toHaveBeenCalledWith("/app/equipos");
  });

  it("si la API no deja unirse, enseña el motivo y no se va", async () => {
    pintar();
    const boton = await screen.findByRole("button", { name: "Unirme al equipo" });
    fetchMock.mockResolvedValue(responder({ message: "Ya tienes un equipo con este compañero" }, 409));
    await userEvent.click(boton);
    expect(await screen.findByRole("alert")).toHaveTextContent("Ya tienes un equipo con este compañero");
    expect(pushMock).not.toHaveBeenCalled();
  });

  it("una invitación usada o que no existe lo dice claro y ofrece volver a mis equipos", async () => {
    fetchMock.mockImplementation(async () => responder({ message: "Equipo no encontrado" }, 404));
    pintar();
    expect(await screen.findByRole("heading", { name: "Esta invitación ya no vale." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a mis equipos" })).toHaveAttribute("href", "/app/equipos");
    expect(screen.queryByRole("button", { name: "Unirme al equipo" })).not.toBeInTheDocument();
  });

  it("sin código en el enlace tampoco vale, y no pregunta a la API", async () => {
    pintar("");
    expect(await screen.findByRole("heading", { name: "Esta invitación ya no vale." })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
