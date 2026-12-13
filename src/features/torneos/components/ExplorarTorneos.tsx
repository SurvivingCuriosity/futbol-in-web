"use client";

import { Footer } from "@/src/features/landing/components/footer";
import { queryClient } from "@/src/shared/client/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Link } from "@/src/i18n/navigation";
import { Instagram } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useTorneosPublicos } from "../hooks/useTorneo";
import { ListaTorneos } from "./ListaTorneos";

const pasos = ["crear", "apuntar", "jugar", "seguir"] as const;

function Abiertos() {
  const t = useTranslations("torneos.explorar");
  const { data, isLoading, error } = useTorneosPublicos();
  if (isLoading) return <p role="status" className="p-8 text-center text-muted-foreground">{t("cargando")}</p>;
  if (error || !data) return <p role="alert" className="p-8 text-center text-muted-foreground">{t("error")}</p>;
  return <ListaTorneos torneos={data} />;
}

const FONDO = "/fondos/torneos.jpg";
const INSTAGRAM = "https://www.instagram.com/futbolinapp/";

/** Página pública de torneos, con forma de portada: titular, abiertos, cómo funcionan y llamada final */
export function ExplorarTorneos() {
  const t = useTranslations("torneos.explorar");
  const acento = { accent: (c: React.ReactNode) => <span className="text-accent">{c}</span> };
  const boton = "flex h-14 items-center justify-center rounded-xl px-8 text-lg font-semibold";
  return (
    <QueryClientProvider client={queryClient}>
      <main className="torneos min-h-screen bg-neutral-950 text-neutral-50">
        <section className="relative flex min-h-[90svh] items-start overflow-hidden">
          <div className="absolute inset-0">
            <Image src={FONDO} alt={t("imagenAlt")} fill priority sizes="100vw" className="object-cover object-bottom opacity-60" />
            {/* El velo naranja y el degradado dejan el texto legible sobre cualquier foto */}
            <div className="absolute inset-0 bg-accent/10 mix-blend-color" />
            <div className="absolute inset-0 bg-linear-to-b from-background/80 via-background/30 to-background" />
          </div>
          {/* La foto es simétrica y tiene la mesa abajo: el texto va centrado y arriba */}
          <div className="relative container mx-auto flex flex-col items-center px-4 pt-16 pb-24 text-center md:pt-28">
            <p className="mb-6 inline-flex rounded-full border border-accent/30 bg-accent/10 px-4 py-2 text-sm font-medium text-accent">
              {t("etiqueta")}
            </p>
            <h1 className="max-w-5xl text-5xl font-bold leading-tight text-balance md:text-7xl">{t.rich("titulo", acento)}</h1>
            <p className="mt-6 max-w-2xl text-xl text-neutral-300 text-pretty">{t("subtitulo")}</p>
            <div className="mt-10 flex w-full flex-col justify-center gap-4 sm:w-auto sm:flex-row">
              <a href="#abiertos" className={`${boton} bg-accent text-accent-foreground hover:bg-accent/90`}>
                {t("verAbiertos")}
              </a>
              <a href="#como-funcionan" className={`${boton} border-2 border-accent text-accent hover:bg-accent/10`}>
                {t("comoFuncionan")}
              </a>
            </div>
          </div>
        </section>

        <section id="abiertos" className="container mx-auto scroll-mt-24 px-4 py-20">
          <h2 className="mb-4 text-3xl font-bold text-balance md:text-4xl">{t.rich("abiertosTitulo", acento)}</h2>
          <p className="mb-10 text-xl text-muted-foreground">{t("abiertosSubtitulo")}</p>
          <Abiertos />
        </section>

        <section id="como-funcionan" className="scroll-mt-16 border-y border-accent/20 bg-accent/5 py-20">
          <div className="container mx-auto px-4">
            <h2 className="mb-4 text-3xl font-bold text-balance md:text-4xl">{t.rich("comoTitulo", acento)}</h2>
            <p className="mb-12 text-xl text-muted-foreground">{t("comoSubtitulo")}</p>
            <ol className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {pasos.map((paso, i) => (
                <li key={paso} className="space-y-4">
                  <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-accent/30 bg-accent/10">
                    <span className="text-2xl font-bold text-accent">0{i + 1}</span>
                  </div>
                  <h3 className="text-xl font-semibold">{t(`${paso}Titulo`)}</h3>
                  <p className="leading-relaxed text-muted-foreground">{t(`${paso}Texto`)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="container mx-auto px-4 py-24">
          <div className="rounded-3xl bg-linear-to-br from-accent/25 via-accent/10 to-transparent px-8 py-20 text-center md:px-16">
            <h2 className="mx-auto max-w-3xl text-4xl font-bold leading-tight text-balance md:text-5xl">
              {t.rich("ctaTitulo", acento)}
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-xl text-muted-foreground text-pretty">{t("ctaTexto")}</p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a href={INSTAGRAM} target="_blank" rel="noreferrer" className={`${boton} gap-2 bg-accent text-accent-foreground hover:bg-accent/90`}>
                <Instagram aria-hidden="true" className="h-5 w-5" />
                {t("ctaBoton")}
              </a>
              <Link href="/descargar" className={`${boton} border-2 border-neutral-700 text-neutral-200 hover:bg-neutral-800`}>
                {t("ctaApp")}
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </QueryClientProvider>
  );
}
