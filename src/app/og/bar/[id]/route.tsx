import { findBar, getBares } from "@/src/features/bares/bares";
import { tarjetaOg, traductorOg } from "@/src/features/og/tarjetaOg";
import { etiquetaEnum } from "@/src/i18n/enums";
import { logosFutbolines } from "@/src/shared/components/LogoFutbolin";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const bar = findBar(await getBares(), (await params).id);
  if (!bar) return new Response("Not found", { status: 404 });

  const { t, locale } = traductorOg(request);
  const marcas = [...new Set(bar.futbolines.map((f) => etiquetaEnum(f.tipoFutbolin, locale)))].join(" · ");
  return tarjetaOg({
    etiqueta: t("barEtiqueta", { municipio: bar.municipio }),
    titulo: bar.nombre,
    subtitulo: t("barSubtitulo", { count: bar.futbolines.length, marcas }),
    pie: t("pie"),
    logoDerecha: logosFutbolines[bar.futbolines[0].tipoFutbolin],
  });
}
