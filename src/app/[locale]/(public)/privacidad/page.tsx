import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";

import { Footer } from "@/src/features/landing/components/footer";
import { Link } from "@/src/i18n/navigation";
import type { Locale } from "@/src/i18n/routing";

// Mediodía UTC: el día no cambia al formatear en Europe/Madrid.
const UPDATED_AT = new Date("2026-12-11T12:00:00Z");

const URL_ES = "https://futbolin.app/privacidad";
const URL_EN = "https://futbolin.app/en/privacidad";

// [ancla, clave de mensajes] en el orden del índice.
const SECCIONES = [
  ["responsable", "responsable"],
  ["datos-que-tratamos", "datos"],
  ["fines-y-base-legal", "fines"],
  ["donde-se-guardan", "donde"],
  ["transferencias", "transferencias"],
  ["plazos", "plazos"],
  ["derechos", "derechos"],
  ["menores", "menores"],
  ["seguridad", "seguridad"],
  ["cookies", "cookies"],
  ["analitica", "analitica"],
  ["cambios", "cambios"],
  ["contacto", "contacto"],
] as const;

const rich = {
  strong: (c: ReactNode) => <strong>{c}</strong>,
  mail: (c: ReactNode) => <a href="mailto:contacto@futbolin.app">{c}</a>,
};

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal.privacidad" });
  return {
    title: t("metaTitle"),
    alternates: {
      canonical: locale === "en" ? URL_EN : URL_ES,
      languages: { es: URL_ES, en: URL_EN, "x-default": URL_ES },
    },
  };
}

export default async function PrivacidadYCookies({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "legal.privacidad" });
  const ts = await getTranslations({ locale, namespace: "legal.shared" });
  const format = await getFormatter({ locale });

  return (
    <>
    <main id="top" className="min-h-screen bg-neutral-950 text-neutral-50 py-8">
      <section className="mx-auto w-full max-w-4xl px-4 py-10">
        {locale !== "es" && (
          <p
            role="note"
            className="mb-8 rounded-xl border border-amber-500/50 bg-amber-500/10 p-4 text-sm font-medium text-amber-200"
          >
            {ts.rich("courtesyNotice", {
              link: (c) => (
                <Link href="/privacidad" locale="es" className="underline hover:text-accent">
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
              <li key={id}><a className="hover:text-accent" href={`#${id}`}>{t(`${key}.title`)}</a></li>
            ))}
          </ul>
        </nav>

        <article className="prose prose-invert max-w-none prose-p:leading-relaxed prose-li:leading-relaxed">
          <section id="responsable" className="scroll-mt-20">
            <h2 className="text-lg mt-3 text-primary">{t("responsable.title")}</h2>
            <p>{t.rich("responsable.p1", rich)}</p>
            <p>{t.rich("responsable.p2", rich)}</p>
          </section>

          <section id="datos-que-tratamos" className="scroll-mt-20">
            <h2 className="text-lg mt-3 text-primary">{t("datos.title")}</h2>
            <ul>
              <li>{t.rich("datos.li1", rich)}</li>
              <li>{t.rich("datos.li2", rich)}</li>
              <li>{t.rich("datos.li3", rich)}</li>
              <li>{t.rich("datos.li4", rich)}</li>
              <li>{t.rich("datos.li5", rich)}</li>
              <li>{t.rich("datos.li6", rich)}</li>
              <li>{t.rich("datos.li7", rich)}</li>
              <li>{t.rich("datos.li8", rich)}</li>
              <li>{t.rich("datos.li9", rich)}</li>
            </ul>
          </section>

          <section id="fines-y-base-legal" className="scroll-mt-20">
            <h2 className="text-lg mt-3 text-primary">{t("fines.title")}</h2>
            <ul>
              <li>{t.rich("fines.li1", rich)}</li>
              <li>{t.rich("fines.li2", rich)}</li>
              <li>{t.rich("fines.li3", rich)}</li>
              <li>{t.rich("fines.li4", rich)}</li>
              <li>{t.rich("fines.li5", rich)}</li>
              <li>{t.rich("fines.li6", rich)}</li>
              <li>{t.rich("fines.li7", rich)}</li>
            </ul>
            <p>{t("fines.p1")}</p>
          </section>

          <section id="donde-se-guardan" className="scroll-mt-20">
            <h2 className="text-lg mt-3 text-primary">{t("donde.title")}</h2>
            <ul>
              <li>{t.rich("donde.li1", rich)}</li>
              <li>{t.rich("donde.li2", rich)}</li>
              <li>{t.rich("donde.li3", rich)}</li>
              <li>{t.rich("donde.li4", rich)}</li>
              <li>{t.rich("donde.li5", rich)}</li>
              <li>{t.rich("donde.li6", rich)}</li>
              <li>{t.rich("donde.li7", rich)}</li>
              <li>{t.rich("donde.li8", rich)}</li>
            </ul>
            <p>{t("donde.p1")}</p>
          </section>

          <section id="transferencias" className="scroll-mt-20">
            <h2 className="text-lg mt-3 text-primary">{t("transferencias.title")}</h2>
            <p>{t("transferencias.p1")}</p>
          </section>

          <section id="plazos" className="scroll-mt-20">
            <h2 className="text-lg mt-3 text-primary">{t("plazos.title")}</h2>
            <ul>
              <li>{t("plazos.li1")}</li>
              <li>{t("plazos.li2")}</li>
              <li>{t("plazos.li3")}</li>
              <li>{t("plazos.li4")}</li>
              <li>{t("plazos.li5")}</li>
              <li>{t("plazos.li6")}</li>
              <li>{t("plazos.li7")}</li>
            </ul>
          </section>

          <section id="derechos" className="scroll-mt-20">
            <h2 className="text-lg mt-3 text-primary">{t("derechos.title")}</h2>
            <p>{t("derechos.p1")}</p>
            <ul>
              <li>{t.rich("derechos.li1", rich)}</li>
              <li>{t.rich("derechos.li2", rich)}</li>
              <li>{t.rich("derechos.li3", rich)}</li>
            </ul>
            <p>{t("derechos.p3")}</p>
            <p>{t("derechos.p2")}</p>
          </section>

          <section id="menores" className="scroll-mt-20">
            <h2 className="text-lg mt-3 text-primary">{t("menores.title")}</h2>
            <p>{t.rich("menores.p1", rich)}</p>
            <p>{t.rich("menores.p2", rich)}</p>
            <p>{t("menores.p3")}</p>
          </section>

          <section id="seguridad" className="scroll-mt-20">
            <h2 className="text-lg mt-3 text-primary">{t("seguridad.title")}</h2>
            <p>{t("seguridad.p1")}</p>
          </section>

          <section id="cookies" className="scroll-mt-20">
            <h2 className="text-lg mt-3 text-primary">{t("cookies.title")}</h2>
            <p>{t.rich("cookies.p1", rich)}</p>
            <p>{t.rich("cookies.p2", rich)}</p>
          </section>

          <section id="analitica" className="scroll-mt-20">
            <h2 className="text-lg mt-3 text-primary">{t("analitica.title")}</h2>
            <p>{t.rich("analitica.p1", rich)}</p>
          </section>

          <section id="cambios" className="scroll-mt-20">
            <h2 className="text-lg mt-3 text-primary">{t("cambios.title")}</h2>
            <p>{t("cambios.p1")}</p>
          </section>

          <section id="contacto" className="scroll-mt-20">
            <h2 className="text-lg mt-3 text-primary">{t("contacto.title")}</h2>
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
