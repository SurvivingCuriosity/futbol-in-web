import { describe, expect, it } from "vitest";
import { destinoTrasLogin, esRutaPublicaApp } from "../rutasPublicas";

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
});
