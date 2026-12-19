import { PaletaGuardada } from "@/src/features/paletas/PaletaGuardada";
import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Poppins } from "next/font/google";
import { notFound } from "next/navigation";
import Script from "next/script";
import { Toaster } from "react-hot-toast";

import { routing } from "@/src/i18n/routing";

import "../../globals.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    namespace: "landing.meta",
  });
  return {
    metadataBase: new URL("https://futbolin.app"),
    title: {
      default: "Futbolin.app",
      template: "%s | Futbolin.app",
    },
    description: t("defaultDescription"),
    creator: "Fernando Rodríguez Esteban",
    manifest: "/manifest.json",
    robots: { index: true, follow: true },
    icons: {
      icon: "/favicon/favicon.ico",
      shortcut: "/favicon/favicon.ico",
      apple: "/favicon/apple-touch-icon.png",
    },
  };
}

const poppins = Poppins({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
});

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html lang={locale} data-scroll-behavior="smooth">
      <body
        className={`dark antialiased bg-neutral-950 text-neutral-50 ${poppins.className}`}
      >
        <Script
          src="https://cloud.umami.is/script.js"
          data-website-id="a27f7392-1ad5-4dd2-b60d-282e9cecfa69"
          strategy="afterInteractive"
        />
        <link rel="preconnect" href="https://api-gateway.umami.dev" />
        <Toaster toastOptions={{ duration: 2000 }} />
        {/* Combinación de colores de prueba elegida en /paletas */}
        {process.env.NODE_ENV !== "production" && <PaletaGuardada />}
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
