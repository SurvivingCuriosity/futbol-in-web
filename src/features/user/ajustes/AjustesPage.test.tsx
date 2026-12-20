import { render, screen } from "@testing-library/react";
import { AjustesPage } from "./AjustesPage";

// Las notificaciones y el idioma tienen sus propias pruebas
vi.mock("@/src/features/notificaciones/AjusteNotificaciones", () => ({ AjusteNotificaciones: () => <p>avisos</p> }));
vi.mock("@/src/shared/components/SelectorIdioma", () => ({ SelectorIdioma: () => <p>idioma</p> }));

describe("AjustesPage", () => {
  it("reúne las notificaciones, el idioma y eliminar la cuenta; el correo y la contraseña van en Editar perfil", () => {
    render(<AjustesPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Ajustes" })).toBeInTheDocument();
    expect(screen.getByText("avisos")).toBeInTheDocument();
    expect(screen.getByText("idioma")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Eliminar mi cuenta" })).toHaveAttribute("href", "/app/perfil/eliminar");
    expect(screen.queryByRole("link", { name: "Cambiar email" })).not.toBeInTheDocument();
  });
});
