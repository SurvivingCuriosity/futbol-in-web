import { parseCiudad, slugify } from "@/src/features/ciudades/localidades";
import { getAllFutbolines } from "@/src/features/landing/actions/getAllFutbolines";
import { SpotDTO } from "futbol-in-core/types";

// Un bar = todos los futbolines que comparten googlePlaceId.
export interface BarLanding {
  id: string; // id del futbolín más antiguo del local: estable aunque se añadan mesas
  slug: string;
  nombre: string;
  direccion: string;
  municipio: string;
  provincia: string;
  googlePlaceId: string;
  coords: [number, number]; // [lng, lat]
  futbolines: SpotDTO[];
}

export const barPath = (bar: BarLanding) => `/bar/${bar.slug}`;

export const buildBares = (spots: SpotDTO[]): BarLanding[] => {
  const byPlace = new Map<string, SpotDTO[]>();
  for (const s of spots) {
    const key = s.googlePlaceId || s.id;
    byPlace.set(key, [...(byPlace.get(key) ?? []), s]);
  }
  return [...byPlace.values()].map((grupo) => {
    const futbolines = [...grupo].sort((a, b) => String(a.createdAt ?? "").localeCompare(String(b.createdAt ?? "")));
    const f = futbolines[0];
    const { municipio, provincia } = parseCiudad(f.ciudad);
    const nombre = slugify(f.nombre) || "futbolin";
    const muni = slugify(municipio);
    return {
      id: f.id,
      // "Pub pakipalla - Salamanca" ya lleva la ciudad: no se repite
      slug: `${nombre.endsWith(muni) ? nombre : `${nombre}-${muni}`}-${f.id}`,
      nombre: f.nombre,
      direccion: f.direccion,
      municipio,
      provincia,
      googlePlaceId: f.googlePlaceId,
      coords: f.coordinates,
      futbolines,
    };
  });
};

// Acepta el slug completo o solo un id; vale el id de cualquier futbolín del local.
export const findBar = (bares: BarLanding[], param: string) => {
  const id = param.split("-").pop();
  return bares.find((b) => b.futbolines.some((f) => f.id === id));
};

export const getBares = async () => buildBares(await getAllFutbolines());
