import { createQueryWrapper } from "@/src/tests/utils/wrappers";
import { render, screen } from "@testing-library/react";
import { ResumenEquipos } from "./ResumenEquipos";

const equipo = (id: string, pendienteDeMi = false) => ({
  id, nombre: `Equipo ${id}`, color: "#E5484D", fotoUrl: null, estado: pendienteDeMi ? "pendiente" : "activo",
  jugadores: [], soyCreador: !pendienteDeMi, pendienteDeMi,
});
const fetchMock = vi.fn();
const pintar = (equipos: unknown[]) => {
  fetchMock.mockImplementation(async () => new Response(JSON.stringify({ data: equipos })));
  render(<ResumenEquipos />, { wrapper: createQueryWrapper() });
};

describe("ResumenEquipos (entrada desde el perfil)", () => {
  beforeEach(() => vi.stubGlobal("fetch", fetchMock.mockReset()));
  afterEach(() => vi.unstubAllGlobals());

  it("lleva a mis equipos y dice cuántos tengo", async () => {
    pintar([equipo("1"), equipo("2")]);
    const enlace = await screen.findByRole("link", { name: /Mis equipos.*2 equipos/ });
    expect(enlace).toHaveAttribute("href", "/app/equipos");
  });

  it("sin equipos anima a crear el primero", async () => {
    pintar([]);
    expect(await screen.findByRole("link", { name: /Crea tu primer equipo/ })).toBeInTheDocument();
  });

  it("avisa de las invitaciones por responder, que no cuentan como equipos", async () => {
    pintar([equipo("1"), equipo("2", true)]);
    const enlace = await screen.findByRole("link", { name: /1 equipo(?!s).*1 invitación pendiente/ });
    expect(enlace).toBeInTheDocument();
  });
});
