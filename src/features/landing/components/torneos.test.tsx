import { render, screen } from "@testing-library/react";
import { TorneosSeccion } from "./torneos";

describe("Torneos en la portada", () => {
  it("la sección lleva a explorar torneos y a cómo funcionan", () => {
    render(<TorneosSeccion />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(/torneo de futbolín/);
    expect(screen.getByRole("link", { name: "Explorar torneos" })).toHaveAttribute("href", "/torneos");
    expect(screen.getByRole("link", { name: /Cómo funcionan/ })).toHaveAttribute("href", "/torneos#como-funcionan");
  });

});
