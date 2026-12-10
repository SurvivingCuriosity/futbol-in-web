import { LandingCiudadPage } from "@/src/features/ciudades/components/LandingCiudadPage";
import { findLocalidad, getLocalidades } from "@/src/features/ciudades/localidades";
import { getBaresFromPlaceIds } from "@/src/features/landing/actions/getFutbolinesCiudad";
import { Metadata } from "next";
import { permanentRedirect } from "@/src/i18n/navigation";
import type { Locale } from "@/src/i18n/routing";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ItemList, WithContext } from "schema-dts";
export const revalidate = 3600;

// Sin esto Next trata la ruta como dinámica y la renderiza en cada visita,
// ignorando `revalidate`. Con [] se genera en la primera visita y se cachea.
export function generateStaticParams() {
  return [];
}

const getLocalidad = async (param: string) => {
  let nombre = param;
  try {
    nombre = decodeURIComponent(param);
  } catch {}
  return findLocalidad(await getLocalidades(), nombre);
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ ciudad: string }>;
}): Promise<Metadata> {
  const { ciudad: ciudadParam } = await params;
  const ciudad = await getLocalidad(ciudadParam);

  if (!ciudad) {
    return {
      title: `Ciudad no encontrada`,
      description: `Esta ciudad no está disponible en Futbolin.app`,
      robots: { index: false },
    };
  }

  const n = ciudad.futbolines.length;
  const marcas = [...new Set(ciudad.futbolines.map((f) => f.tipoFutbolin))].filter((m) => m !== "Desconocido").slice(0, 4).join(", ");
  const title = `Futbolines en ${ciudad.name}: ${n} ${n === 1 ? "bar con futbolín" : "bares y locales donde jugar"}`;
  const description = `Mapa de futbolines en ${ciudad.name}: ${n} ${n === 1 ? "mesa" : "mesas"} (${marcas}) con el bar, la marca y cómo llegar. Añade el tuyo y compite en el ranking.`;
  const url = `https://futbolin.app/ciudad/${ciudad.slug}`;
  // Con foto: JPG 1200x630 en /public/og/ciudades. Sin foto: tarjeta generada.
  const image = {
    url: ciudad.image ? `/og/ciudades/${ciudad.slug}.jpg` : `/og/ciudad/${ciudad.slug}`,
    width: 1200,
    height: 630,
    alt: `Futbolines en ${ciudad.name}`,
  };

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "Futbolin.app",
      images: [image],
      locale: "es_ES",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function LandingCiudadRoute({
  params,
}: {
  params: Promise<{ ciudad: string; locale: Locale }>;
}) {
  const { ciudad: ciudadParam, locale } = await params;
  setRequestLocale(locale);

  const ciudad = await getLocalidad(ciudadParam);
  if (!ciudad) notFound();
  // URLs antiguas (/ciudad/Salamanca, /ciudad/Bilbao) -> slug canónico
  if (ciudadParam !== ciudad.slug) permanentRedirect({ href: `/ciudad/${ciudad.slug}`, locale });

  const { futbolines } = ciudad;
  const bares = await getBaresFromPlaceIds(
    futbolines.filter((f) => f.destacado).map((s) => s.googlePlaceId)
  );

  const jsonLd: WithContext<ItemList> = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Futbolines en ${ciudad.name}`,
    url: `https://futbolin.app/ciudad/${ciudad.slug}`,
    numberOfItems: futbolines.length,
    itemListElement: futbolines.map((f, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "SportsActivityLocation",
        name: f.nombre || "Futbolín",
        address: {
          "@type": "PostalAddress",
          streetAddress: f.direccion,
          addressLocality: f.ciudad.split(",")[0].trim(),
          addressRegion: ciudad.provincia,
          addressCountry: "ES",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: f.coordinates[1],
          longitude: f.coordinates[0],
        },
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <LandingCiudadPage
        ciudad={ciudad}
        futbolines={futbolines}
        bares={bares}
        localidades={await getLocalidades()}
      />
    </>
  );
}
