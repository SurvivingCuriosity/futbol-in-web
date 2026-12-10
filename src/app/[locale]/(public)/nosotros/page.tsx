"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Footer } from "@/src/features/landing/components/footer";

const rich = {
  strong: (c: ReactNode) => <strong>{c}</strong>,
  em: (c: ReactNode) => <em>{c}</em>,
};

export default function SobreNosotrosPage() {
  const t = useTranslations("legal.nosotros");
  return (
    <>
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <section className="max-w-4xl mx-auto px-6 py-24 space-y-12">
        <header className="space-y-4 text-center">
          <h1 className="text-5xl font-bold text-accent">{t("title")}</h1>
          <p className="text-neutral-400 text-lg">
            {t("subtitle")}
          </p>
        </header>

        <article className="space-y-6 leading-relaxed text-neutral-300">
          <p>{t.rich("p1", rich)}</p>

          <p>{t("p2")}</p>

          <p>{t.rich("p3", rich)}</p>

          <p>{t.rich("p4", rich)}</p>

          <p>{t.rich("p5", rich)}</p>

          <p>{t.rich("p6", rich)}</p>

          <p className="text-accent font-semibold text-lg pt-6">
            {t("cierre")}
          </p>
        </article>
      </section>
    </main>
    <Footer />
    </>
  );
}
