import { findBar, getBares } from "@/src/features/bares/bares";
import { tarjetaOg } from "@/src/features/og/tarjetaOg";
import { logosFutbolines } from "@/src/shared/components/LogoFutbolin";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const bar = findBar(await getBares(), (await params).id);
  if (!bar) return new Response("Not found", { status: 404 });

  const n = bar.futbolines.length;
  const marcas = [...new Set(bar.futbolines.map((f) => f.tipoFutbolin))].join(" · ");
  return tarjetaOg({
    etiqueta: `Futbolín en ${bar.municipio}`,
    titulo: bar.nombre,
    subtitulo: `${n} ${n === 1 ? "futbolín" : "futbolines"} · ${marcas}`,
    logoDerecha: logosFutbolines[bar.futbolines[0].tipoFutbolin],
  });
}
