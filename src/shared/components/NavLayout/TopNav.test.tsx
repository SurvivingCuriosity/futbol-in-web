import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TopNav } from "./TopNav";

const aviso = () => screen.queryByRole("region", { name: "Novedad" });

describe("TopNav", () => {
  beforeEach(() => sessionStorage.clear());

  it("lleva a la sección de torneos con la marca de novedad", () => {
    render(<TopNav />);
    const enlace = screen.getAllByRole("link", { name: /Torneos/ }).find((a) => a.getAttribute("href") === "/#torneos");
    expect(enlace).toHaveTextContent("Nuevo");
  });

  it("ya no enlaza al ranking", () => {
    render(<TopNav />);
    expect(screen.queryByRole("link", { name: "Ranking" })).not.toBeInTheDocument();
  });

  it("acceder es un icono que conserva su nombre", () => {
    render(<TopNav />);
    expect(screen.getAllByRole("link", { name: "Acceder" })[0]).toHaveAttribute("href", "/app/login");
  });

  it("anuncia los torneos con un aviso que lleva a su página", () => {
    render(<TopNav />);
    expect(within(aviso()!).getByRole("link")).toHaveAttribute("href", "/torneos");
  });

  it("al cerrar el aviso no vuelve a salir en esa sesión", async () => {
    const { unmount } = render(<TopNav />);
    await userEvent.click(screen.getByRole("button", { name: "Cerrar aviso" }));
    expect(aviso()).not.toBeInTheDocument();

    unmount();
    render(<TopNav />);
    expect(aviso()).not.toBeInTheDocument();
  });

  it("pasado un año el aviso deja de salir", () => {
    vi.useFakeTimers({ now: new Date("2027-12-13") });
    render(<TopNav />);
    expect(aviso()).not.toBeInTheDocument();
    vi.useRealTimers();
  });
});
