import "@/src/tests/mocks/ui.mock";

import { loginRequest } from "@/src/features/auth/api/loginRequest";
import {
  forgotPasswordRequest,
  resetPasswordRequest,
} from "@/src/features/auth/api/passwordResetRequest";
import { mapTokenToUser } from "@/src/features/auth/utils/mapTokenToUser";
import { loginMock } from "@/src/tests/mocks/authContext.mock";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAuthUser } from "../tests/utils/login";
import RecuperarPasswordPage from "./RecuperarPasswordPage";

vi.mock("@/src/features/auth/api/loginRequest");
vi.mock("@/src/features/auth/api/passwordResetRequest");
vi.mock("@/src/features/auth/utils/mapTokenToUser");
vi.mock("@/src/shared/auth/rutasPublicas", () => ({ entrarTrasLogin: vi.fn() }));

const OK = { success: true, message: "", data: null };
const escribir = (placeholder: RegExp, value: string) =>
  fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } });

describe("RecuperarPasswordPage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("pide el código, cambia la contraseña y deja la sesión iniciada", async () => {
    vi.mocked(forgotPasswordRequest).mockResolvedValueOnce(OK);
    vi.mocked(resetPasswordRequest).mockResolvedValueOnce(OK);
    vi.mocked(loginRequest).mockResolvedValueOnce({ ...OK, data: { token: "tok" } });
    vi.mocked(mapTokenToUser).mockReturnValue({ user: createAuthUser() } as never);
    render(<RecuperarPasswordPage />);

    escribir(/email/i, " fer@example.com ");
    fireEvent.click(screen.getByRole("button", { name: /enviar código/i }));
    await waitFor(() => expect(forgotPasswordRequest).toHaveBeenCalledWith("fer@example.com"));

    escribir(/123456/, "482913");
    escribir(/contraseña nueva/i, "nueva12345");
    fireEvent.click(screen.getByRole("button", { name: /cambiar contraseña/i }));

    const datos = { email: "fer@example.com", code: "482913", password: "nueva12345" };
    await waitFor(() => expect(resetPasswordRequest).toHaveBeenCalledWith(datos));
    await waitFor(() => expect(loginMock).toHaveBeenCalledWith("tok", createAuthUser()));
  });

  it("muestra el error de la API y no inicia sesión si el código es incorrecto", async () => {
    vi.mocked(forgotPasswordRequest).mockResolvedValueOnce(OK);
    vi.mocked(resetPasswordRequest).mockResolvedValueOnce({
      success: false,
      message: "El código no es válido o ha caducado",
      data: null,
    });
    render(<RecuperarPasswordPage />);

    escribir(/email/i, "fer@example.com");
    fireEvent.click(screen.getByRole("button", { name: /enviar código/i }));
    await screen.findByPlaceholderText(/123456/);
    escribir(/123456/, "000000");
    escribir(/contraseña nueva/i, "nueva12345");
    fireEvent.click(screen.getByRole("button", { name: /cambiar contraseña/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/no es válido/i);
    expect(loginRequest).not.toHaveBeenCalled();
  });
});
