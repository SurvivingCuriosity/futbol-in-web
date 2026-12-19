import { render, screen } from "@testing-library/react";
import Page from "./page";

// La sesión de verdad: el doble global de useAuth escondía que esta página no tenía AuthProvider
vi.unmock("@/src/features/auth/context/AuthContext");
vi.mock("next/navigation", () => ({ useParams: () => ({ id: "t1" }), useSearchParams: () => new URLSearchParams("t=abc") }));
vi.mock("@/src/features/torneos/components/TorneoRuta", async () => {
  const { useAuth } = await import("@/src/features/auth/context/AuthContext");
  return {
    // Como la vista real del torneo: pregunta por la sesión al pintarse
    TorneoRuta: ({ id, token, enlace }: { id: string; token?: string | null; enlace?: string }) => {
      useAuth();
      return <p>{`torneo ${id} · enlace ${enlace} · ${token ? `sesión ${token}` : "sin sesión"}`}</p>;
    },
  };
});

const sesion = (cuerpo: unknown) => vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(cuerpo))));

describe("página pública de un torneo", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("se abre sin cuenta: es a donde llevan el enlace y el QR", async () => {
    sesion({});
    render(<Page />);
    expect(await screen.findByText("torneo t1 · enlace abc · sin sesión")).toBeInTheDocument();
  });

  it("quien tiene sesión ve el torneo con su cuenta", async () => {
    sesion({ token: "tok", user: { id: "u1" } });
    render(<Page />);
    expect(await screen.findByText("torneo t1 · enlace abc · sesión tok")).toBeInTheDocument();
  });
});
