import { resetAuthMock, setAuthMock, userMock } from "@/src/tests/mocks/authContext.mock";
import { UserStatus } from "futbol-in-core/enum";
import { pathnameMock, replaceMock } from "@/src/tests/mocks/router.mock";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Protected } from "./Protected";

const pinta = () => render(<Protected><p>contenido privado</p></Protected>);

describe("Protected", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pathnameMock.mockReturnValue("/app/perfil");
  });
  afterEach(() => {
    resetAuthMock();
    pathnameMock.mockReturnValue("/");
  });

  it("con sesión pinta la pantalla", () => {
    pinta();
    expect(screen.getByText("contenido privado")).toBeInTheDocument();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("mientras comprueba la sesión no pinta la pantalla", () => {
    setAuthMock({ loading: true, token: null, user: null });
    pinta();
    expect(screen.queryByText("contenido privado")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("sin sesión no pinta la pantalla y manda al login guardando el destino", () => {
    setAuthMock({ token: null, user: null });
    pinta();
    expect(screen.queryByText("contenido privado")).not.toBeInTheDocument();
    expect(replaceMock).toHaveBeenCalledWith("/app/login?next=%2Fapp%2Fperfil");
  });

  it("las rutas públicas se pintan sin sesión", () => {
    pathnameMock.mockReturnValue("/app/login");
    setAuthMock({ token: null, user: null });
    pinta();
    expect(screen.getByText("contenido privado")).toBeInTheDocument();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("con sesión, el login redirige dentro de la app", () => {
    pathnameMock.mockReturnValue("/app/login");
    setAuthMock({ user: { ...userMock!, status: UserStatus.DONE } });
    const cargar = vi.fn();
    vi.stubGlobal("location", { pathname: "/app/login", search: "", replace: cargar });
    pinta();
    expect(cargar).toHaveBeenCalledWith("/app/home");
    vi.unstubAllGlobals();
  });
});
