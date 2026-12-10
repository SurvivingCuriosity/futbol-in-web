import { MetadataRoute } from "next";
import { barPath, getBares } from "@/src/features/bares/bares";
import { getLocalidades } from "@/src/features/ciudades/localidades";
import { marcas } from "../shared/db/marcas";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://futbolin.app";

  // Landings de ciudades
  const ciudadUrls = (await getLocalidades()).map((l) => ({
    url: `${baseUrl}/ciudad/${l.slug}`,
    lastModified: new Date(
      Math.max(...l.futbolines.map((f) => new Date(f.updatedAt ?? 0).getTime()))
    ),
    changeFrequency: "weekly" as const,
    priority: l.tipo === "provincia" ? 0.8 : 0.6,
  }));

  // Landings de marcas
  const marcaUrls = marcas.map((m) => ({
    url: `${baseUrl}/marcas/${encodeURIComponent(m.label)}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // Home
  const staticPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 1.0,
    },
    ...["descargar", "nosotros", "contacto", "terminos", "privacidad"].map((p) => ({
      url: `${baseUrl}/${p}`,
      changeFrequency: "monthly" as const,
      priority: p === "descargar" ? 0.9 : 0.3,
    })),
  ];

  const barUrls = (await getBares()).map((b) => ({
    url: baseUrl + barPath(b),
    lastModified: new Date(
      Math.max(...b.futbolines.map((f) => new Date(f.updatedAt ?? 0).getTime()))
    ),
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [...staticPages, ...ciudadUrls, ...marcaUrls, ...barUrls];
}
