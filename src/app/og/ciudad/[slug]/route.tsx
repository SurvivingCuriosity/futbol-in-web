import { findLocalidad, getLocalidades } from "@/src/features/ciudades/localidades";
import { tarjetaOg, traductorOg } from "@/src/features/og/tarjetaOg";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const ciudad = findLocalidad(await getLocalidades(), (await params).slug);
  if (!ciudad) return new Response("Not found", { status: 404 });

  const { t } = traductorOg(request);
  return tarjetaOg({
    etiqueta: t("ciudadEtiqueta"),
    titulo: ciudad.name,
    subtitulo: t("ciudadSubtitulo", {
      count: ciudad.futbolines.length,
      provincia: ciudad.tipo === "municipio" ? ` · ${ciudad.provincia}` : "",
    }),
    pie: t("pie"),
  });
}
