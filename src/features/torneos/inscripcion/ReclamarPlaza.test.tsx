import { resetAuthMock, setAuthMock } from "@/src/tests/mocks/authContext.mock";
import { pushMock } from "@/src/tests/mocks/router.mock";
import { createQueryWrapper } from "@/src/tests/utils/wrappers";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ParejaDTO, TorneoDTO } from "../types";
import { ReclamarPlaza } from "./ReclamarPlaza";

const pareja = (extra: Partial<ParejaDTO> = {}): ParejaDTO => ({
  id: "p1", nombre: "Los Zurdos", categoriaId: "cat", equipoId: null, color: null, fotoUrl: null,
  jugadores: [{ userId: null, nombre: "Juan" }, { userId: null, nombre: "Pablo" }],
  cabezaDeSerie: null, estado: "activa", puestoFinal: null, ...extra,
});
const torneo = (extra: Partial<TorneoDTO> = {}): TorneoDTO => ({
  id: "t1", tipo: "bar", nombre: "Torneo del Bar Pepe", fecha: "2027-01-10T12:00:00.000Z",
  estado: "en_curso", visibilidad: "publico", spot: null, inscripcionAbierta: false,
  modosInscripcion: ["manual"], pausado: false, version: 1, mesas: [{ numero: 1 }],
  categorias: [], parejas: [pareja()], partidos: [], miRol: null, miParejaId: null, ...extra,
});

const PLAZA = { parejaId: "p1", pareja: "Los Zurdos", jugador: "Juan", companero: "Pablo" };
const fetchMock = vi.fn();
const pintar = (t: TorneoDTO, codigoInicial?: string) =>
  render(<ReclamarPlaza torneo={t} codigoInicial={codigoInicial} />, { wrapper: createQueryWrapper() });
const dialogo = () => within(screen.getByRole("dialog", { name: "Vincular tu plaza" }));

describe("ReclamarPlaza", () => {
  beforeEach(() => {
    pushMock.mockClear();
    fetchMock.mockReset().mockImplementation(async () => new Response(JSON.stringify({ data: PLAZA })));
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    resetAuthMock();
  });

  it("con un código escrito a mano: enseña de quién es la plaza y, al confirmar, la vincula y entra al torneo", async () => {
    pintar(torneo());
    await userEvent.click(screen.getByRole("button", { name: "Tengo un código" }));
    await userEvent.type(dialogo().getByLabelText("Código de tu plaza"), "abcd-efgh");
    await userEvent.click(dialogo().getByRole("button", { name: "Continuar" }));

    expect(await dialogo().findByText(/Juan/)).toBeInTheDocument();
    expect(dialogo().getByText(/Los Zurdos/)).toBeInTheDocument();
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/torneos\/t1\/plazas\/ABCDEFGH$/);

    await userEvent.click(dialogo().getByRole("button", { name: "Sí, es mi plaza" }));
    const [url, o] = fetchMock.mock.calls[1];
    expect(String(url)).toMatch(/\/torneos\/t1\/plazas\/ABCDEFGH\/reclamar$/);
    expect(o.method).toBe("POST");
    expect(pushMock).toHaveBeenCalledWith("/app/torneos/t1");
  });

  it("al llegar con el código del QR, el diálogo se abre solo con la plaza ya a la vista", async () => {
    pintar(torneo(), "ABCDEFGH");
    expect(await dialogo().findByText(/Juan/)).toBeInTheDocument();
    expect(dialogo().getByRole("button", { name: "Sí, es mi plaza" })).toBeInTheDocument();
  });

  it("\"No soy yo\" cierra sin vincular nada", async () => {
    pintar(torneo(), "ABCDEFGH");
    await userEvent.click(await dialogo().findByRole("button", { name: "No soy yo" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([, o]) => o?.method === "POST")).toBe(false);
  });

  it("un código que no vale se dice, y deja escribir otro", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "Ese código no vale o ya se ha usado" }), { status: 404 }));
    pintar(torneo(), "ZZZZZZZZ");
    expect(await dialogo().findByRole("alert")).toHaveTextContent("Ese código no vale o ya se ha usado");
    expect(dialogo().getByLabelText("Código de tu plaza")).toBeInTheDocument();
  });

  it("si la plaza no se puede vincular, enseña el motivo y no sale del torneo", async () => {
    fetchMock.mockImplementation(async (_u: string, o?: RequestInit) =>
      o?.method === "POST"
        ? new Response(JSON.stringify({ message: "Uno de los dos ya está inscrito en este torneo" }), { status: 409 })
        : new Response(JSON.stringify({ data: PLAZA }))
    );
    pintar(torneo(), "ABCDEFGH");
    await userEvent.click(await dialogo().findByRole("button", { name: "Sí, es mi plaza" }));
    expect(await dialogo().findByRole("alert")).toHaveTextContent("ya está inscrito");
    expect(pushMock).not.toHaveBeenCalled();
  });

  it("sin sesión, el QR lleva a iniciar sesión y volver con el mismo código", () => {
    setAuthMock({ token: null, user: null });
    pintar(torneo(), "ABCDEFGH");
    expect(dialogo().getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute(
      "href",
      `/app/login?next=${encodeURIComponent("/app/torneos/t1?plaza=ABCDEFGH")}`
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("no se ofrece a quien ya juega, ni sin sesión, ni si no queda ninguna plaza sin cuenta", () => {
    const { unmount } = pintar(torneo({ miParejaId: "p1" }));
    expect(screen.queryByRole("button", { name: "Tengo un código" })).not.toBeInTheDocument();
    unmount();

    const llena = pintar(torneo({ parejas: [pareja({ jugadores: [{ userId: "a", nombre: "ana" }, { userId: "b", nombre: "pablo" }] })] }));
    expect(screen.queryByRole("button", { name: "Tengo un código" })).not.toBeInTheDocument();
    llena.unmount();

    setAuthMock({ token: null, user: null });
    pintar(torneo());
    expect(screen.queryByRole("button", { name: "Tengo un código" })).not.toBeInTheDocument();
  });
});
