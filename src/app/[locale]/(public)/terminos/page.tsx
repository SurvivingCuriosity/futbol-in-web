import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";

import { Footer } from "@/src/features/landing/components/footer";
import { Link } from "@/src/i18n/navigation";
import type { Locale } from "@/src/i18n/routing";

// Mediodía UTC: el día no cambia al formatear en Europe/Madrid.
const UPDATED_AT = new Date("2026-12-11T12:00:00Z");

const URL_ES = "https://futbolin.app/terminos";
const URL_EN = "https://futbolin.app/en/terminos";

// [ancla, clave de mensajes] en el orden del índice.
const SECCIONES = [
  ["descripcion", "descripcion"],
  ["cuenta", "cuenta"],
  ["uso-aceptable", "usoAceptable"],
  ["contenido", "contenido"],
  ["partidas", "partidas"],
  ["ranking", "ranking"],
  ["propiedad", "propiedad"],
  ["servicios-terceros", "serviciosTerceros"],
  ["disponibilidad", "disponibilidad"],
  ["responsabilidad", "responsabilidad"],
  ["terminacion", "terminacion"],
  ["jurisdiccion", "jurisdiccion"],
  ["contacto", "contacto"],
] as const;

const rich = {
  strong: (c: ReactNode) => <strong>{c}</strong>,
  em: (c: ReactNode) => <em>{c}</em>,
  mail: (c: ReactNode) => <a href="mailto:contacto@futbolin.app">{c}</a>,
};

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal.terminos" });
  return {
    title: t("metaTitle"),
    alternates: {
      canonical: locale === "en" ? URL_EN : URL_ES,
      languages: { es: URL_ES, en: URL_EN, "x-default": URL_ES },
    },
  };
}

export default async function TerminosYLegal({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "legal.terminos" });
  const ts = await getTranslations({ locale, namespace: "legal.shared" });
  const format = await getFormatter({ locale });

  return (
    <>
      <main
        id="top"
        className="min-h-screen bg-neutral-950 text-neutral-50 py-8"
      >
        <section className="mx-auto w-full max-w-4xl px-4 py-10">
          {locale !== "es" && (
            <p
              role="note"
              className="mb-8 rounded-xl border border-amber-500/50 bg-amber-500/10 p-4 text-sm font-medium text-amber-200"
            >
              {ts.rich("courtesyNotice", {
                link: (c) => (
                  <Link href="/terminos" locale="es" className="underline hover:text-accent">
                    {c}
                  </Link>
                ),
              })}
            </p>
          )}

          <header className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              {t("title")}
            </h1>
            <p className="mt-2 text-sm text-neutral-400">
              {ts("updated", { date: format.dateTime(UPDATED_AT, { dateStyle: "long" }) })}
            </p>
          </header>

          {/* TOC */}
          <nav
            aria-label={ts("tocLabel")}
            className="mb-8 rounded-xl border border-neutral-800 bg-neutral-900/40 p-4"
          >
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-300">
              {ts("tocTitle")}
            </h2>
            <ul className="mt-3 grid gap-2 text-neutral-300 text-sm md:grid-cols-2">
              {SECCIONES.map(([id, key]) => (
                <li key={id}>
                  <a className="hover:text-accent" href={`#${id}`}>
                    {key === "contenido" ? t("contenido.tocTitle") : t(`${key}.title`)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <article className="prose prose-invert max-w-none prose-p:leading-relaxed prose-li:leading-relaxed">
            <section id="descripcion" className="scroll-mt-20">
              <h2 className="text-lg text-primary mt-3">{t("descripcion.title")}</h2>
              <p>{t.rich("descripcion.p1", rich)}</p>
            </section>

            <section id="cuenta" className="scroll-mt-20">
              <h2 className="text-lg text-primary mt-3">{t("cuenta.title")}</h2>
              <ul>
                <li>{t("cuenta.li1")}</li>
                <li>{t("cuenta.li2")}</li>
                <li>{t("cuenta.li3")}</li>
                <li>{t("cuenta.li4")}</li>
                <li>{t("cuenta.li5")}</li>
              </ul>
            </section>

            <section id="uso-aceptable" className="scroll-mt-20">
              <h2 className="text-lg text-primary mt-3">{t("usoAceptable.title")}</h2>
              <ul>
                <li>{t("usoAceptable.li1")}</li>
                <li>{t("usoAceptable.li2")}</li>
                <li>{t("usoAceptable.li3")}</li>
                <li>{t("usoAceptable.li4")}</li>
              </ul>
            </section>

            <section id="contenido" className="scroll-mt-20">
              <h2 className="text-lg text-primary mt-3">{t("contenido.title")}</h2>
              <p>{t("contenido.p1")}</p>
              <p>{t("contenido.p2")}</p>
              <p>{t("contenido.p3")}</p>
            </section>

            <section id="partidas" className="scroll-mt-20">
              <h2 className="text-lg text-primary mt-3">{t("partidas.title")}</h2>
              <p>{t.rich("partidas.p1", rich)}</p>
              <p>{t.rich("partidas.p2", rich)}</p>
              <p>{t.rich("partidas.p3", rich)}</p>
              <ul>
                <li>{t("partidas.li1")}</li>
                <li>{t("partidas.li2")}</li>
                <li>{t("partidas.li3")}</li>
              </ul>
              <p>{t.rich("partidas.p4", rich)}</p>
              <ul>
                <li>{t("partidas.li4")}</li>
                <li>{t("partidas.li5")}</li>
                <li>{t("partidas.li6")}</li>
                <li>{t("partidas.li7")}</li>
                <li>{t("partidas.li8")}</li>
                <li>{t("partidas.li9")}</li>
              </ul>
              <p>{t.rich("partidas.p5", rich)}</p>
              <p>{t("partidas.p6")}</p>
              <p>{t.rich("partidas.p7", rich)}</p>
            </section>

            <section id="ranking" className="scroll-mt-20">
              <h2 className="text-lg text-primary mt-3">{t("ranking.title")}</h2>
              <p>{t.rich("ranking.p1", rich)}</p>
            </section>

            <section id="propiedad" className="scroll-mt-20">
              <h2 className="text-lg text-primary mt-3">{t("propiedad.title")}</h2>
              <p>{t("propiedad.p1")}</p>
              <p>{t.rich("propiedad.p2", rich)}</p>
              <ul>
                <li>{t("propiedad.li1")}</li>
                <li>{t("propiedad.li2")}</li>
                <li>{t("propiedad.li3")}</li>
                <li>{t("propiedad.li4")}</li>
              </ul>
            </section>

            <section id="servicios-terceros" className="scroll-mt-20">
              <h2 className="text-lg text-primary mt-3">{t("serviciosTerceros.title")}</h2>
              <p>{t("serviciosTerceros.p1")}</p>
            </section>

            <section id="disponibilidad" className="scroll-mt-20">
              <h2 className="text-lg text-primary mt-3">{t("disponibilidad.title")}</h2>
              <p>{t("disponibilidad.p1")}</p>
            </section>

            <section id="responsabilidad" className="scroll-mt-20">
              <h2 className="text-lg text-primary mt-3">{t("responsabilidad.title")}</h2>
              <p>{t("responsabilidad.p1")}</p>
              <p>{t("responsabilidad.p2")}</p>
            </section>

            <section id="terminacion" className="scroll-mt-20">
              <h2 className="text-lg text-primary mt-3">{t("terminacion.title")}</h2>
              <p>{t("terminacion.p1")}</p>
            </section>

            <section id="jurisdiccion" className="scroll-mt-20">
              <h2 className="text-lg text-primary mt-3">{t("jurisdiccion.title")}</h2>
              <p>{t("jurisdiccion.p1")}</p>
            </section>

            <section id="contacto" className="scroll-mt-20">
              <h2 className="text-lg text-primary mt-3">{t("contacto.title")}</h2>
              <p>{t.rich("contacto.p1", rich)}</p>
            </section>
          </article>

          <div className="mt-10">
            <a href="#top" className="text-sm text-accent hover:underline">
              {ts("backToTop")}
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
