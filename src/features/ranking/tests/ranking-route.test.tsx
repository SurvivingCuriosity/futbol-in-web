import { render, screen } from "@testing-library/react";
import RankingRoute from "@/src/app/[locale]/(app)/app/(tabs)/ranking/page";
import { Mock, vi } from "vitest";
import { useGetRanking } from "../hooks/useRanking";

// Las medallas usan react-query y no son lo que se prueba aquí.
vi.mock("@/src/features/user/detalle/components/MedallasUsuario", () => ({
  MedallasUsuario: () => null,
}));


// mock del hook real
vi.mock("@/src/features/ranking/hooks/useRanking", () => ({
  useGetRanking: vi.fn(),
}));

describe("RankingRoute", () => {
  it("muestra el estado de carga", () => {
    const textoCargando = /cargando ranking/i;
    (useGetRanking as Mock).mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
    });

    render(<RankingRoute />);

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("muestra el estado de error", () => {
    const textoError = /algo ha ido mal/i;
    (useGetRanking as Mock).mockReturnValue({
      data: null,
      isLoading: false,
      error: "Error",
    });

    render(<RankingRoute />);

    expect(screen.getByText(textoError)).toBeInTheDocument();
  });

  it("renderiza correctamente RankingPage con datos", () => {
    const tituloPagina = /ranking/i;
    const nombreUsuario = "Juan";

    const fakeRanking = [
      {
        id: 1,
        usuario: nombreUsuario,
        puntuacion: 50,
        posicion: 0,
        imagen: "",
      },
      { id: 2, usuario: "Otro", puntuacion: 50, posicion: 1, imagen: "" },
    ];

    (useGetRanking as Mock).mockReturnValue({
      data: fakeRanking,
      isLoading: false,
      error: null,
    });

    render(<RankingRoute />);

    expect(screen.getByText(tituloPagina)).toBeInTheDocument();
    expect(screen.getByText(nombreUsuario)).toBeInTheDocument();
  });
});
