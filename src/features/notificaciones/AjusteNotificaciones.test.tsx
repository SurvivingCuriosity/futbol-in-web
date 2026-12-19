import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AjusteNotificaciones } from "./AjusteNotificaciones";
import { activarPush, desactivarPush, estadoPush } from "./push";

vi.mock("./push", () => ({ estadoPush: vi.fn(), activarPush: vi.fn(), desactivarPush: vi.fn() }));
vi.mock("@/src/features/auth/context/AuthContext", () => ({ useAuth: () => ({ token: "tok" }) }));

describe("AjusteNotificaciones", () => {
  it("apagadas: se activan con un botón y lo confirma", async () => {
    vi.mocked(estadoPush).mockResolvedValue("apagado");
    vi.mocked(activarPush).mockResolvedValue("activo");
    render(<AjusteNotificaciones />);
    await userEvent.click(await screen.findByRole("button", { name: "Activar notificaciones" }));
    expect(activarPush).toHaveBeenCalledWith("tok");
    expect(await screen.findByRole("button", { name: "Desactivar" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Activadas en este dispositivo.");
  });

  it("activadas: se pueden desactivar", async () => {
    vi.mocked(estadoPush).mockResolvedValue("activo");
    vi.mocked(desactivarPush).mockResolvedValue("apagado");
    render(<AjusteNotificaciones />);
    await userEvent.click(await screen.findByRole("button", { name: "Desactivar" }));
    expect(desactivarPush).toHaveBeenCalledWith("tok");
    expect(await screen.findByRole("button", { name: "Activar notificaciones" })).toBeInTheDocument();
  });

  it.each([
    ["bloqueado", /bloqueadas para esta web/],
    ["instalar", /Añadir a pantalla de inicio/],
    ["no-soportado", /no admite notificaciones/],
  ] as const)("%s: explica qué pasa y no ofrece un botón que no va a funcionar", async (estado, texto) => {
    vi.mocked(estadoPush).mockResolvedValue(estado);
    render(<AjusteNotificaciones />);
    expect(await screen.findByText(texto)).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("si activar falla lo dice y deja intentarlo otra vez", async () => {
    vi.mocked(estadoPush).mockResolvedValue("apagado");
    vi.mocked(activarPush).mockRejectedValue(new Error("sin-servicio"));
    render(<AjusteNotificaciones />);
    await userEvent.click(await screen.findByRole("button", { name: "Activar notificaciones" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No hemos podido cambiar las notificaciones");
    expect(screen.getByRole("button", { name: "Activar notificaciones" })).toBeEnabled();
  });
});
