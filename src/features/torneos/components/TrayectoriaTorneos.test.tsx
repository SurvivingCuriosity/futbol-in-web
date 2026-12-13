import { createQueryWrapper } from "@/src/tests/utils/wrappers";
import { render, screen, within } from "@testing-library/react";
import { TrayectoriaTorneos } from "./TrayectoriaTorneos";

const entrada = (extra: Record<string, unknown> = {}) => ({
  torneoId: "t1", torneo: "Torneo del Bar Pepe", fecha: "2027-01-10T12:00:00.000Z", cartelUrl: null,
  equipoId: "e1", pareja: "Los Zurdos", companero: "pablo", puestoFinal: 1, parejas: 12, jugados: 4, ganados: 4, ...extra,
});

const fetchMock = vi.fn();
const pintar = (datos: unknown[], props: { equipoId?: string } = {}) => {
  fetchMock.mockImplementation(async () => new Response(JSON.stringify({ data: datos })));
  return render(<TrayectoriaTorneos {...props} />, { wrapper: createQueryWrapper() });
};

describe("TrayectoriaTorneos (historial en el perfil)", () => {
  beforeEach(() => vi.stubGlobal("fetch", fetchMock.mockReset()));
  afterEach(() => vi.unstubAllGlobals());

  it("lista los torneos jugados con el equipo, el compañero, el puesto y los partidos", async () => {
    pintar([entrada(), entrada({ torneoId: "t2", torneo: "Torneo de Reyes", puestoFinal: null, jugados: 2, ganados: 1 })]);
    const [primero, segundo] = await screen.findAllByRole("listitem");
    expect(within(primero).getByRole("link", { name: /Torneo del Bar Pepe/ })).toHaveAttribute("href", expect.stringMatching(/\/app\/torneos\/t1$/));
    expect(primero).toHaveTextContent("Los Zurdos · con pablo");
    expect(primero).toHaveTextContent("1.º de 12");
    expect(primero).toHaveTextContent("4 partidos, 4 ganados");
    expect(segundo).toHaveTextContent("2 partidos, 1 ganado");
    expect(segundo).not.toHaveTextContent(/\.º de/);
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/torneos\/trayectoria$/);
  });

  it("para un equipo pide solo sus torneos y no repite su nombre", async () => {
    pintar([entrada()], { equipoId: "e1" });
    const fila = await screen.findByRole("listitem");
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/torneos\/trayectoria\?equipoId=e1$/);
    expect(fila).not.toHaveTextContent("Los Zurdos");
  });

  it("sin torneos jugados no ocupa sitio", async () => {
    const { container } = pintar([]);
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 50));
    expect(container).toBeEmptyDOMElement();
  });
});
