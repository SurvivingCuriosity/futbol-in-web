import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TorneoResumen } from "../types";
import { MisTorneos } from "./MisTorneos";

const torneo = (id: string, nombre: string, estado: TorneoResumen["estado"] = "inscripcion"): TorneoResumen => ({
  id, nombre, estado, tipo: "bar", fecha: "2027-01-10T17:00:00.000Z", visibilidad: "publico", spot: null,
});
const seccion = (nombre: string) => within(screen.getByRole("tabpanel", { name: nombre }));
const pestana = (nombre: string) => screen.getByRole("tab", { name: nombre });
const ZONA = { centro: { lat: 40.97, lng: -5.66 }, radioKm: 15, label: "Salamanca, Salamanca", origen: "municipio" as const };

/** Lo que devuelve la API según el filtro pedido */
const api = vi.hoisted(() => ({ pedido: vi.fn(), cerca: [] as unknown[], todos: [] as unknown[] }));
vi.mock("../hooks/useTorneo", () => ({
  useTorneosPublicos: (filtro: { zona?: unknown; q?: string } = {}) => {
    api.pedido(filtro);
    return { data: filtro.zona ? api.cerca : api.todos, isLoading: false, error: null };
  },
}));

describe("MisTorneos", () => {
  beforeEach(() => {
    api.pedido.mockClear();
    api.cerca = [];
    api.todos = [];
    sessionStorage.clear();
  });

  it("tiene dos pestañas: primero «Torneos abiertos», que es la que se ve al entrar, y después «Mis torneos»", async () => {
    api.todos = [torneo("t3", "Otro")];
    render(<MisTorneos mios={[torneo("t1", "El mío")]} />);
    expect(screen.getAllByRole("tab").map((p) => p.textContent)).toEqual(["Torneos abiertos", "Mis torneos"]);
    expect(pestana("Torneos abiertos")).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("link", { name: /Otro/ })).toBeVisible();
    expect(screen.queryByRole("tabpanel", { name: "Mis torneos" })).not.toBeInTheDocument();
    await userEvent.click(pestana("Mis torneos"));
    expect(pestana("Mis torneos")).toHaveAttribute("aria-selected", "true");
    expect(seccion("Mis torneos").getByRole("link", { name: /El mío/ })).toBeInTheDocument();
    expect(screen.queryByRole("tabpanel", { name: "Torneos abiertos" })).not.toBeInTheDocument();
  });

  it("al volver de un torneo sigue en la pestaña desde la que se abrió", async () => {
    const { unmount } = render(<MisTorneos mios={[torneo("t1", "El mío")]} />);
    await userEvent.click(pestana("Mis torneos"));
    unmount();
    render(<MisTorneos mios={[torneo("t1", "El mío")]} />);
    expect(pestana("Mis torneos")).toHaveAttribute("aria-selected", "true");
  });

  it("lista los míos, también los terminados, y abre cada uno dentro de la app", async () => {
    render(<MisTorneos mios={[torneo("t1", "El mío"), torneo("t2", "El del año pasado", "finalizado")]} />);
    await userEvent.click(pestana("Mis torneos"));
    expect(seccion("Mis torneos").getByRole("link", { name: /El mío/ })).toHaveAttribute("href", "/app/torneos/t1");
    expect(seccion("Mis torneos").getByRole("link", { name: /El del año pasado/ })).toHaveAttribute("href", "/app/torneos/t2");
  });

  it("los abiertos son todos los abiertos: también salen los míos, que ya no comparten pantalla con ellos", () => {
    api.todos = [torneo("t1", "El mío"), torneo("t3", "Otro")];
    render(<MisTorneos mios={[torneo("t1", "El mío")]} />);
    expect(seccion("Torneos abiertos").getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/app/torneos/t1", "/app/torneos/t3"]);
  });

  it("sin torneos míos, «Mis torneos» lo dice con un texto discreto", async () => {
    render(<MisTorneos mios={[]} />);
    await userEvent.click(pestana("Mis torneos"));
    expect(seccion("Mis torneos").getByText("No estás inscrito en ningún torneo.")).toBeInTheDocument();
  });

  it("es una pestaña: no lleva flecha de volver", () => {
    render(<MisTorneos mios={[]} />);
    expect(screen.queryByRole("link", { name: "Volver a inicio" })).not.toBeInTheDocument();
  });

  it("tiene el botón de crear torneo", () => {
    render(<MisTorneos mios={[]} />);
    expect(screen.getByRole("link", { name: "Crear torneo" })).toHaveAttribute("href", "/app/torneos/crear");
  });

  describe("torneos abiertos según mi zona de juego", () => {
    it("sin zona enseña todos y no ofrece elegir entre cerca y toda España", () => {
      api.todos = [torneo("t1", "Charro"), torneo("t2", "Lucense")];
      render(<MisTorneos mios={[]} />);
      expect(seccion("Torneos abiertos").getAllByRole("link")).toHaveLength(2);
      expect(screen.queryByRole("button", { name: "Cerca de ti" })).not.toBeInTheDocument();
    });

    it("sin zona puesta lo dice y lleva a elegirla; con zona, no", () => {
      const { unmount } = render(<MisTorneos mios={[]} zona={null} />);
      expect(screen.getByText("No tienes configurada tu zona de juego")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Elegir zona de juego" })).toHaveAttribute("href", "/app/perfil/zona");
      unmount();

      render(<MisTorneos mios={[]} zona={ZONA} />);
      expect(screen.queryByText("No tienes configurada tu zona de juego")).not.toBeInTheDocument();
    });

    it("con zona enseña solo los de cerca, dice cuál es y deja cambiarla", () => {
      api.cerca = [torneo("t1", "Charro")];
      api.todos = [torneo("t1", "Charro"), torneo("t2", "Lucense")];
      render(<MisTorneos mios={[]} zona={ZONA} />);
      expect(api.pedido).toHaveBeenLastCalledWith({ zona: ZONA });
      expect(seccion("Torneos abiertos").queryByRole("link", { name: /Lucense/ })).not.toBeInTheDocument();
      expect(screen.getByText(/A menos de 15 km de Salamanca\./)).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Cambiar zona" })).toHaveAttribute("href", "/app/perfil/zona");
    });

    it("«Toda España» enseña también los de fuera de la zona", async () => {
      api.cerca = [torneo("t1", "Charro")];
      api.todos = [torneo("t1", "Charro"), torneo("t2", "Lucense")];
      render(<MisTorneos mios={[]} zona={ZONA} />);
      await userEvent.click(screen.getByRole("button", { name: "Toda España" }));
      expect(seccion("Torneos abiertos").getByRole("link", { name: /Lucense/ })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Toda España" })).toHaveAttribute("aria-pressed", "true");
    });

    it("si no hay ninguno cerca lo dice sin más botones; toda España sigue en el conmutador", async () => {
      api.todos = [torneo("t2", "Lucense")];
      render(<MisTorneos mios={[]} zona={ZONA} />);
      expect(screen.getByText("Ahora mismo no hay torneos abiertos en tu zona.")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Ver los de toda España" })).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: "Toda España" }));
      expect(seccion("Torneos abiertos").getByRole("link", { name: /Lucense/ })).toBeInTheDocument();
    });

    it("buscar es siempre en toda España, aunque tenga zona", async () => {
      render(<MisTorneos mios={[]} zona={ZONA} />);
      await userEvent.type(screen.getByRole("searchbox", { name: "Buscar torneos" }), "lugo");
      await vi.waitFor(() => expect(api.pedido).toHaveBeenLastCalledWith({ q: "lugo" }));
      expect(await screen.findByText("Ningún torneo abierto coincide con «lugo».")).toBeInTheDocument();
    });
  });
});
