/** Combinaciones de verde y morado candidatas para la v2; los colores viven en globals.css ([data-paleta]) */
export const PALETAS = [
  { id: "1", nombre: "Césped y violeta", verde: "#6ed559", morado: "#cd77f8", nota: "El verde de siempre con su complementario. Lo que había hasta ahora." },
  { id: "2", nombre: "Césped y violeta frío", verde: "#6ed559", morado: "#a78bfa", nota: "Mismo verde, morado más azulado: más serio y tecnológico." },
  { id: "3", nombre: "Césped y orquídea", verde: "#6ed559", morado: "#e879f9", nota: "Mismo verde, morado tirando a magenta: el más llamativo y festivo." },
  { id: "4", nombre: "Lima y lavanda", verde: "#a3e635", morado: "#b18cff", nota: "Verde rotado hacia el amarillo: más eléctrico, de pantalla de marcador." },
  { id: "5", nombre: "Esmeralda y orquídea", verde: "#34d399", morado: "#dd8bf7", nota: "Verde rotado hacia el azul: más frío y elegante, menos césped." },
  { id: "6", nombre: "Lima y orquídea", verde: "#a3e635", morado: "#e879f9", nota: "La elegida para probar: el verde más eléctrico con el morado más festivo. Es la que hay puesta." },
] as const;

export const CLAVE_PALETA = "paleta-v2-b";
