import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AvisoDTO } from "../types";
import { TarjetasPaso } from "./TarjetasPaso";

const BASE = { torneoId: "t1", torneo: "Torneo del Bar Pepe" };
const PARTIDO = { ...BASE, partidoId: "m1", rival: "Doble Pared" };
const TE_TOCA: AvisoDTO = { tipo: "te_toca", ...PARTIDO, mesa: 2, formato: { golesPorJuego: 7, mejorDe: 3 } };
const CONFIRMAR: AvisoDTO = { tipo: "confirmar", ...PARTIDO, juegos: [{ a: 3, b: 7 }], confirmarAntesDe: "2027-01-10T12:05:00.000Z" };

const fetchMock = vi.fn();
const onResultado = vi.fn();
const pintar = (avisos: AvisoDTO[], props: Partial<React.ComponentProps<typeof TarjetasPaso>> = {}) => {
  render(<TarjetasPaso avisos={avisos} {...props} />);
  return within(screen.getByRole("listitem"));
};
const cambio = () => fetchMock.mock.calls.find(([, o]) => o?.method === "POST")!;

describe("TarjetasPaso: qué le toca hacer a quien juega", () => {
  beforeEach(() => {
    onResultado.mockReset();
    fetchMock.mockReset().mockImplementation(async () => new Response(JSON.stringify({ data: {} })));
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  describe("le toca jugar", () => {
    it("dice contra quién, en qué mesa y a cuánto se juega", () => {
      const tarjeta = pintar([TE_TOCA]);
      expect(tarjeta.getByText("Te toca jugar contra Doble Pared")).toBeInTheDocument();
      // La mesa va dentro de la misma línea, delante de a cuánto se juega
      expect(tarjeta.getByText("Mesa 2").parentElement).toHaveTextContent("Mesa 2 · Al mejor de 3 juegos, a 7 goles");
    });

    it("la final se anuncia como tal, con su rival y la mesa", () => {
      const tarjeta = pintar([{ ...TE_TOCA, final: true }]);
      expect(tarjeta.getByText("La final")).toBeInTheDocument();
      expect(tarjeta.getByText("Contra Doble Pared")).toBeInTheDocument();
      expect(tarjeta.getByText("Mesa 2")).toBeInTheDocument();
    });

    it("sin mesa asignada no inventa una", () => {
      expect(pintar([{ ...TE_TOCA, mesa: null }]).queryByText(/Mesa/)).not.toBeInTheDocument();
    });

    it("dentro del torneo, meter el resultado abre el partido ahí mismo", async () => {
      const tarjeta = pintar([TE_TOCA], { onResultado });
      await userEvent.click(tarjeta.getByRole("button", { name: "Meter resultado" }));
      expect(onResultado).toHaveBeenCalledWith("m1");
    });

    it("desde fuera, meter el resultado lleva al torneo con el partido abierto y dice de qué torneo es", () => {
      const tarjeta = pintar([TE_TOCA], { conTorneo: true });
      expect(tarjeta.getByRole("link", { name: "Meter resultado" })).toHaveAttribute("href", expect.stringMatching(/\/app\/torneos\/t1\?partido=m1$/));
      expect(tarjeta.getByText("Torneo del Bar Pepe")).toBeInTheDocument();
    });
  });

  describe("el rival ha enviado el resultado", () => {
    it("lo enseña con mis goles primero, con el plazo, y deja confirmarlo ahí mismo", async () => {
      const tarjeta = pintar([CONFIRMAR]);
      expect(tarjeta.getByText("Doble Pared dice que habéis quedado 3-7")).toBeInTheDocument();
      const hora = new Date(CONFIRMAR.confirmarAntesDe!).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
      expect(tarjeta.getByText(`Si no respondes antes de las ${hora}, se da por bueno.`)).toBeInTheDocument();
      await userEvent.click(tarjeta.getByRole("button", { name: "Confirmar" }));
      expect(String(cambio()[0])).toMatch(/\/torneos\/t1\/partidos\/m1\/confirmar$/);
    });

    it("a varios juegos enseña todos", () => {
      const tarjeta = pintar([{ ...CONFIRMAR, juegos: [{ a: 7, b: 3 }, { a: 2, b: 7 }, { a: 7, b: 6 }] }]);
      expect(tarjeta.getByText("Doble Pared dice que habéis quedado 7-3, 2-7, 7-6")).toBeInTheDocument();
    });

    it("si no es correcto, pregunta antes de rechazarlo", async () => {
      await userEvent.click(pintar([CONFIRMAR]).getByRole("button", { name: "No es correcto" }));
      expect(cambio()).toBeUndefined();
      await userEvent.click(within(screen.getByRole("dialog", { name: "¿El resultado no es correcto?" })).getByRole("button", { name: "Sí, no es correcto" }));
      expect(String(cambio()[0])).toMatch(/\/torneos\/t1\/partidos\/m1\/rechazar$/);
    });

    it("si la API rechaza la respuesta, enseña el motivo", async () => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "No hay ningún resultado pendiente de confirmar" }), { status: 409 }));
      await userEvent.click(pintar([CONFIRMAR]).getByRole("button", { name: "Confirmar" }));
      expect(await screen.findByRole("alert")).toHaveTextContent("No hay ningún resultado pendiente de confirmar");
    });
  });

  describe("le toca esperar", () => {
    it.each<[string, AvisoDTO, string, string]>([
      ["a que quede una mesa libre", { tipo: "espera", motivo: "mesa", ...PARTIDO }, "Tu próximo partido es contra Doble Pared", "Espera: empezará en cuanto quede una mesa libre. Te avisaremos aquí."],
      ["a un rival que sale de otro partido", { tipo: "espera", motivo: "rival", ...BASE, partidoId: "m3", entre: ["Tiki Taka", "Los Zurdos"] }, "Espera a tu rival", "Sale del partido entre Tiki Taka y Los Zurdos."],
      ["a un rival del que aún no se sabe nada", { tipo: "espera", motivo: "rival", ...BASE, partidoId: "m3", entre: [null, null] }, "Espera a tu rival", "Todavía no se sabe quién será: faltan partidos por jugar."],
      ["a que el rival confirme", { tipo: "espera", motivo: "confirmacion", ...PARTIDO }, "Resultado enviado", "Falta que Doble Pared lo confirme. No tienes que hacer nada."],
      ["a que se resuelva la disputa", { tipo: "espera", motivo: "disputa", ...PARTIDO }, "Resultado en disputa", "Doble Pared y vosotros no estáis de acuerdo. Lo resuelve quien organiza."],
      ["a que acaben los grupos", { tipo: "espera", motivo: "grupos", ...BASE }, "Has jugado todos tus partidos de grupo", "Espera a que terminen los demás para saber si pasas al cuadro."],
    ])("%s", (_, aviso, titulo, texto) => {
      const tarjeta = pintar([aviso]);
      expect(tarjeta.getByText(titulo)).toBeInTheDocument();
      expect(tarjeta.getByText(texto)).toBeInTheDocument();
      expect(tarjeta.queryByRole("button")).not.toBeInTheDocument();
    });
  });

  it("sin avisos no ocupa sitio", () => {
    const { container } = render(<TarjetasPaso avisos={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
