import "@/src/tests/mocks/authContext.mock";
import { pathnameMock } from "@/src/tests/mocks/router.mock";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AvisoPerfil } from "./AvisoPerfil";

const me = vi.hoisted(() => ({ data: {} as unknown }));
vi.mock("./hooks", () => ({ useMe: () => me }));

const ZONA = { centro: { lat: 40.97, lng: -5.66 }, radioKm: 15, label: "Salamanca, Salamanca", origen: "municipio" };
const yo = (zona = false) => ({ zona: zona ? ZONA : null, imagen: null, user: { posicion: null } });
const franja = () => screen.queryByRole("complementary", { name: "Completa tu perfil" });

describe("AvisoPerfil", () => {
  beforeEach(() => {
    localStorage.clear();
    me.data = yo();
    pathnameMock.mockReturnValue("/app/home");
  });

  it("la primera vez, en inicio, un diálogo enseña todo lo que falta, cada cosa con su enlace", async () => {
    render(<AvisoPerfil />);
    const dialogo = within(await screen.findByRole("dialog", { name: "¡Completa tu perfil!" }));
    expect(dialogo.getByText("Te faltan 3 cosas para sacarle todo el partido a Futbolin.app.")).toBeInTheDocument();
    expect(dialogo.getByRole("link", { name: /Zona de juego/ })).toHaveAttribute("href", "/app/perfil/zona");
    expect(dialogo.getByRole("link", { name: /Foto de perfil/ })).toHaveAttribute("href", "/app/perfil/editar");
    expect(dialogo.getByRole("link", { name: /Posición/ })).toHaveAttribute("href", "/app/perfil/editar");
    expect(dialogo.getByRole("link", { name: "Completar ahora" })).toHaveAttribute("href", "/app/perfil/zona");
  });

  it("solo enseña lo que falta", async () => {
    me.data = yo(true);
    render(<AvisoPerfil />);
    const dialogo = within(await screen.findByRole("dialog"));
    expect(dialogo.queryByRole("link", { name: /Zona de juego/ })).not.toBeInTheDocument();
    expect(dialogo.getByRole("link", { name: "Completar ahora" })).toHaveAttribute("href", "/app/perfil/editar");
  });

  it("al cerrarlo queda la franja de arriba, y el diálogo no vuelve a salir", async () => {
    const { unmount } = render(<AvisoPerfil />);
    await userEvent.click(await screen.findByRole("button", { name: "Ahora no" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(franja()).toHaveTextContent("Elige tu zona de juego para ver torneos cerca de tu zona.");

    unmount();
    render(<AvisoPerfil />);
    expect(await screen.findByRole("complementary")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("fuera de inicio no hay diálogo, solo la franja", async () => {
    pathnameMock.mockReturnValue("/app/torneos");
    render(<AvisoPerfil />);
    expect(await screen.findByRole("complementary")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("al cerrar un aviso de la franja sale el siguiente que falta", async () => {
    localStorage.setItem("dialogo-perfil-visto", "1");
    render(<AvisoPerfil />);
    await userEvent.click(await screen.findByRole("button", { name: "Cerrar aviso" }));
    expect(franja()).toHaveTextContent("Pon una foto para que te reconozcan en los torneos.");
  });

  it("con el perfil completo no sale nada", () => {
    me.data = { zona: ZONA, imagen: "https://foto", user: { posicion: "delantero" } };
    const { container } = render(<AvisoPerfil />);
    expect(container).toBeEmptyDOMElement();
  });
});
