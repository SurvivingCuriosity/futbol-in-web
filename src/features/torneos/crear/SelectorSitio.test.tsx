import { createSpotDTO } from "@/src/tests/factories/spotDTOFactory";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Sitio } from "./formulario";
import { SelectorSitio } from "./SelectorSitio";

vi.mock("@/src/shared/hooks/useGetAllFutbolines", () => ({
  useAllFutbolines: () => ({
    data: [
      createSpotDTO({ id: "s1", nombre: "Bar Pepe", ciudad: "Lugo" }),
      createSpotDTO({ id: "s2", nombre: "Café Peñón", ciudad: "Vigo" }),
      createSpotDTO({ id: "s3", nombre: "La Esquina", ciudad: "Lugo" }),
    ],
  }),
}));
// El buscador de direcciones real habla con Google; aquí basta con que devuelva una
vi.mock("@/src/shared/components/SelectorDireccion/SelectorDireccion", () => ({
  default: ({ onSelect }: { onSelect: (v: object) => void }) => (
    <button type="button" onClick={() => onSelect({ nombre: "Rúa 1, Lugo", direccion: "Rúa 1, Lugo", lat: 43, lng: -7.5, googlePlaceId: "abc" })}>
      elegir dirección
    </button>
  ),
}));

const ultimo = vi.fn();
function Montaje({ inicial = null }: { inicial?: Sitio }) {
  const [sitio, setSitio] = useState<Sitio>(inicial);
  return <SelectorSitio sitio={sitio} onChange={(s) => { ultimo(s); setSitio(s); }} />;
}

describe("SelectorSitio", () => {
  beforeEach(() => ultimo.mockClear());

  it("busca entre los bares de la app sin importar tildes ni mayúsculas, y elige uno", async () => {
    render(<Montaje />);
    await userEvent.type(screen.getByLabelText("Busca el bar"), "penon");
    expect(screen.queryByRole("button", { name: /Bar Pepe/ })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Café Peñón/ }));

    expect(ultimo).toHaveBeenLastCalledWith({ tipo: "bar", id: "s2", nombre: "Café Peñón", ciudad: "Vigo" });
    expect(screen.getByText("Café Peñón · Vigo")).toBeInTheDocument();
  });

  it("deja cambiar el bar elegido", async () => {
    render(<Montaje inicial={{ tipo: "bar", id: "s1", nombre: "Bar Pepe", ciudad: "Lugo" }} />);
    await userEvent.click(screen.getByRole("button", { name: "Cambiar" }));
    expect(ultimo).toHaveBeenLastCalledWith(null);
    expect(screen.getByLabelText("Busca el bar")).toBeInTheDocument();
  });

  it("si el bar no está en la app lo dice y señala la otra opción", async () => {
    render(<Montaje />);
    await userEvent.type(screen.getByLabelText("Busca el bar"), "zzz");
    expect(screen.getByText(/No encontramos ningún bar con ese nombre/)).toBeInTheDocument();
  });

  it("en otro sitio se escribe el nombre y se puede añadir la dirección", async () => {
    render(<Montaje />);
    await userEvent.click(screen.getByRole("radio", { name: /En otro sitio/ }));
    await userEvent.type(screen.getByLabelText("Nombre del sitio"), "Pabellón");
    expect(ultimo).toHaveBeenLastCalledWith({ tipo: "otro", nombre: "Pabellón" });

    await userEvent.click(screen.getByRole("button", { name: "elegir dirección" }));

    expect(ultimo).toHaveBeenLastCalledWith({ tipo: "otro", nombre: "Pabellón", direccion: "Rúa 1, Lugo", lat: 43, lng: -7.5, googlePlaceId: "abc" });
    expect(screen.getByText("Rúa 1, Lugo")).toBeInTheDocument();
  });

  it("si solo se elige la dirección, hace de nombre", async () => {
    render(<Montaje />);
    await userEvent.click(screen.getByRole("radio", { name: /En otro sitio/ }));
    await userEvent.click(screen.getByRole("button", { name: "elegir dirección" }));
    expect(ultimo).toHaveBeenLastCalledWith(expect.objectContaining({ tipo: "otro", nombre: "Rúa 1, Lugo" }));
  });
});
