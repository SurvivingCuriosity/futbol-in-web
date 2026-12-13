import { render, screen, within } from "@testing-library/react";
import { BottomNav } from "./BottomNav";

const acceso = vi.hoisted(() => ({ ve: false }));
vi.mock("@/src/features/torneos/hooks/useTorneo", () => ({ useVeTorneos: () => acceso.ve }));

describe("BottomNav", () => {
  it("sin acceso a torneos la barra es la de siempre, con ranking", () => {
    acceso.ve = false;
    render(<BottomNav />);
    expect(screen.getByRole("link", { name: "Ranking" })).not.toHaveClass("hidden");
    expect(screen.queryByRole("link", { name: "Torneos" })).not.toBeInTheDocument();
  });

  it("con acceso, torneos ocupa en el móvil el sitio de ranking, que sigue en pantallas anchas", () => {
    acceso.ve = true;
    render(<BottomNav />);
    const nombres = screen.getAllByRole("link").map((a) => a.getAttribute("aria-label")).filter(Boolean);
    expect(nombres).toEqual(["Inicio", "Mapa", "Agregar", "Torneos", "Ranking", "Perfil"]);
    expect(screen.getByRole("link", { name: "Torneos" })).toHaveAttribute("href", "/app/torneos");
    expect(screen.getByRole("link", { name: "Ranking" })).toHaveClass("hidden", "md:flex");
  });

  it("en pantallas anchas torneos lleva la marca de novedad", () => {
    acceso.ve = true;
    render(<BottomNav />);
    expect(within(screen.getByRole("link", { name: "Torneos" })).getByText("Nuevo")).toHaveClass("hidden", "md:block");
  });
});
