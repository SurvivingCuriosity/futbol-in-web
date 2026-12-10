// Los enums de futbol-in-core usan la palabra española como valor (y así se guardan en la base
// de datos). En inglés solo se traducen los que son palabras; las marcas se quedan igual.
const EN: Record<string, string> = {
  Desconocido: "Unknown",
  "De madera": "Wooden",
  Cualquiera: "Any",
  Delantero: "Forward",
  Portero: "Goalie",
  Polivalente: "All-rounder",
  Futbolín: "Foosball",
  Dardos: "Darts",
  Billar: "Pool",
};

export const etiquetaEnum = (valor: string, locale: string) =>
  locale === "en" ? (EN[valor] ?? valor) : valor;
