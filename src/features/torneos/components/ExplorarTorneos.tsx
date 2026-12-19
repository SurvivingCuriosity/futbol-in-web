"use client";

import { Footer } from "@/src/features/landing/components/footer";
import { Link } from "@/src/i18n/navigation";
import { queryClient } from "@/src/shared/client/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { acento, BOTON, HeroTorneos } from "./HeroTorneos";
import { TorneosAbiertos } from "./TorneosAbiertos";

/** Página pública de torneos para quien juega: titular y abiertos. Quien organiza tiene /torneos/organizar */
export function ExplorarTorneos() {
  const t = useTranslations("torneos.explorar");
  return (
    <QueryClientProvider client={queryClient}>
      <main className="torneos min-h-screen bg-neutral-950 text-neutral-50">
        <HeroTorneos titulo={t.rich("titulo", acento)} subtitulo={t("subtitulo")}>
          <a href="#abiertos" className={`${BOTON} bg-accent text-accent-foreground hover:bg-accent/90`}>
            {t("verAbiertos")}
          </a>
          <Link href="/torneos/organizar" className={`${BOTON} border-2 border-accent bg-black/40 text-accent hover:bg-black/60`}>
            {t("quieroOrganizar")}
          </Link>
        </HeroTorneos>

        <section id="abiertos" className="container mx-auto scroll-mt-24 px-4 py-20">
          <h2 className="mb-4 text-3xl font-bold text-balance md:text-4xl">{t.rich("abiertosTitulo", acento)}</h2>
          <p className="mb-10 text-xl text-muted-foreground">{t("abiertosSubtitulo")}</p>
          <TorneosAbiertos />
        </section>
      </main>
      <Footer />
    </QueryClientProvider>
  );
}
