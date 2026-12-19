import { bytesDeClave } from "./push";

it("pasa la clave pública de base64url a bytes", () => {
  // "-_" son los dos caracteres que distinguen base64url; sin relleno "="
  expect([...bytesDeClave("AQID-_8")]).toEqual([1, 2, 3, 251, 255]);
});
