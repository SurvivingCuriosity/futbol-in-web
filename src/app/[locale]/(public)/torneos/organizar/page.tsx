import { OrganizarTorneos } from "@/src/features/torneos/components/OrganizarTorneos";
import { Locale } from "@/src/i18n/routing";
import { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

const URLS = {
  es: "https://futbolin.app/torneos/organizar",
  en: "https://futbolin.app/en/torneos/organizar",
} satisfies Record<Locale, string>;

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "torneos.portada" });
  return {
    // absolute: evita el "| Futbolin.app" duplicado de la plantilla
    title: { absolute: t("metaTitulo") },
    description: t("metaDescripcion"),
    openGraph: { title: t("metaTitulo"), description: t("metaDescripcion"), url: URLS[locale], siteName: "Futbolin.app", type: "website" },
    alternates: { canonical: URLS[locale], languages: { ...URLS, "x-default": URLS.es } },
  };
}

export default async function Page({ params }: Props) {
  setRequestLocale((await params).locale);
  return <OrganizarTorneos />;
}
