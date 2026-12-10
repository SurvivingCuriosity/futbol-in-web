"use client";

import { Link } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";

export default function CiudadNotFound() {
  const t = useTranslations("seo.ciudad.notFound");
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl font-bold text-foreground mb-4">
          {t("titulo")}
        </h1>
        <p className="text-muted-foreground mb-8">
          {t("texto")}
        </p>
        <Link
          href="/#provincias"
          className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90"
        >
          {t("enlace")}
        </Link>
      </div>
    </main>
  );
}
