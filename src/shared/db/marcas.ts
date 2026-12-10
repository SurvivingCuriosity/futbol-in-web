import { fondosFutbolines } from "../components/ImagenFondoFutbolin";
import { logosFutbolines } from "../components/LogoFutbolin";

export interface Marca {
  label: string;
  fondo: string;
  logo: string;
  tagline: string;
  description: string;
  fullDescription: string;
  origin: string;
  en?: Partial<Pick<Marca, "tagline" | "description" | "fullDescription" | "origin">>;
}

// La marca con su texto en el idioma pedido (el español es la base; `label` no cambia nunca).
export const textoMarca = (marca: Marca, locale: string): Marca =>
  locale === "en" ? { ...marca, ...marca.en } : marca;

export const marcas: Marca[] = [
  {
    label: "Tsunami",
    fondo: fondosFutbolines.Tsunami,
    logo: logosFutbolines.Tsunami,
    tagline: "Futbolín Profesional",
    description: `Fabricado en madera de roble en una sola pieza y disponible en diversos colores. Iluminación led de última generación. Incluye 3 niveles en los laterales y cuatro reguladores en sus patas para su ajuste preciso.`,
    fullDescription: `
      • Gradas y portamonedas
      • Mango octogonal y accesorios
      • Modelo surfing: Muñecos modelo surfing, fabricados en diferentes aleaciones y colores, adaptados y diseñados para el juego de pies y cabeza más exigente. Dotados de contrapesas para el perfecto control de la bola.
    `,
    origin: "Almería",
    en: {
      tagline: "Professional foosball table",
      description: `Built from a single piece of oak and available in several colours. Latest-generation LED lighting. Includes 3 spirit levels on the sides and four adjusters on its legs for precise levelling.`,
      fullDescription: `
      • Stands and coin holder
      • Octagonal handle and accessories
      • Surfing model: Surfing-model players, made in different alloys and colours, adapted and designed for the most demanding foot and head play. Fitted with counterweights for perfect ball control.
    `,
    },
  },
  {
    label: "Infinity",
    fondo: fondosFutbolines.Infinity,
    logo: logosFutbolines.Infinity,
    tagline: "Diseñado por profesionales para profesionales",
    description: `Diseñado para los apasionados del juego y avalado por profesionales, el Infinity redefine la experiencia del futbolín con un nivel de emoción y rendimiento sin precedentes.`,
    fullDescription: `
      Sumérgete en la experiencia del juego de futbolín definitivo con el Futbolín Infinity. Creado por profesionales para profesionales, este futbolín ha sido diseñado meticulosamente para ofrecer un nivel de competencia y emoción sin igual. Cada detalle ha sido cuidadosamente considerado para brindarte un juego auténtico y emocionante.
        • Robusto y resistente. No se rompe. (130 kg)
        • Iluminación del campo óptima para el juego.
        • Contador electrónico y de bolas programable
        • Avalado por la Federación Española de Futbolín
    `,
    origin: "Zaragoza (España), 1947",
    en: {
      tagline: "Designed by professionals for professionals",
      description: `Designed for those passionate about the game and endorsed by professionals, the Infinity redefines the foosball experience with an unprecedented level of excitement and performance.`,
      fullDescription: `
      Immerse yourself in the ultimate foosball experience with the Infinity foosball table. Created by professionals for professionals, this table has been meticulously designed to deliver an unmatched level of competition and excitement. Every detail has been carefully considered to give you an authentic and thrilling game.
        • Sturdy and durable. It does not break. (130 kg)
        • Optimal pitch lighting for play.
        • Programmable electronic score and ball counter
        • Endorsed by the Spanish Foosball Federation
    `,
      origin: "Zaragoza (Spain), 1947",
    },
  },
  {
    label: "EVO",
    fondo: fondosFutbolines["Presas Evo"],
    logo: logosFutbolines["Presas Evo"],
    tagline: "Futbolín profesional con materiales y acabados de alta calidad.",
    description: `Mesa oficial para la Liga Nacional de Futbolín (LNF).`,
    fullDescription: `
      El futbolín patentado elegido por los operadores para fidelizar a sus clientes.

      Disponible en alquiler o venta, con exclusividad de zona y gestión online: ligas, torneos, recaudaciones, contabilidad, ...
      • Diseño innovador con materiales y acabados de alta calidad (150kg)
      • Barras de carbono
      • Pantalla táctil  
    `,
    origin: "Pontevedra",
    en: {
      tagline: "Professional foosball table with high-quality materials and finishes.",
      description: `Official table of the Liga Nacional de Futbolín (LNF).`,
      fullDescription: `
      The patented foosball table chosen by operators to build customer loyalty.

      Available to rent or buy, with area exclusivity and online management: leagues, tournaments, takings, accounting, ...
      • Innovative design with high-quality materials and finishes (150kg)
      • Carbon rods
      • Touchscreen
    `,
    },
  },
];
