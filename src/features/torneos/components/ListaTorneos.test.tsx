import { render, screen } from "@testing-library/react";
import { TorneoResumen } from "../types";
import { ListaTorneos } from "./ListaTorneos";

const torneo = (id: string, nombre: string, extra: Partial<TorneoResumen> = {}): TorneoResumen => ({
  id, nombre, tipo: "bar", fecha: "2027-01-10T17:00:00.000Z", estado: "inscripcion",
  visibilidad: "publico", spot: null, ...extra,
});

describe("ListaTorneos", () => {
  it("enlaza cada torneo abierto con su página pública", () => {
    render(<ListaTorneos torneos={[torneo("t1", "Torneo del Bar Pepe", { spot: { id: "s", nombre: "Bar Pepe", ciudad: "Lugo" } })]} />);
    const enlace = screen.getByRole("link", { name: /Torneo del Bar Pepe/ });
    expect(enlace).toHaveAttribute("href", "/torneo/t1");
    expect(enlace).toHaveTextContent("Bar Pepe · Lugo");
    expect(enlace).toHaveTextContent("Inscripción abierta");
  });

  it("enseña el cartel del torneo que lo tiene", () => {
    const { container } = render(<ListaTorneos torneos={[torneo("t1", "Con cartel", { cartelUrl: "https://cdn.test/c.png" }), torneo("t2", "Sin cartel")]} />);
    const imagenes = container.querySelectorAll("img");
    expect(imagenes).toHaveLength(1);
    expect(imagenes[0]).toHaveAttribute("src", "https://cdn.test/c.png");
    expect(screen.getByRole("link", { name: /Con cartel/ })).toContainElement(imagenes[0] as HTMLElement);
  });

  it("no enseña los torneos ya terminados", () => {
    render(<ListaTorneos torneos={[torneo("t1", "Abierto"), torneo("t2", "Viejo", { estado: "finalizado" })]} />);
    expect(screen.getByText("Abierto")).toBeInTheDocument();
    expect(screen.queryByText("Viejo")).not.toBeInTheDocument();
  });

  it("pone primero los que se están jugando", () => {
    render(<ListaTorneos torneos={[torneo("t1", "Mañana"), torneo("t2", "Ahora", { estado: "en_curso" })]} />);
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/torneo/t2", "/torneo/t1"]);
  });

  it("sin torneos abiertos invita a organizar uno por Instagram", () => {
    render(<ListaTorneos torneos={[]} />);
    expect(screen.getByText(/no hay torneos abiertos/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Instagram/ })).toHaveAttribute("href", "https://www.instagram.com/futbolinapp/");
  });
});
