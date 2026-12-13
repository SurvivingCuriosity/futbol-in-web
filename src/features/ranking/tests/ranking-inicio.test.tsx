import { RankingResumen } from "@/src/features/ranking/components/RankingInicio";
import { render, screen } from "@testing-library/react";
import { UsuarioEnRanking } from "futbol-in-core/types";

const usuarios = ["ana", "luis", "marta", "pepe", "yo"].map(
  (usuario, posicion) => ({ id: usuario, usuario, posicion, puntuacion: 50 - posicion * 10, imagen: "" }) as unknown as UsuarioEnRanking
);

describe("RankingResumen", () => {
  it("enseña los tres primeros y lleva al ranking completo", () => {
    render(<RankingResumen usuarios={usuarios} miId="nadie" />);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      expect.stringContaining("ana"), expect.stringContaining("luis"), expect.stringContaining("marta"),
    ]);
    expect(screen.getByRole("link", { name: "Ver ranking completo" })).toHaveAttribute("href", "/app/ranking");
  });

  it("si no estoy entre los tres primeros, añade mi puesto", () => {
    render(<RankingResumen usuarios={usuarios} miId="yo" />);
    expect(screen.getAllByRole("listitem")[3]).toHaveTextContent(/#5.*yo.*10/);
  });

  it("si estoy entre los tres primeros no me repite", () => {
    render(<RankingResumen usuarios={usuarios} miId="luis" />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});
