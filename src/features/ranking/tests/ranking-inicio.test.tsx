import { RankingResumen } from "@/src/features/ranking/components/RankingInicio";
import { render, screen } from "@testing-library/react";
import { UsuarioEnRanking } from "futbol-in-core/types";

const usuarios = ["ana", "luis", "marta", "pepe", "sara", "juan", "eva", "raul", "ines", "paco", "lola", "yo"].map(
  (usuario, posicion) => ({ id: usuario, usuario, posicion, puntuacion: 120 - posicion * 10, imagen: "" }) as unknown as UsuarioEnRanking
);

describe("RankingResumen", () => {
  it("enseña los diez primeros y lleva al ranking completo", () => {
    render(<RankingResumen usuarios={usuarios} miId="nadie" />);
    const filas = screen.getAllByRole("listitem");
    expect(filas).toHaveLength(10);
    expect(filas[0]).toHaveTextContent(/1.*ana.*120/);
    expect(filas[9]).toHaveTextContent(/10.*paco.*30/);
    expect(screen.getByRole("link", { name: "Ver ranking completo" })).toHaveAttribute("href", "/app/ranking");
  });

  it("si no estoy entre los diez primeros, añade mi puesto", () => {
    render(<RankingResumen usuarios={usuarios} miId="yo" />);
    expect(screen.getAllByRole("listitem")[10]).toHaveTextContent(/12.*yo.*10/);
  });

  it("si estoy entre los diez primeros no me repite", () => {
    render(<RankingResumen usuarios={usuarios} miId="luis" />);
    expect(screen.getAllByRole("listitem")).toHaveLength(10);
  });
});
