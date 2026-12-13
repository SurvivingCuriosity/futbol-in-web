import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Stepper } from "./Stepper";

const pasos = ["Torneo", "Lugar", "Formato", "Resumen"];
const montar = (actual: number, alcanzado = actual, onIr = vi.fn()) => {
  render(<Stepper pasos={pasos} actual={actual} alcanzado={alcanzado} onIr={onIr} nombre="Pasos para crear" />);
  return onIr;
};

describe("Stepper", () => {
  it("enseña todos los pasos y marca en cuál se está", () => {
    montar(1);
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Lugar");
  });

  it("dice por dónde se va con palabras, para pantallas donde no caben los nombres", () => {
    montar(1);
    expect(screen.getByText("Paso 2 de 4")).toBeInTheDocument();
  });

  it("deja volver a un paso ya hecho", async () => {
    const onIr = montar(2);
    await userEvent.click(screen.getByRole("button", { name: /Torneo/ }));
    expect(onIr).toHaveBeenCalledWith(0);
  });

  it("deja saltar hacia delante solo hasta donde ya se había llegado", async () => {
    const onIr = montar(0, 2);
    await userEvent.click(screen.getByRole("button", { name: /Formato/ }));
    expect(onIr).toHaveBeenCalledWith(2);
    expect(screen.queryByRole("button", { name: /Resumen/ })).not.toBeInTheDocument();
  });

  it("el paso actual no es un botón", () => {
    montar(1);
    expect(screen.queryByRole("button", { name: /Lugar/ })).not.toBeInTheDocument();
  });
});
