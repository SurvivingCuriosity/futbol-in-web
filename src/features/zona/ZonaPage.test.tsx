import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Me } from "./hooks";
import { centroInicial, FormularioZona } from "./ZonaPage";

const guardar = vi.hoisted(() => ({ mutate: vi.fn(), reset: vi.fn(), isPending: false, isSuccess: false, error: null, variables: undefined }));
const vista = vi.hoisted(() => ({ pedida: vi.fn() }));
vi.mock("./hooks", async (original) => ({
  ...(await original<typeof import("./hooks")>()),
  useGuardarZona: () => guardar,
  useVistaPreviaZona: (zona: unknown) => {
    vista.pedida(zona);
    return { data: zona ? { centro: { lat: 40.97, lng: -5.66 }, label: "Salamanca, Salamanca", radioKm: 15, numFutbolines: 12 } : undefined, error: null };
  },
}));
vi.mock("./MapaZona", () => ({ MapaZona: ({ titulo }: { titulo: string }) => <div role="img" aria-label={titulo} /> }));
vi.mock("@/src/shared/components/SelectorMunicipio/SelectorMunicipio", () => ({
  SelectorMunicipio: ({ value, onSelect }: { value?: { value: string }; onSelect: (o: { label: string; value: string }) => void }) => (
    <button type="button" onClick={() => onSelect({ label: "Lugo", value: "Lugo, Lugo" })}>
      municipio: {value?.value || "ninguno"}
    </button>
  ),
}));

const ZONA = { centro: { lat: 40.97, lng: -5.66 }, radioKm: 30, label: "Salamanca, Salamanca", origen: "municipio" as const };
const yo = (extra: Partial<Me> & { ciudad?: string } = {}) =>
  ({ zona: null, imagen: null, ...extra, user: { ciudad: extra.ciudad ?? null } }) as unknown as Me;
const pintar = (me: Me) => render(<FormularioZona me={me} token="tok" />);

describe("zona de juego", () => {
  beforeEach(() => {
    guardar.mutate.mockClear();
    vista.pedida.mockClear();
  });

  it("parte de la zona guardada; si no hay, propone la ciudad del perfil", () => {
    expect(centroInicial(yo({ zona: ZONA }))).toEqual({ origen: "municipio", municipio: "Salamanca, Salamanca" });
    expect(centroInicial(yo({ zona: { ...ZONA, origen: "ubicacion", label: "Tu ubicación" } }))).toEqual({ origen: "ubicacion", lat: 40.97, lng: -5.66 });
    expect(centroInicial(yo({ ciudad: "Vigo, Pontevedra" }))).toEqual({ origen: "municipio", municipio: "Vigo, Pontevedra" });
    expect(centroInicial(yo())).toBeNull();
  });

  it("sin nada elegido no se puede guardar ni hay vista previa", () => {
    pintar(yo());
    expect(screen.getByRole("button", { name: "Guardar zona" })).toBeDisabled();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Quitar zona" })).not.toBeInTheDocument();
  });

  it("al elegir municipio y radio enseña el círculo y los futbolines, y guarda lo elegido", async () => {
    pintar(yo());
    await userEvent.click(screen.getByRole("button", { name: /municipio/ }));
    await userEvent.click(screen.getByRole("radio", { name: "30 km" }));

    expect(vista.pedida).toHaveBeenLastCalledWith({ origen: "municipio", municipio: "Lugo, Lugo", radioKm: 30 });
    expect(screen.getByRole("img", { name: "Mapa de tu zona: un círculo de 15 km" })).toBeInTheDocument();
    expect(screen.getByText("12 futbolines en esta zona.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Guardar zona" }));
    expect(guardar.mutate).toHaveBeenCalledWith({ origen: "municipio", municipio: "Lugo, Lugo", radioKm: 30 });
  });

  it("con mi ubicación guarda el punto, y si el navegador no la da lo explica", async () => {
    const getCurrentPosition = vi.fn((ok: PositionCallback) => ok({ coords: { latitude: 43.01, longitude: -7.55 } } as GeolocationPosition));
    vi.stubGlobal("navigator", { ...navigator, geolocation: { getCurrentPosition } });
    pintar(yo());

    await userEvent.click(screen.getByRole("button", { name: "Usar mi ubicación" }));
    await userEvent.click(screen.getByRole("button", { name: "Guardar zona" }));
    expect(guardar.mutate).toHaveBeenCalledWith({ origen: "ubicacion", lat: 43.01, lng: -7.55, radioKm: 15 });

    getCurrentPosition.mockImplementation((_ok: PositionCallback, mal?: PositionErrorCallback) => mal?.({} as GeolocationPositionError));
    await userEvent.click(screen.getByRole("button", { name: "Usar mi ubicación" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/No hemos podido saber dónde estás/);
    vi.unstubAllGlobals();
  });

  it("quien ya tiene zona la puede quitar", async () => {
    pintar(yo({ zona: ZONA }));
    expect(screen.getByRole("radio", { name: "30 km" })).toBeChecked();
    await userEvent.click(screen.getByRole("button", { name: "Quitar zona" }));
    expect(guardar.mutate).toHaveBeenCalledWith(null, expect.anything());
  });
});
