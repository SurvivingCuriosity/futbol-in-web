import { createQueryWrapper } from "@/src/tests/utils/wrappers";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AvisoInvitaciones } from "./InvitacionesEquipo";

const jugador = (nombre: string) => ({ userId: nombre, nombre, imagen: null });
const INVITACION = {
  id: "e9", nombre: "Doble Pared", color: "#3E63DD", fotoUrl: null, estado: "pendiente",
  jugadores: [jugador("marta"), jugador("ana")], soyCreador: false, pendienteDeMi: true,
};
const MIO = { ...INVITACION, id: "e1", nombre: "Los Zurdos", estado: "activo", soyCreador: true, pendienteDeMi: false };

const fetchMock = vi.fn();
const pintar = (equipos: unknown[]) => {
  fetchMock.mockImplementation(async () => new Response(JSON.stringify({ data: equipos })));
  return render(<AvisoInvitaciones />, { wrapper: createQueryWrapper() });
};

describe("AvisoInvitaciones (alerta en inicio)", () => {
  beforeEach(() => vi.stubGlobal("fetch", fetchMock.mockReset()));
  afterEach(() => vi.unstubAllGlobals());

  it("avisa de quién me invita y a qué equipo, y deja aceptar ahí mismo", async () => {
    pintar([MIO, INVITACION]);
    expect(await screen.findByText("marta te invita a su equipo")).toBeInTheDocument();
    expect(screen.getByText("Doble Pared")).toBeInTheDocument();
    expect(screen.queryByText("Los Zurdos")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Aceptar" }));
    const [url, opciones] = fetchMock.mock.calls.find(([, o]) => o?.method === "POST")!;
    expect(String(url)).toMatch(/\/equipos\/e9\/aceptar$/);
    expect(opciones.method).toBe("POST");
  });

  it("también deja rechazar", async () => {
    pintar([INVITACION]);
    await userEvent.click(await screen.findByRole("button", { name: "Rechazar" }));
    expect(String(fetchMock.mock.calls.find(([, o]) => o?.method === "POST")![0])).toMatch(/\/equipos\/e9\/rechazar$/);
  });

  it("sin invitaciones no ocupa sitio", async () => {
    const { container } = pintar([MIO]);
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 50));
    expect(container).toBeEmptyDOMElement();
  });
});
