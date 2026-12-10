import { barPath, findBar, getBares } from "@/src/features/bares/bares";
import { LandingBarPage } from "@/src/features/bares/components/LandingBarPage";
import { getLocalidades, slugify } from "@/src/features/ciudades/localidades";
import { Metadata } from "next";
import { permanentRedirect } from "@/src/i18n/navigation";
import type { Locale } from "@/src/i18n/routing";
import { alternatesIdioma, BASE, ogLang, OG_LOCALE, urlIdioma } from "@/src/features/seo/urls";
import { etiquetaEnum } from "@/src/i18n/enums";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

export const revalidate = 3600;

// Se genera en la primera visita y se cachea (ver /ciudad/[ciudad]).
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: Locale }> }): Promise<Metadata> {
  const { slug, locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo.bar.meta" });
  const bar = findBar(await getBares(), slug);
  if (!bar) return { title: t("noEncontrado"), robots: { index: false } };

  const marcas = [...new Set(bar.futbolines.map((f) => f.tipoFutbolin))].filter((m) => m !== "Desconocido").map((m) => etiquetaEnum(m, locale)).join(", ");
  const title = t("titulo", { nombre: bar.nombre, municipio: bar.municipio });
  const description = t("descripcion", {
    nombre: bar.nombre,
    direccion: bar.direccion,
    municipio: bar.municipio,
    count: bar.futbolines.length,
    hayMarcas: marcas ? "si" : "no",
    marcas,
  });
  const url = urlIdioma(barPath(bar), locale);
  const image = { url: `/og/bar/${bar.id}${ogLang(locale)}`, width: 1200, height: 630, alt: title };

  return {
    title,
    description,
    alternates: alternatesIdioma(barPath(bar), locale),
    openGraph: { title, description, url, siteName: "Futbolin.app", images: [image], locale: OG_LOCALE[locale], type: "website" },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function BarRoute({ params }: { params: Promise<{ slug: string; locale: Locale }> }) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "seo" });
  const bares = await getBares();
  const bar = findBar(bares, slug);
  if (!bar) notFound();
  // Slugs antiguos (cambio de nombre) o enlaces solo con id -> URL canónica
  if (slug !== bar.slug) permanentRedirect({ href: barPath(bar), locale });

  const cercanos = bares.filter((b) => b.id !== bar.id && b.municipio === bar.municipio).slice(0, 9);
  const url = urlIdioma(barPath(bar), locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SportsActivityLocation",
        "@id": url,
        name: bar.nombre,
        url,
        description: t("bar.jsonLd.descripcion", {
          count: bar.futbolines.length,
          marcas: [...new Set(bar.futbolines.map((f) => etiquetaEnum(f.tipoFutbolin, locale)))].join(", "),
        }),
        image: `${BASE}/og/bar/${bar.id}${ogLang(locale)}`,
        address: {
          "@type": "PostalAddress",
          streetAddress: bar.direccion,
          addressLocality: bar.municipio,
          addressRegion: bar.provincia,
          addressCountry: "ES",
        },
        geo: { "@type": "GeoCoordinates", latitude: bar.coords[1], longitude: bar.coords[0] },
        hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(bar.nombre)}&query_place_id=${bar.googlePlaceId}`,
        amenityFeature: { "@type": "LocationFeatureSpecification", name: t("comun.futbolin"), value: true },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t("comun.inicio"), item: urlIdioma("/", locale) },
          { "@type": "ListItem", position: 2, name: t("comun.futbolinesEn", { name: bar.provincia }), item: urlIdioma(`/ciudad/${slugify(bar.provincia)}`, locale) },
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
