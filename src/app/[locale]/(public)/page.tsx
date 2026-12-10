import { getAllFutbolines } from "@/src/features/landing/actions/getAllFutbolines";
import { getRanking } from "@/src/features/landing/actions/getRanking";
import { getUserCount } from "@/src/features/landing/actions/getUserCount";
import { LandingPage } from "@/src/features/landing/components/LandingPage";
import { Locale } from "@/src/i18n/routing";
import { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

export const revalidate = 600;

const URLS = {
  es: "https://futbolin.app/",
  en: "https://futbolin.app/en",
} satisfies Record<Locale, string>;

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "landing.meta" });
  const images = [
    {
      url: "https://futbolin.app/GraficoDeFunciones.png",
      width: 1200,
      height: 630,
      alt: t("imageAlt"),
    },
  ];

  return {
    // absolute: evita el "| Futbolin.app" duplicado de la plantilla
    title: { absolute: t("title") },
    description: t("description"),
    keywords: t("keywords").split(", "),
    openGraph: {
      title: t("title"),
      description: t("description"),
      url: URLS[locale],
      siteName: "Futbolin.app",
      images,
      locale: t("ogLocale"),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("twitterDescription"),
      images: ["https://futbolin.app/GraficoDeFunciones.png"],
    },
    alternates: {
      canonical: URLS[locale],
      languages: { ...URLS, "x-default": URLS.es },
    },
  };
}

export default async function LandingPageRoute({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "landing.meta" });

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
        inLanguage: t("inLanguage"),
        description: t("description"),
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
