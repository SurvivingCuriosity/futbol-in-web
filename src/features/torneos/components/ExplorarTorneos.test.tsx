import { render, screen } from "@testing-library/react";
import { ExplorarTorneos } from "./ExplorarTorneos";

describe("ExplorarTorneos", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ data: [] }))));
  });
  afterEach(() => vi.unstubAllGlobals());

  it("abre con un titular y dos caminos: ver los abiertos u organizar uno", () => {
    render(<ExplorarTorneos />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/torneos de futbolín en tu ciudad/);
    expect(screen.getByRole("link", { name: "Ver torneos abiertos" })).toHaveAttribute("href", "#abiertos");
    expect(screen.getByRole("link", { name: "Quiero organizar un torneo" })).toHaveAttribute("href", "/torneos/organizar");
  });
});
