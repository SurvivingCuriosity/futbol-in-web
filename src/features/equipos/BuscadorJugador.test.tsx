import { createQueryWrapper } from "@/src/tests/utils/wrappers";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { BuscadorJugador, Jugador } from "./BuscadorJugador";

const fetchMock = vi.fn();
const responder = (jugadores: Jugador[]) => fetchMock.mockImplementation(async () => new Response(JSON.stringify({ data: jugadores })));
const PABLO = { id: "u2", nombre: "pablo", imagen: null };

function Prueba({ onElegir }: { onElegir?: (j: Jugador | null) => void }) {
  const [elegido, setElegido] = useState<Jugador | null>(null);
  return <BuscadorJugador etiqueta="Tu compañero" elegido={elegido} onElegir={(j) => { setElegido(j); onElegir?.(j); }} />;
}
const pintar = (onElegir?: (j: Jugador | null) => void) => render(<Prueba onElegir={onElegir} />, { wrapper: createQueryWrapper() });
const campo = () => screen.getByLabelText("Tu compañero");

describe("BuscadorJugador", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    responder([PABLO, { id: "u3", nombre: "paula", imagen: null }]);
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("busca al escribir y enseña los jugadores que coinciden", async () => {
    pintar();
    await userEvent.type(campo(), "pa");
    expect(await screen.findByRole("option", { name: "pablo" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "paula" })).toBeInTheDocument();
    expect(String(fetchMock.mock.calls.at(-1)![0])).toMatch(/\/equipos\/jugadores\?q=pa$/);
  });

  it("no pregunta a la API con menos de 2 letras, ni una vez por tecla", async () => {
    pintar();
    await userEvent.type(campo(), "p");
    await new Promise((r) => setTimeout(r, 400));
    expect(fetchMock).not.toHaveBeenCalled();
    await userEvent.type(campo(), "ablo");
    await screen.findByRole("option", { name: "pablo" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("al elegir a alguien lo deja a la vista y permite cambiarlo", async () => {
    const onElegir = vi.fn();
    pintar(onElegir);
    await userEvent.type(campo(), "pa");
    await userEvent.click(await screen.findByRole("option", { name: "pablo" }));
    expect(onElegir).toHaveBeenLastCalledWith(PABLO);
    expect(screen.getByText("pablo")).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "paula" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Cambiar" }));
    expect(onElegir).toHaveBeenLastCalledWith(null);
    expect(campo()).toHaveValue("");
  });

  it("es un desplegable bajo el campo: se abre al buscar y dice cuál está señalada", async () => {
    pintar();
    expect(campo()).toHaveAttribute("role", "combobox");
    expect(campo()).toHaveAttribute("aria-expanded", "false");
    await userEvent.type(campo(), "pa");
    // Se abre nada más buscar (con "Buscando…") y se llena al llegar las coincidencias
    const primera = await screen.findByRole("option", { name: "pablo" });
    const lista = screen.getByRole("listbox");
    expect(lista).toContainElement(primera);
    expect(campo()).toHaveAttribute("aria-expanded", "true");
    expect(campo()).toHaveAttribute("aria-controls", lista.id);
    // La primera viene señalada: Enter la elige sin tocar el ratón
    expect(screen.getByRole("option", { name: "pablo" })).toHaveAttribute("aria-selected", "true");
  });

  it("se elige con el teclado: flechas para moverse y Enter para elegir", async () => {
    const onElegir = vi.fn();
    pintar(onElegir);
    await userEvent.type(campo(), "pa");
    await screen.findByRole("option", { name: "pablo" });
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("option", { name: "paula" })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Enter}");
    expect(onElegir).toHaveBeenLastCalledWith({ id: "u3", nombre: "paula", imagen: null });
  });

  it("al salir del campo el desplegable se cierra", async () => {
    pintar();
    await userEvent.type(campo(), "pa");
    await screen.findByRole("listbox");
    await userEvent.tab();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("no es un campo de búsqueda nativo: el navegador no le pone su aspa azul de borrar", () => {
    pintar();
    expect(campo()).toHaveAttribute("type", "text");
  });

  it("si nadie coincide, lo dice", async () => {
    responder([]);
    pintar();
    await userEvent.type(campo(), "zz");
    expect(await screen.findByText("No hay ningún jugador con ese nombre.")).toBeInTheDocument();
  });
});
