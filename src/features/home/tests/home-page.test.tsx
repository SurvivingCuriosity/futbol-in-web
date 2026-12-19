import { HomePage } from "@/src/features/home/components/HomePage";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createSpotDTO } from "@/src/tests/factories/spotDTOFactory";
import { pushMock } from "@/src/tests/mocks/router.mock";
import { SpotDTO } from "futbol-in-core/types";
import { mockHooks } from "./mocks/mockHooks";

vi.mock("@/src/features/home/hooks/useLatestFutbolines", () => ({
  useGetUltimosFutbolines: vi.fn(),
}));

vi.mock("@/src/features/home/hooks/useNearestFutbolines", () => ({
  useGetNearestFutbolines: vi.fn(),
}));

// La entrada a torneos pide sus datos por su cuenta; aquí se prueba el resto de inicio
vi.mock("@/src/features/torneos/components/TarjetaTorneos", () => ({ EntradaTorneos: () => null }));

// Las invitaciones a equipos tienen sus propias pruebas
vi.mock("@/src/features/equipos/InvitacionesEquipo", () => ({ AvisoInvitaciones: () => null }));
vi.mock("@/src/features/torneos/partido/AvisosTorneo", () => ({ AvisosTorneo: () => null }));
vi.mock("@/src/features/ranking/components/RankingInicio", () => ({ RankingInicio: () => null }));

describe("HomePage (usuario logeado)", () => {
  beforeEach(() => {
    pushMock.mockClear();
  });

  it("renderiza los títulos de las secciones", () => {
    mockHooks();
    render(<HomePage />);

    expect(screen.getByText(/últimos futbolines/i)).toBeInTheDocument();
    expect(screen.getByText(/futbolines cercanos/i)).toBeInTheDocument();
  });

  it("saluda por el nombre y ofrece ir al mapa o añadir un futbolín", () => {
    mockHooks();
    render(<HomePage />);

    expect(screen.getByRole("heading", { level: 1, name: "Hola, Johny Doe" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Abrir el mapa" })).toHaveAttribute("href", "/app/mapa");
    expect(screen.getByRole("link", { name: "Añadir futbolín" })).toHaveAttribute("href", "/app/agregar");
  });

  it("sin futbolines recientes lo dice en vez de dejar un hueco", () => {
    mockHooks();
    render(<HomePage />);

    expect(screen.getByText("Todavía no hay futbolines. Añade el primero.")).toBeInTheDocument();
  });

  it("muestra loading en últimos futbolines", () => {
    mockHooks({ loadingUltimos: true });
    render(<HomePage />);

    expect(screen.getAllByRole("status").length).toBeGreaterThan(0);
  });

  it("muestra loading en futbolines cercanos", () => {
    mockHooks({ loadingCercanos: true });
    render(<HomePage />);

    expect(screen.getAllByRole("status").length).toBeGreaterThan(0);
  });

  it("renderiza la lista de últimos futbolines", () => {
    const mockData: SpotDTO[] = [createSpotDTO()];

    mockHooks({ ultimos: mockData });

    render(<HomePage />);

    expect(screen.getByText(/agregado hace/i)).toBeInTheDocument();
  });

  it("renderiza la lista de futbolines cercanos", () => {
    const mockData = [createSpotDTO()];
    const FAKE_DISTANCIA = 120;

    mockHooks({
      cercanos: mockData,
      distances: [FAKE_DISTANCIA],
    });

    render(<HomePage />);

    expect(
      screen.getByText(new RegExp(`está a ${FAKE_DISTANCIA} m`, "i"))
    ).toBeInTheDocument();
  });

  it("navega al detalle del futbolín al hacer click", () => {
    const id = "1";
    const mockData = [createSpotDTO({ id })];

    mockHooks({ ultimos: mockData });

    render(<HomePage />);

    fireEvent.click(screen.getByText(/agregado hace/i));

    expect(pushMock).toHaveBeenCalledWith(`/app/bar/${id}`);
  });
});
