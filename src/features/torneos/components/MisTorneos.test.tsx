import { render, screen, within } from "@testing-library/react";
import { TorneoResumen } from "../types";
import { MisTorneos } from "./MisTorneos";

const torneo = (id: string, nombre: string, estado: TorneoResumen["estado"] = "inscripcion"): TorneoResumen => ({
  id, nombre, estado, tipo: "bar", fecha: "2027-01-10T17:00:00.000Z", visibilidad: "publico", spot: null,
});
const seccion = (nombre: string) => within(screen.getByRole("region", { name: nombre }));

describe("MisTorneos", () => {
  it("lista los míos, también los terminados, y abre cada uno dentro de la app", () => {
    render(<MisTorneos mios={[torneo("t1", "El mío"), torneo("t2", "El del año pasado", "finalizado")]} publicos={[]} />);
    expect(seccion("Tus torneos").getByRole("link", { name: /El mío/ })).toHaveAttribute("href", "/app/torneos/t1");
    expect(seccion("Tus torneos").getByRole("link", { name: /El del año pasado/ })).toHaveAttribute("href", "/app/torneos/t2");
  });

  it("en los abiertos no repite los que ya son míos", () => {
    render(<MisTorneos mios={[torneo("t1", "El mío")]} publicos={[torneo("t1", "El mío"), torneo("t3", "Otro")]} />);
    expect(seccion("Torneos abiertos").getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/app/torneos/t3"]);
  });

  it("dice que aún no tengo ninguno", () => {
    render(<MisTorneos mios={[]} publicos={[]} />);
    expect(seccion("Tus torneos").getByText(/Todavía no estás en ninguno/)).toBeInTheDocument();
  });

  it("es una pestaña: no lleva flecha de volver", () => {
    render(<MisTorneos mios={[]} publicos={[]} />);
    expect(screen.queryByRole("link", { name: "Volver a inicio" })).not.toBeInTheDocument();
  });

  it("quien puede crear torneos tiene el botón; el resto no", () => {
    const { rerender } = render(<MisTorneos mios={[]} publicos={[]} puedeCrear />);
    expect(screen.getByRole("link", { name: "Crear torneo" })).toHaveAttribute("href", "/app/torneos/crear");

    rerender(<MisTorneos mios={[]} publicos={[]} />);
    expect(screen.queryByRole("link", { name: "Crear torneo" })).not.toBeInTheDocument();
  });
});
