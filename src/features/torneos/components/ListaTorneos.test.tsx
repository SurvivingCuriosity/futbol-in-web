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
    // Dos copias del mismo cartel: una tenue de fondo y otra pegada al borde; el torneo sin cartel no lleva ninguna
    expect(imagenes).toHaveLength(2);
    imagenes.forEach((i) => expect(i).toHaveAttribute("src", "https://cdn.test/c.png"));
    expect(screen.getByRole("link", { name: /Con cartel/ })).toContainElement(imagenes[0] as HTMLElement);
  });

  it("no enseña los torneos ya terminados", () => {
    render(<ListaTorneos torneos={[torneo("t1", "Abierto"), torneo("t2", "Viejo", { estado: "finalizado" })]} />);
    expect(screen.getByText("Abierto")).toBeInTheDocument();
    expect(screen.queryByText("Viejo")).not.toBeInTheDocument();
  });

  it("uno dejado a medias no se anuncia como en juego: sale como sin terminar, detrás de los vivos", () => {
    render(<ListaTorneos terminados torneos={[torneo("t1", "Abandonado", { estado: "en_curso", abandonado: true }), torneo("t2", "Abierto")]} />);
    const enlaces = screen.getAllByRole("link");
    expect(enlaces.map((e) => e.getAttribute("href"))).toEqual(["/torneo/t2", "/torneo/t1"]);
    expect(enlaces[1]).toHaveTextContent("Sin terminar");
    expect(enlaces[1]).not.toHaveTextContent("En juego");
  });

  it("pone primero los que se están jugando", () => {
    render(<ListaTorneos torneos={[torneo("t1", "Mañana"), torneo("t2", "Ahora", { estado: "en_curso" })]} />);
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/torneo/t2", "/torneo/t1"]);
  });

  it("sin torneos abiertos invita a crear uno", () => {
    render(<ListaTorneos torneos={[]} />);
    expect(screen.getByText(/no hay torneos abiertos/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Crea tu torneo" })).toHaveAttribute("href", "/app/torneos/crear");
  });
});
