import { render, screen } from "@testing-library/react";
import { destinoDeQr, EscanearQr } from "./EscanearQr";

describe("destinoDeQr", () => {
  const AQUI = "http://localhost:3000";
  it("de un enlace de la app se queda con la ruta y sus códigos", () => {
    expect(destinoDeQr("https://futbolin.app/torneo/abc?t=enlace&i=codigo", AQUI)).toBe("/torneo/abc?t=enlace&i=codigo");
    expect(destinoDeQr("http://localhost:3000/app/equipos/unirse?c=xyz ", AQUI)).toBe("/app/equipos/unirse?c=xyz");
  });
  it("lo que no es un enlace de Futbol-in no lleva a ningún sitio", () => {
    for (const texto of ["https://ejemplo.com/torneo/abc", "https://futbolin.app.ejemplo.com/torneo/abc", "javascript:alert(1)", "WIFI:S:bar;;", ""]) {
      expect(destinoDeQr(texto, AQUI)).toBeNull();
    }
  });
});

describe("EscanearQr", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("sin permiso de cámara lo dice y recuerda la cámara del móvil", async () => {
    vi.stubGlobal("navigator", { ...navigator, mediaDevices: { getUserMedia: vi.fn().mockRejectedValue(new Error("NotAllowedError")) } });
    render(<EscanearQr onCerrar={() => {}} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("No podemos usar la cámara");
  });
});
