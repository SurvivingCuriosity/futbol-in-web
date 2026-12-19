import { MetadataRoute } from "next";
import { barPath, getBares } from "@/src/features/bares/bares";
import { getLocalidades } from "@/src/features/ciudades/localidades";
import { urlIdioma } from "@/src/features/seo/urls";
import { routing } from "@/src/i18n/routing";
import { marcas } from "../shared/db/marcas";

export const revalidate = 3600;

type Entrada = Omit<MetadataRoute.Sitemap[number], "url" | "alternates"> & { path: string };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Landings de ciudades
  const ciudades: Entrada[] = (await getLocalidades()).map((l) => ({
    path: `/ciudad/${l.slug}`,
    lastModified: new Date(
      Math.max(...l.futbolines.map((f) => new Date(f.updatedAt ?? 0).getTime()))
    ),
    changeFrequency: "weekly",
    priority: l.tipo === "provincia" ? 0.8 : 0.6,
  }));

  // Landings de marcas
  const marcaUrls: Entrada[] = marcas.map((m) => ({
    path: `/marcas/${encodeURIComponent(m.label)}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  // Home
  const staticPages: Entrada[] = [
    {
      path: "/",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    { path: "/torneos", changeFrequency: "daily", priority: 0.9 },
    { path: "/torneos/organizar", changeFrequency: "monthly", priority: 0.9 },
    ...["descargar", "nosotros", "contacto", "terminos", "privacidad"].map((p) => ({
      path: `/${p}`,
      changeFrequency: "monthly" as const,
      priority: p === "descargar" ? 0.9 : 0.3,
    })),
  ];

  const bares: Entrada[] = (await getBares()).map((b) => ({
    path: barPath(b),
    lastModified: new Date(
      Math.max(...b.futbolines.map((f) => new Date(f.updatedAt ?? 0).getTime()))
    ),
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  // Cada página en sus dos idiomas, enlazadas entre sí con hreflang.
  return [...staticPages, ...ciudades, ...marcaUrls, ...bares].flatMap(({ path, ...resto }) => {
    const languages = { es: urlIdioma(path, "es"), en: urlIdioma(path, "en") };
    return routing.locales.map((locale) => ({ ...resto, url: languages[locale], alternates: { languages } }));
  });
}
