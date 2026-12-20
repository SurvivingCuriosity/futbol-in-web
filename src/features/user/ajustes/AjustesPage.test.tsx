import { resetAuthMock, setAuthMock, userMock } from "@/src/tests/mocks/authContext.mock";
import { render, screen } from "@testing-library/react";
import { AjustesPage } from "./AjustesPage";

// Las notificaciones y el idioma tienen sus propias pruebas
vi.mock("@/src/features/notificaciones/AjusteNotificaciones", () => ({ AjusteNotificaciones: () => <p>avisos</p> }));
vi.mock("@/src/shared/components/SelectorIdioma", () => ({ SelectorIdioma: () => <p>idioma</p> }));

describe("AjustesPage", () => {
  afterEach(() => resetAuthMock());

  it("reúne las notificaciones, el idioma y lo de la cuenta", () => {
    render(<AjustesPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Ajustes" })).toBeInTheDocument();
    expect(screen.getByText("avisos")).toBeInTheDocument();
    expect(screen.getByText("idioma")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cambiar email" })).toHaveAttribute("href", "/app/perfil/editar/email");
    expect(screen.getByRole("link", { name: "Cambiar contraseña" })).toHaveAttribute("href", "/app/perfil/editar/pass");
    expect(screen.getByRole("link", { name: "Eliminar mi cuenta" })).toHaveAttribute("href", "/app/perfil/eliminar");
  });

  it("con cuenta de Google no ofrece cambiar el correo ni la contraseña", () => {
    setAuthMock({ user: { ...userMock!, provider: "google" } });
    render(<AjustesPage />);
    expect(screen.queryByRole("link", { name: "Cambiar email" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Cambiar contraseña" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Eliminar mi cuenta" })).toBeInTheDocument();
  });
});
