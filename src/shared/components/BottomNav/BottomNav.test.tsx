import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { logoutMock } from "@/src/tests/mocks/authContext.mock";
import { BottomNav } from "./BottomNav";

describe("BottomNav", () => {
  it("torneos ocupa en el móvil el sitio de ranking, que sigue en pantallas anchas", () => {
    render(<BottomNav />);
    const nombres = within(screen.getByRole("list")).getAllByRole("link").map((a) => a.getAttribute("aria-label"));
    expect(nombres).toEqual(["Inicio", "Mapa", "Agregar", "Torneos", "Ranking", "Perfil"]);
    expect(screen.getByRole("link", { name: "Torneos" })).toHaveAttribute("href", "/app/torneos");
    expect(screen.getByRole("link", { name: "Ranking" }).closest("li")).toHaveClass("hidden", "md:block");
  });

  it("en pantallas anchas torneos lleva la marca de novedad", () => {
    render(<BottomNav />);
    expect(within(screen.getByRole("link", { name: "Torneos" })).getByText("Nuevo")).toHaveClass("hidden", "md:block");
  });

  it("el botón de plegar dice en qué estado está el menú y avisa al pulsarlo", async () => {
    const onPlegar = vi.fn();
    const { rerender } = render(<BottomNav onPlegar={onPlegar} />);
    const abierto = screen.getByRole("button", { name: "Plegar menú" });
    expect(abierto).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(abierto);
    expect(onPlegar).toHaveBeenCalledTimes(1);

    rerender(<BottomNav plegada onPlegar={onPlegar} />);
    expect(screen.getByRole("button", { name: "Abrir menú" })).toHaveAttribute("aria-expanded", "false");
    // Plegado, las secciones se siguen llamando igual para quien no las ve
    expect(screen.getByRole("link", { name: "Mapa" })).toBeInTheDocument();
  });

  it("cerrar sesión, abajo del todo, pregunta antes: cancelar no la cierra", async () => {
    render(<BottomNav />);
    await userEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
    const dialogo = within(screen.getByRole("dialog", { name: "¿Cerrar sesión?" }));
    await userEvent.click(dialogo.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(logoutMock).not.toHaveBeenCalled();
  });

  it("al confirmar sí la cierra", async () => {
    render(<BottomNav />);
    await userEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cerrar sesión" }));
    expect(logoutMock).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
