import { barPath, findBar, getBares } from "@/src/features/bares/bares";
import { LandingBarPage } from "@/src/features/bares/components/LandingBarPage";
import { getLocalidades, slugify } from "@/src/features/ciudades/localidades";
import { Metadata } from "next";
import { permanentRedirect } from "@/src/i18n/navigation";
import type { Locale } from "@/src/i18n/routing";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

export const revalidate = 3600;

// Se genera en la primera visita y se cachea (ver /ciudad/[ciudad]).
export function generateStaticParams() {
  return [];
}

const BASE = "https://futbolin.app";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const bar = findBar(await getBares(), (await params).slug);
  if (!bar) return { title: "Futbolín no encontrado", robots: { index: false } };

  const n = bar.futbolines.length;
  const marcas = [...new Set(bar.futbolines.map((f) => f.tipoFutbolin))].filter((m) => m !== "Desconocido").join(", ");
  const title = `Futbolín en ${bar.nombre}, ${bar.municipio}`;
  const description = `${bar.nombre} (${bar.direccion}, ${bar.municipio}) tiene ${n} ${n === 1 ? "futbolín" : "futbolines"}${marcas ? ` ${marcas}` : ""}. Mira dónde está, cómo llegar y más bares con futbolín en ${bar.municipio}.`;
  const url = BASE + barPath(bar);
  const image = { url: `/og/bar/${bar.id}`, width: 1200, height: 630, alt: title };

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Futbolin.app", images: [image], locale: "es_ES", type: "website" },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function BarRoute({ params }: { params: Promise<{ slug: string; locale: Locale }> }) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const bares = await getBares();
  const bar = findBar(bares, slug);
  if (!bar) notFound();
  // Slugs antiguos (cambio de nombre) o enlaces solo con id -> URL canónica
  if (slug !== bar.slug) permanentRedirect({ href: barPath(bar), locale });

  const cercanos = bares.filter((b) => b.id !== bar.id && b.municipio === bar.municipio).slice(0, 9);
  const url = BASE + barPath(bar);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SportsActivityLocation",
        "@id": url,
        name: bar.nombre,
        url,
        description: `Local con ${bar.futbolines.length} ${bar.futbolines.length === 1 ? "futbolín" : "futbolines"} (${[...new Set(bar.futbolines.map((f) => f.tipoFutbolin))].join(", ")}).`,
        image: `${BASE}/og/bar/${bar.id}`,
        address: {
          "@type": "PostalAddress",
          streetAddress: bar.direccion,
          addressLocality: bar.municipio,
          addressRegion: bar.provincia,
          addressCountry: "ES",
        },
        geo: { "@type": "GeoCoordinates", latitude: bar.coords[1], longitude: bar.coords[0] },
        hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(bar.nombre)}&query_place_id=${bar.googlePlaceId}`,
        amenityFeature: { "@type": "LocationFeatureSpecification", name: "Futbolín", value: true },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: BASE },
          { "@type": "ListItem", position: 2, name: `Futbolines en ${bar.provincia}`, item: `${BASE}/ciudad/${slugify(bar.provincia)}` },
          { "@type": "ListItem", position: 3, name: bar.nombre, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <LandingBarPage bar={bar} cercanos={cercanos} localidades={await getLocalidades()} />
    </>
  );
}
