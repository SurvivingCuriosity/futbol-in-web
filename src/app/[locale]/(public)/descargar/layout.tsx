import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/src/i18n/routing";

const URL_ES = "https://futbolin.app/descargar";
const URL_EN = "https://futbolin.app/en/descargar";

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

// La página es un componente cliente: los metadatos van en este layout.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "legal.descargar" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: {
      canonical: locale === "en" ? URL_EN : URL_ES,
      languages: { es: URL_ES, en: URL_EN, "x-default": URL_ES },
    },
  };
}

export default async function Layout({ children, params }: Props) {
  setRequestLocale((await params).locale as Locale);
  return children;
}
