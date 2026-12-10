import { getAllFutbolines } from "@/src/features/landing/actions/getAllFutbolines";
import { CreditoFoto, creditosFotos, fotosCiudades } from "@/src/shared/assets/ciudades";
import { SpotDTO } from "futbol-in-core/types";
import { StaticImageData } from "next/image";

export interface Localidad {
  slug: string;
  name: string;
  tipo: "provincia" | "municipio";
  provincia: string;
  coords: [number, number]; // [lng, lat], centro de sus futbolines
  image?: StaticImageData;
  credito?: CreditoFoto;
  futbolines: SpotDTO[];
}

// Los datos mezclan ambos nombres para la misma provincia.
const ALIAS_NOMBRE: Record<string, string> = { "La Coruña": "A Coruña" };
// URLs antiguas / ciudades conocidas sin municipio propio en los datos.
const ALIAS_SLUG: Record<string, string> = { bilbao: "bizkaia", "la-coruna": "a-coruna" };

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// "Ejido, El, Almería" -> { municipio: "El Ejido", provincia: "Almería" }
export const parseCiudad = (ciudad: string) => {
  const partes = ciudad.split(",").map((p) => p.trim()).filter(Boolean);
  const provincia = partes.pop() ?? "";
  const municipio = partes.length ? partes.reverse().join(" ") : provincia;
  return {
    municipio: ALIAS_NOMBRE[municipio] ?? municipio,
    provincia: ALIAS_NOMBRE[provincia] ?? provincia,
  };
};

export const buildLocalidades = (spots: SpotDTO[]): Localidad[] => {
  const bySlug = new Map<string, Localidad>();
  const add = (name: string, tipo: Localidad["tipo"], provincia: string, f: SpotDTO) => {
    const slug = slugify(name);
    if (!slug) return;
    let l = bySlug.get(slug);
    if (!l) {
      l = { slug, name, tipo, provincia, coords: [0, 0], image: (fotosCiudades as Record<string, StaticImageData>)[slug], credito: creditosFotos[slug], futbolines: [] };
      bySlug.set(slug, l);
    }
    l.futbolines.push(f);
  };

  // Provincias primero: si un municipio comparte slug con una provincia (Salamanca), gana la provincia.
  for (const f of spots) {
    const { provincia } = parseCiudad(f.ciudad);
    add(provincia, "provincia", provincia, f);
  }
  for (const f of spots) {
    const { municipio, provincia } = parseCiudad(f.ciudad);
    // shortcut: dos municipios homónimos de provincias distintas compartirían página; añadir la provincia al slug si llega a ocurrir.
    if (bySlug.get(slugify(municipio))?.tipo !== "provincia") add(municipio, "municipio", provincia, f);
  }

  for (const l of bySlug.values()) {
    const n = l.futbolines.length;
    l.coords = [
      l.futbolines.reduce((a, f) => a + f.coordinates[0], 0) / n,
      l.futbolines.reduce((a, f) => a + f.coordinates[1], 0) / n,
    ];
  }
  return [...bySlug.values()].sort((a, b) => b.futbolines.length - a.futbolines.length || a.name.localeCompare(b.name, "es"));
};

export const findLocalidad = (localidades: Localidad[], param: string) => {
  let slug = slugify(param);
  slug = ALIAS_SLUG[slug] ?? slug;
  return localidades.find((l) => l.slug === slug);
};

export const getLocalidades = async () => buildLocalidades(await getAllFutbolines());
