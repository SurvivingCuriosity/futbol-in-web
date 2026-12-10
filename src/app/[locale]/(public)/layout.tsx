import { NavLayout } from "@/src/shared/components/NavLayout/NavLayout";
import type { Locale } from "@/src/i18n/routing";
import { setRequestLocale } from "next-intl/server";

export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Cada layout y página lo declara: sin esto next-intl lee cabeceras y la ruta deja de ser cacheable.
  setRequestLocale((await params).locale as Locale);
  return <NavLayout>{children}</NavLayout>;
}
