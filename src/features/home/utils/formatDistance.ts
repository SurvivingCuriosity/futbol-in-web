export function formatDistance(meters: number, locale = "es"): string {
  if (meters >= 1000) {
    const km = meters / 1000;
    // Un decimal con el separador del idioma: "1,5 km" en español, "1.5 km" en inglés.
    const texto =
      km % 1 === 0
        ? String(km)
        : km.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    return `${texto} km`;
  }
  return `${Math.round(meters)} m`;
}
