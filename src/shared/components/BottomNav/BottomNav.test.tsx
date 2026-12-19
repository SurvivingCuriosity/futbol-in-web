import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { logoutMock } from "@/src/tests/mocks/authContext.mock";
import { BottomNav } from "./BottomNav";

describe("BottomNav", () => {
  it("enlaza las cinco secciones", () => {
    render(<BottomNav />);
    for (const nombre of ["Inicio", "Mapa", "Agregar", "Ranking", "Perfil"]) {
      expect(screen.getByRole("link", { name: nombre })).toBeInTheDocument();
    }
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
