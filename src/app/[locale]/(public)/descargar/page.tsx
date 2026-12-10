"use client";

import { Footer } from "@/src/features/landing/components/footer";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/src/i18n/navigation";

export default function DescargaPage() {
  const t = useTranslations("legal.descargar");
  return (
    <>
      <main className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center justify-center px-6 py-8 md:py-20">
        {/* Hero Section */}
        <section className="text-center max-w-7xl flex flex-col md:flex-row gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl md:text-5xl font-bold text-accent text-left">
              {t("title")}
            </h1>

            <p className="text-neutral-400 leading-relaxed text-left">
              {t.rich("intro", {
                store: (c) => <span className="text-accent font-semibold">{c}</span>,
              })}
            </p>

            {/* Botones de tiendas */}
            <div className="flex flex-col sm:flex-row items-center gap-6 mt-8">
              <button
                disabled
                className="flex items-center gap-3 px-4 py-2 text-sm rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-500 cursor-not-allowed"
              >
                <span>{t("googlePlay")}</span>
              </button>

              <button
                disabled
                className="flex items-center gap-3 px-4 py-2 text-sm rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-500 cursor-not-allowed"
              >
                <span>{t("appStore")}</span>
              </button>
            </div>

            {/* Mensaje inferior */}
            <div className="mt-10 flex items-center gap-3 text-neutral-500 text-sm">
              <FontAwesomeIcon icon={faSpinner} spin className="text-accent" />
              <p>{t("pronto")}</p>
            </div>
          </div>
          <div className="relative w-full max-w-xl">
            <div className="absolute inset-0 blur-3xl bg-accent/10 rounded-full" />
            <Image
              src="https://futbolin.app/GraficoDeFunciones.png"
              alt={t("imageAlt")}
              width={400}
              height={400}
              className="relative z-10 rounded-3xl shadow-lg border border-neutral-800 w-full"
            />
          </div>
        </section>

        {/* Enlace de vuelta */}
        <Link
          href="/"
          className="mt-10 text-accent hover:underline underline-offset-4 text-sm"
        >
          {t("volver")}
        </Link>
      </main>
      <Footer />
    </>
  );
}
