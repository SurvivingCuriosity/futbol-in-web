import { useTranslations } from "next-intl";
import Image from "next/image";

export const BOTON = "flex h-14 items-center justify-center rounded-xl px-8 text-lg font-semibold";
export const acento = { accent: (c: React.ReactNode) => <span className="text-accent">{c}</span> };

type Props = { titulo: React.ReactNode; subtitulo: string; children: React.ReactNode };

/** Portada con la foto de torneos: la comparten la página de jugadores y la de organizadores */
export function HeroTorneos({ titulo, subtitulo, children }: Props) {
  const t = useTranslations("torneos.explorar");
  return (
    <section className="relative flex min-h-[90svh] items-start overflow-hidden">
      <div className="absolute inset-0">
        <Image src="/fondos/torneos.jpg" alt={t("imagenAlt")} fill priority sizes="100vw" className="object-cover object-bottom opacity-60" />
        {/* El velo morado y el degradado dejan el texto legible sobre cualquier foto */}
        <div className="absolute inset-0 bg-accent/10 mix-blend-color" />
        <div className="absolute inset-0 bg-linear-to-b from-background/80 via-background/30 to-background" />
      </div>
      {/* La foto es simétrica y tiene la mesa abajo: el texto va centrado y arriba */}
      <div className="relative container mx-auto flex flex-col items-center px-4 pt-16 pb-24 text-center md:pt-28">
        <p className="mb-6 inline-flex rounded-full border border-accent/30 bg-accent/10 px-4 py-2 text-sm font-medium text-accent">
          {t("etiqueta")}
        </p>
        <h1 className="max-w-5xl text-5xl font-bold leading-tight text-balance md:text-7xl">{titulo}</h1>
        <p className="mt-6 max-w-2xl text-xl text-neutral-300 text-pretty">{subtitulo}</p>
        <div className="mt-10 flex w-full flex-col justify-center gap-4 sm:w-auto sm:flex-row">{children}</div>
      </div>
    </section>
  );
}
