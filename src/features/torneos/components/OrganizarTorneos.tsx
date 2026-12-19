import { Footer } from "@/src/features/landing/components/footer";
import { TarjetasTorneos } from "@/src/features/landing/components/torneos";
import { Link } from "@/src/i18n/navigation";
import { Instagram } from "lucide-react";
import { useTranslations } from "next-intl";
import { acento, BOTON, HeroTorneos } from "./HeroTorneos";

const pasos = [
  { clave: "cuenta", href: "/app/register" },
  { clave: "personalizar", href: "/app/torneos/crear" },
  { clave: "listo" },
] as const;
const INSTAGRAM = "https://www.instagram.com/futbolinapp/";

/** Página pública para quien organiza: la promesa de la portada, cómo se monta un torneo y crear */
export function OrganizarTorneos() {
  const t = useTranslations("torneos.explorar");
  const p = useTranslations("torneos.portada");
  const crear = (
    <Link href="/app/torneos/crear" className={`${BOTON} bg-accent text-accent-foreground hover:bg-accent/90`}>
      {t("ctaCrear")}
    </Link>
  );
  return (
    <>
      <main className="torneos min-h-screen bg-neutral-950 text-neutral-50">
        <HeroTorneos titulo={p.rich("titulo", acento)} subtitulo={p("subtitulo")}>
          {crear}
          <Link href="/torneos" className={`${BOTON} border-2 border-accent bg-black/40 text-accent hover:bg-black/60`}>
            {t("verAbiertos")}
          </Link>
        </HeroTorneos>

        <section className="container mx-auto px-4 py-20">
          <TarjetasTorneos />
        </section>

        <section id="como-funcionan" className="scroll-mt-16 border-y border-accent/20 bg-accent/5 py-20">
          <div className="container mx-auto px-4">
            <h2 className="mb-4 text-3xl font-bold text-balance md:text-4xl">{t.rich("comoTitulo", acento)}</h2>
            <p className="mb-12 text-xl text-muted-foreground">{t("comoSubtitulo")}</p>
            <ol className="grid gap-8 md:grid-cols-3">
              {pasos.map((paso, i) => (
                <li key={paso.clave} className="space-y-4">
                  <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-accent/30 bg-accent/10">
                    <span className="text-2xl font-bold text-accent">0{i + 1}</span>
                  </div>
                  <h3 className="text-xl font-semibold">{t(`${paso.clave}Titulo`)}</h3>
                  <p className="leading-relaxed text-muted-foreground">
                    {t.rich(`${paso.clave}Texto`, {
                      enlace: (c) =>
                        "href" in paso ? (
                          <Link href={paso.href} className="font-semibold text-accent underline underline-offset-4">
                            {c}
                          </Link>
                        ) : (
                          c
                        ),
                    })}
                  </p>
                </li>
              ))}
            </ol>
            {/* Aquí acaba el recorrido: crear ya, o escribirnos si el torneo es grande */}
            <p className="mt-12 max-w-2xl text-lg text-muted-foreground text-pretty">{t("ctaTexto")}</p>
            <div className="mt-6 flex flex-col gap-4 sm:flex-row">
              {crear}
              <a href={INSTAGRAM} target="_blank" rel="noreferrer" className={`${BOTON} gap-2 border-2 border-neutral-700 text-neutral-200 hover:bg-neutral-800`}>
                <Instagram aria-hidden="true" className="h-5 w-5" />
                {t("ctaBoton")}
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
