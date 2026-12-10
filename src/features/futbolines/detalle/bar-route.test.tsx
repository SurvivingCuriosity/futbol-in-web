import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "f1" }),
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/app/bar/f1",
}));
vi.mock("@/src/shared/hooks/useGetAllFutbolines", () => ({
  useAllFutbolines: () => ({ data: undefined, isLoading: true, error: null, refetch: vi.fn() }),
}));
vi.mock("@/src/features/futbolines/detalle/hooks/useGetBarInfo", () => ({
  useGetBarInfo: () => ({ data: undefined, isLoading: false, error: null }),
}));
vi.mock("@/src/features/user/detalle/hooks/useGetFullUser", () => ({
  useGetFullUser: () => ({ data: undefined, isLoading: false, error: null }),
}));
vi.mock("@/src/features/futbolines/detalle/components/DetalleFutbolinScreen", () => ({ default: () => null }));

import Page from "@/src/app/[locale]/(app)/app/(tabs)/(screens)/bar/[id]/page";

describe("ficha de bar", () => {
  it("mientras carga la lista muestra el skeleton y no 'ya no existe'", () => {
    render(<Page />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByText(/ya no existe/i)).not.toBeInTheDocument();
  });
});
