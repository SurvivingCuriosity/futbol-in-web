import { LADO_MAX, zonaOriginal } from "./recortar";

describe("zonaOriginal", () => {
  it("pasa la zona a píxeles de la foto original y limita el tamaño de salida", () => {
    // Foto apaisada de 4000×3000 con el cuadrado centrado a toda la altura
    expect(zonaOriginal({ x: 12.5, y: 0, width: 75, height: 100 }, 4000, 3000)).toEqual({ x: 500, y: 0, lado: 3000, salida: LADO_MAX });
  });

  it("una foto pequeña no se agranda", () => {
    expect(zonaOriginal({ x: 0, y: 0, width: 100, height: 100 }, 200, 200)).toEqual({ x: 0, y: 0, lado: 200, salida: 200 });
  });

  it("los redondeos nunca sacan la zona de la foto", () => {
    const { x, y, lado } = zonaOriginal({ x: 50.4, y: 33.4, width: 49.9, height: 66.7 }, 301, 225);
    expect(x + lado).toBeLessThanOrEqual(301);
    expect(y + lado).toBeLessThanOrEqual(225);
  });
});
