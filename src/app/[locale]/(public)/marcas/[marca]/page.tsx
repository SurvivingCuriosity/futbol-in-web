import { getFutbolinesMarca } from "@/src/features/landing/actions/getFutbolinesCiudad";
import { LandingMarcaPage } from "@/src/features/marcas/components/LandingMarcaPage";
import { marcas, textoMarca } from "@/src/shared/db/marcas";
import type { Locale } from "@/src/i18n/routing";
import { alternatesIdioma, OG_LOCALE, urlIdioma } from "@/src/features/seo/urls";
import { getTranslations, setRequestLocale } from "next-intl/server";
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
  params: Promise<{ marca: string; locale: Locale }>;
}) {
  const { marca: marcaParam, locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo.marca.meta" });

  const marca = marcas.find((m) => m.label === decodeURIComponent(marcaParam));

  if (!marca) {
    return {
      title: t("noEncontradaTitulo"),
      description: t("noEncontradaDescripcion", { marca: marcaParam }),
      robots: { index: false },
    };
  }

  const title = t("titulo", { marca: marca.label });
  const description = t("descripcion", { marca: marca.label });
  const path = `/marcas/${encodeURIComponent(marcaParam)}`;

  return {
    title,
    description,
    alternates: alternatesIdioma(path, locale),
    openGraph: {
      title,
      description,
      url: urlIdioma(path, locale),
      siteName: "Futbolin.app",
      images: [
        {
          url: "https://futbolin.app/GraficoDeFunciones.png",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale: OG_LOCALE[locale],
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
  const t = await getTranslations({ locale, namespace: "seo.marca" });

  const marca = marcas.find((m) => m.label === marcaParam);
  if (!marca) notFound();

  const futbolines = await getFutbolinesMarca(marca.label);


  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t("meta.titulo", { marca: marca.label }),
    description: t("jsonLd.descripcion", { marca: marca.label }),
    url: urlIdioma(`/marcas/${encodeURIComponent(marcaParam)}`, locale),
    inLanguage: locale,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <LandingMarcaPage marca={textoMarca(marca, locale)} futbolines={futbolines} />
    </>
  );
}
