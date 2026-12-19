import { render, screen, within } from "@testing-library/react";
import { BottomNav } from "./BottomNav";

describe("BottomNav", () => {
  it("torneos ocupa en el móvil el sitio de ranking, que sigue en pantallas anchas", () => {
    render(<BottomNav />);
    const nombres = screen.getAllByRole("link").map((a) => a.getAttribute("aria-label")).filter(Boolean);
    expect(nombres).toEqual(["Inicio", "Mapa", "Agregar", "Torneos", "Ranking", "Perfil"]);
    expect(screen.getByRole("link", { name: "Torneos" })).toHaveAttribute("href", "/app/torneos");
    expect(screen.getByRole("link", { name: "Ranking" })).toHaveClass("hidden", "md:flex");
  });

  it("en pantallas anchas torneos lleva la marca de novedad", () => {
    render(<BottomNav />);
    expect(within(screen.getByRole("link", { name: "Torneos" })).getByText("Nuevo")).toHaveClass("hidden", "md:block");
  });
});
