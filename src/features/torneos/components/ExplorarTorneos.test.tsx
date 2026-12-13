import { render, screen } from "@testing-library/react";
import { ExplorarTorneos } from "./ExplorarTorneos";

describe("ExplorarTorneos", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ data: [] }))));
  });
  afterEach(() => vi.unstubAllGlobals());

  it("abre con un titular y dos caminos: ver los abiertos o entender cómo funcionan", () => {
    render(<ExplorarTorneos />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Torneos de futbolín/);
    expect(screen.getByRole("link", { name: "Ver torneos abiertos" })).toHaveAttribute("href", "#abiertos");
    expect(screen.getByRole("link", { name: "Cómo funcionan" })).toHaveAttribute("href", "#como-funcionan");
  });

  it("cierra invitando a organizar un torneo por Instagram", () => {
    render(<ExplorarTorneos />);
    expect(screen.getByRole("heading", { name: /organizar un torneo/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Escríbenos por Instagram/ })).toHaveAttribute(
      "href",
      "https://www.instagram.com/futbolinapp/"
    );
  });
});
