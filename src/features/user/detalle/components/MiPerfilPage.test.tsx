import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createSpotDTO } from "@/src/tests/factories/spotDTOFactory";
import { logoutMock } from "@/src/tests/mocks/authContext.mock";
import { FullUser } from "../hooks/useGetFullUser";
import { MiPerfilPage } from "./MiPerfilPage";

// Las medallas piden sus datos por su cuenta; aquí no se prueban
vi.mock("./MedallasUsuario", () => ({ MedallasUsuario: () => null }));
// Lo de zona, equipos y torneos tiene sus propias pruebas
vi.mock("@/src/features/zona/ResumenZona", () => ({ ResumenZona: () => null }));
vi.mock("@/src/features/equipos/ResumenEquipos", () => ({ ResumenEquipos: () => null }));
vi.mock("@/src/features/torneos/components/TrayectoriaTorneos", () => ({ TrayectoriaTorneos: () => null }));

const perfil = (futbolines: FullUser["futbolines"] = []): FullUser => ({
  user: { id: "1", name: "pepe", nombre: "Pepe Pérez", email: "pepe@example.com", ciudad: "Salamanca, Salamanca", createdAt: new Date("2025-03-01") } as FullUser["user"],
  futbolines,
  imagen: null,
});

describe("MiPerfilPage", () => {
  it("enseña quién es y sus cifras: futbolines, ciudades distintas y desde cuándo", () => {
    render(<MiPerfilPage user={perfil([createSpotDTO({ id: "a", ciudad: "Vigo" }), createSpotDTO({ id: "b", ciudad: "Vigo" }), createSpotDTO({ id: "c", ciudad: "Lugo" })])} />);

    expect(screen.getByRole("heading", { level: 1, name: "pepe" })).toBeInTheDocument();
    expect(screen.getByText("Pepe Pérez")).toBeInTheDocument();
    const cifra = (etiqueta: string) => screen.getByText(etiqueta).parentElement!;
    expect(cifra("Futbolines")).toHaveTextContent("3");
    expect(cifra("Ciudades")).toHaveTextContent("2");
    expect(cifra("Desde")).toHaveTextContent("2025");
  });

  it("sin futbolines invita a añadir el primero", () => {
    render(<MiPerfilPage user={perfil()} />);
    expect(screen.getByText("Aún no has agregado ningún futbolín")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Añadir un futbolín" })).toHaveAttribute("href", "/app/agregar");
    expect(screen.getByText("Futbolines").parentElement).toHaveTextContent("0");
  });

  it("lleva a editar el perfil y cerrar sesión pregunta antes", async () => {
    render(<MiPerfilPage user={perfil()} />);
    expect(screen.getByRole("link", { name: "Editar perfil" })).toHaveAttribute("href", "/app/perfil/editar");

    await userEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
    expect(logoutMock).not.toHaveBeenCalled();
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cerrar sesión" }));
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });
});
