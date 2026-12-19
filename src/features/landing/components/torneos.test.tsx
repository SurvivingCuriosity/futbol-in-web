import { render, screen } from "@testing-library/react";
import { TorneosSeccion } from "./torneos";

describe("Torneos en la portada", () => {
  it("la sección lleva a la página de torneos con un solo enlace", () => {
    render(<TorneosSeccion />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(/torneos de futbolín/);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Saber más" })).toHaveAttribute("href", "/torneos/organizar");
  });

});
