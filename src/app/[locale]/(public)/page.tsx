import { getAllFutbolines } from "@/src/features/landing/actions/getAllFutbolines";
import { getRanking } from "@/src/features/landing/actions/getRanking";
import { getUserCount } from "@/src/features/landing/actions/getUserCount";
import { LandingPage } from "@/src/features/landing/components/LandingPage";
import { Metadata } from "next";

export const revalidate = 600;

export const metadata: Metadata = {
  // absolute: evita el "| Futbolin.app" duplicado de la plantilla
  title: { absolute: "Futbolin.app: mapa de futbolines y bares con futbolín" },
  description:
    "El mapa de futbolines de España: encuentra bares con futbolín en tu ciudad, mira la marca de cada mesa, añade los que falten y compite en el ranking de jugadores.",
  keywords: [
    "futbolín",
    "futbolines",
    "mapa de futbolines",
    "ranking futbolín",
    "jugadores de futbolín",
    "bares con futbolín",
  ],
  openGraph: {
    title: "Futbolin.app: mapa de futbolines y bares con futbolín",
    description:
      "El mapa de futbolines de España: encuentra bares con futbolín en tu ciudad, mira la marca de cada mesa, añade los que falten y compite en el ranking de jugadores.",
    url: "https://futbolin.app",
    siteName: "Futbolin.app",
    images: [
      {
        url: "https://futbolin.app/GraficoDeFunciones.png",
        width: 1200,
        height: 630,
        alt: "Mapa de futbolines y ranking de jugadores",
      },
    ],
    locale: "es_ES",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Futbolin.app: mapa de futbolines y bares con futbolín",
    description:
      "Descubre los mejores futbolines en tu ciudad, añade nuevos y compite en el ranking con el resto de jugadores.",
    images: ["https://futbolin.app/GraficoDeFunciones.png"],
  },
  alternates: {
    canonical: "https://futbolin.app",
  },
};

export default async function LandingPageRoute() {
  const [spots, ranking, nUsuarios] = await Promise.all([
    getAllFutbolines(),
    getRanking(),
    getUserCount(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://futbolin.app/#website",
        // name + alternateName: es lo que Google usa como "nombre del sitio" en los resultados
        name: "Futbolin.app",
        alternateName: ["Futbolin app", "Futbol-in"],
        url: "https://futbolin.app",
        inLanguage: "es-ES",
        description: "El mapa de futbolines de España: encuentra bares con futbolín en tu ciudad, mira la marca de cada mesa, añade los que falten y compite en el ranking de jugadores.",
        publisher: { "@id": "https://futbolin.app/#organization" },
      },
      {
        "@type": "Organization",
        "@id": "https://futbolin.app/#organization",
        name: "Futbolin.app",
        url: "https://futbolin.app",
        logo: "https://futbolin.app/favicon/icon-512x512.png",
        sameAs: [
          "https://www.instagram.com/futbolinapp/",
          "https://www.linkedin.com/company/futbolinapp",
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <LandingPage spots={spots} ranking={ranking} nUsuarios={nUsuarios} />
    </>
  );
}
