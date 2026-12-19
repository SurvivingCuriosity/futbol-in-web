import { render, screen } from "@testing-library/react";
import { TorneoResumen } from "../types";
import { TarjetaTorneos } from "./TarjetaTorneos";

const torneo = (id: string, nombre: string, estado: TorneoResumen["estado"]): TorneoResumen => ({
  id, nombre, estado, tipo: "bar", fecha: "2027-01-10T17:00:00.000Z", visibilidad: "publico", spot: null, apuntado: true,
});

describe("TarjetaTorneos", () => {
  it("sin ningún torneo en juego no aparece: para lo demás está la pestaña", () => {
    const { container } = render(<TarjetaTorneos torneos={[torneo("t1", "Viejo", "finalizado"), torneo("t3", "Mañana", "inscripcion")]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("un torneo dejado a medias hace semanas no se anuncia como en juego", () => {
    const { container } = render(<TarjetaTorneos torneos={[{ ...torneo("t2", "Abandonado", "en_curso"), abandonado: true }]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("con un torneo en juego lleva directo a él", () => {
    render(<TarjetaTorneos torneos={[torneo("t1", "Viejo", "finalizado"), torneo("t2", "Torneo del Bar Pepe", "en_curso")]} />);
    const enlace = screen.getByRole("link", { name: /Torneo del Bar Pepe/ });
    expect(enlace).toHaveAttribute("href", "/app/torneos/t2");
    expect(screen.getByRole("heading", { name: "Torneos en curso" })).toBeInTheDocument();
    // El título va fuera: la tarjeta solo dice qué torneo es
    expect(enlace).not.toHaveTextContent(/en juego|en curso/i);
  });

  it("con varios en juego, una tarjeta por cada uno", () => {
    render(<TarjetaTorneos torneos={[torneo("t1", "Liguilla", "en_curso"), torneo("t2", "Abierto", "en_curso")]} />);
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/app/torneos/t1", "/app/torneos/t2"]);
  });

  it("solo anuncia los torneos en los que está apuntado, no los que organiza o arbitra", () => {
    const { container } = render(<TarjetaTorneos torneos={[{ ...torneo("t1", "El que organizo", "en_curso"), apuntado: false }]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
