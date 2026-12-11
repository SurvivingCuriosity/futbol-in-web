import { describe, expect, it, vi } from "vitest";
import { destinoTrasLogin, entrarTrasLogin, esRutaPublicaApp } from "../rutasPublicas";

describe("rutasPublicas", () => {
  it("distingue rutas públicas de privadas", () => {
    expect(esRutaPublicaApp("/app/login")).toBe(true);
    expect(esRutaPublicaApp("/app/confirmar-email")).toBe(true);
    expect(esRutaPublicaApp("/app/perfil")).toBe(false);
    expect(esRutaPublicaApp("/app/login-falso")).toBe(false);
  });

  it("solo vuelve a rutas internas privadas", () => {
    expect(destinoTrasLogin("/app/perfil?x=1")).toBe("/app/perfil?x=1");
    expect(destinoTrasLogin(null)).toBe("/app/home");
    expect(destinoTrasLogin("https://malo.com")).toBe("/app/home");
    expect(destinoTrasLogin("//malo.com/app/")).toBe("/app/home");
    expect(destinoTrasLogin("/app/login")).toBe("/app/home");
  });

  it("tras el login carga el destino entero, con su idioma", () => {
    const cargar = vi.fn();
    vi.stubGlobal("location", { pathname: "/en/app/login", search: "?next=%2Fapp%2Fmapa", replace: cargar });
    entrarTrasLogin();
    expect(cargar).toHaveBeenCalledWith("/en/app/mapa");
    vi.unstubAllGlobals();
  });
});
