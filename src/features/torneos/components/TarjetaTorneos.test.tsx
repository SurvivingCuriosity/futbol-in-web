import { render, screen } from "@testing-library/react";
import { TorneoResumen } from "../types";
import { InvitaTorneos, TarjetaTorneos } from "./TarjetaTorneos";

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

  it("si ya le han eliminado, la tarjeta lo dice; si sigue en pie, no", () => {
    const { rerender } = render(<TarjetaTorneos torneos={[{ ...torneo("t2", "Torneo del Bar Pepe", "en_curso"), eliminado: true }]} />);
    expect(screen.getByText("Estás eliminado")).toBeInTheDocument();
    rerender(<TarjetaTorneos torneos={[torneo("t2", "Torneo del Bar Pepe", "en_curso")]} />);
    expect(screen.queryByText("Estás eliminado")).not.toBeInTheDocument();
  });

  it("si el torneo tiene cartel, la tarjeta lo enseña en vez del trofeo", () => {
    const { container } = render(<TarjetaTorneos torneos={[{ ...torneo("t2", "Con cartel", "en_curso"), cartelUrl: "https://fotos/cartel.jpg" }, torneo("t3", "Sin cartel", "en_curso")]} />);
    expect(container.querySelectorAll("img")).toHaveLength(2);
    expect(screen.getByRole("link", { name: /Sin cartel/ }).querySelector("img")).toBeNull();
    expect(screen.getByRole("link", { name: /Con cartel/ }).querySelector("img")).toHaveAttribute("src", "https://fotos/cartel.jpg");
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

describe("InvitaTorneos", () => {
  it("a quien no está apuntado a ninguno le ofrece buscar en su zona o crear uno", () => {
    render(<InvitaTorneos torneos={[{ ...torneo("t1", "El que organizo", "en_curso"), apuntado: false }, torneo("t2", "Viejo", "finalizado")]} />);
    expect(screen.getByRole("link", { name: "Buscar torneos en tu zona" })).toHaveAttribute("href", "/app/torneos");
    expect(screen.getByRole("link", { name: "Crear torneo" })).toHaveAttribute("href", "/app/torneos/crear");
  });

  it("apuntado a uno abierto, no aparece", () => {
    const { container } = render(<InvitaTorneos torneos={[torneo("t3", "Mañana", "inscripcion")]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
