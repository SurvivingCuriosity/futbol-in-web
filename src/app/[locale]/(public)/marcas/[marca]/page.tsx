import { getFutbolinesMarca } from "@/src/features/landing/actions/getFutbolinesCiudad";
import { LandingMarcaPage } from "@/src/features/marcas/components/LandingMarcaPage";
import { marcas } from "@/src/shared/db/marcas";
import type { Locale } from "@/src/i18n/routing";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

export const revalidate = 3600;

// Sin esto Next trata la ruta como dinámica y la renderiza en cada visita,
// ignorando `revalidate`. Con [] se genera en la primera visita y se cachea.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ marca: string }>;
}) {
  const { marca: marcaParam } = await params;

  const marca = marcas.find((m) => m.label === decodeURIComponent(marcaParam));

  if (!marca) {
    return {
      title: `Marca no encontrada`,
      description: `La marca ${marcaParam} no está disponible en Futbolin.app`,
      robots: { index: false },
    };
  }

  const title = `Futbolines ${marca.label}`;
  const description = `Descubre los futbolines de la marca ${marca.label}. Consulta ubicaciones, estilos y modelos destacados de futbolines ${marca.label}.`;

  return {
    title,
    description,
    alternates: {
      canonical: `https://futbolin.app/marcas/${encodeURIComponent(
        marcaParam
      )}`,
    },
    openGraph: {
      title,
      description,
      url: `https://futbolin.app/marcas/${encodeURIComponent(marcaParam)}`,
      siteName: "Futbolin.app",
      images: [
        {
          url: "https://futbolin.app/GraficoDeFunciones.png",
          width: 1200,
          height: 630,
          alt: `Futbolines ${marca.label}`,
        },
      ],
      locale: "es_ES",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["https://futbolin.app/GraficoDeFunciones.png"],
    },
  };
}

export default async function MarcaRoute({
  params,
}: {
  params: Promise<{ marca: string; locale: Locale }>;
}) {
  const { marca: marcaParam, locale } = await params;
  setRequestLocale(locale);

  const marca = marcas.find((m) => m.label === marcaParam);
  if (!marca) notFound();

  const futbolines = await getFutbolinesMarca(marca.label);


  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Futbolines ${marca.label}`,
    description: `Información sobre los futbolines ${marca.label} en Futbol-in App.`,
    url: `https://futbolin.app/marcas/${encodeURIComponent(marcaParam)}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <LandingMarcaPage marca={marca} futbolines={futbolines} />
    </>
  );
}
