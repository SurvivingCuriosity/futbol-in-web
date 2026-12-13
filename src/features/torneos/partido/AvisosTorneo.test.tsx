import { createQueryWrapper } from "@/src/tests/utils/wrappers";
import { render, screen } from "@testing-library/react";
import { AvisosTorneo } from "./AvisosTorneo";

const TE_TOCA = { tipo: "te_toca", torneoId: "t1", torneo: "Torneo del Bar Pepe", partidoId: "m1", rival: "Doble Pared", mesa: 2, formato: { golesPorJuego: 7, mejorDe: 1 } };

const fetchMock = vi.fn();
const pintar = (avisos: unknown[]) => {
  fetchMock.mockImplementation(async () => new Response(JSON.stringify({ data: avisos })));
  return render(<AvisosTorneo />, { wrapper: createQueryWrapper() });
};

// Lo que dice cada tarjeta se prueba en TarjetasPaso
describe("AvisosTorneo (alerta en inicio)", () => {
  beforeEach(() => vi.stubGlobal("fetch", fetchMock.mockReset()));
  afterEach(() => vi.unstubAllGlobals());

  it("pide mis avisos con mi sesión", async () => {
    pintar([]);
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, opciones] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/torneos\/avisos$/);
    expect(opciones.headers.Authorization).toBe("Bearer MOCK_TOKEN");
  });

  it("enseña lo que me toca, con el torneo y el camino directo a meter el resultado", async () => {
    pintar([TE_TOCA]);
    expect(await screen.findByText("Te toca jugar contra Doble Pared")).toBeInTheDocument();
    expect(screen.getByText("Torneo del Bar Pepe")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Meter resultado" })).toHaveAttribute("href", expect.stringMatching(/\/app\/torneos\/t1\?partido=m1$/));
  });

  it("sin avisos no ocupa sitio", async () => {
    const { container } = pintar([]);
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 50));
    expect(container).toBeEmptyDOMElement();
  });
});
