import { findLocalidad, getLocalidades } from "@/src/features/ciudades/localidades";
import { tarjetaOg } from "@/src/features/og/tarjetaOg";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const ciudad = findLocalidad(await getLocalidades(), (await params).slug);
  if (!ciudad) return new Response("Not found", { status: 404 });

  const n = ciudad.futbolines.length;
  return tarjetaOg({
    etiqueta: "Futbolines en",
    titulo: ciudad.name,
    subtitulo: `${n} ${n === 1 ? "futbolín" : "futbolines"} en bares y locales${ciudad.tipo === "municipio" ? ` · ${ciudad.provincia}` : ""}`,
  });
}
