import { render, screen } from "@testing-library/react";
import { OrganizarTorneos } from "./OrganizarTorneos";

describe("OrganizarTorneos", () => {
  it("repite la promesa de la portada y lleva a crear, a los abiertos o a Instagram", () => {
    render(<OrganizarTorneos />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Organiza GRATIS torneos de futbolín");
    expect(screen.getByRole("heading", { name: /organizar un torneo/ })).toBeInTheDocument();
    for (const a of screen.getAllByRole("link", { name: "Crear torneo" })) expect(a).toHaveAttribute("href", "/app/torneos/crear");
    expect(screen.getAllByRole("listitem").slice(0, 3).map((li) => li.querySelector("h3")?.textContent)).toEqual([
      "Crea tu cuenta",
      "Personaliza tu torneo",
      "Listo",
    ]);
    expect(screen.getByRole("link", { name: "Regístrate en Futbolin.app" })).toHaveAttribute("href", "/app/register");
    expect(screen.getByRole("link", { name: "Ver torneos abiertos" })).toHaveAttribute("href", "/torneos");
    expect(screen.getByRole("link", { name: /Escríbenos por Instagram/ })).toHaveAttribute(
      "href",
      "https://www.instagram.com/futbolinapp/"
    );
  });
});
