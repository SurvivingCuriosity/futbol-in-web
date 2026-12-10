import { readFile } from "fs/promises";
import en from "@/messages/en";
import es from "@/messages/es";
import { createTranslator } from "next-intl";
import { ImageResponse } from "next/og";
import path from "path";

// Imagen 1200x630 para compartir (WhatsApp, X, etc.). Diseño plano a propósito: el PNG pesa poco
// y WhatsApp no muestra previsualizaciones con imágenes pesadas.
const png = async (publicPath: string) => {
  try {
    const buf = await readFile(path.join(process.cwd(), "public", publicPath));
    return `data:image/png;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
};

// Estas rutas están fuera de [locale]: el idioma llega en ?lang=en (español por defecto).
export const traductorOg = (request: Request) => {
  const locale = new URL(request.url).searchParams.get("lang") === "en" ? "en" : "es";
  return { locale, t: createTranslator({ locale, messages: locale === "en" ? en : es, namespace: "seo.og" }) };
};

export async function tarjetaOg({
  etiqueta,
  titulo,
  subtitulo,
  pie,
  logoDerecha,
}: {
  etiqueta: string;
  titulo: string;
  subtitulo: string;
  pie: string;
  logoDerecha?: string; // ruta dentro de /public (PNG)
}) {
  const [logo, derecha] = await Promise.all([
    png("favicon/icon-192x192.png"),
    logoDerecha ? png(logoDerecha) : null,
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          color: "#fafafa",
          backgroundColor: "#0a0a0a",
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(110,213,89,0.35), transparent 55%), radial-gradient(circle at 0% 100%, rgba(110,213,89,0.15), transparent 45%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: derecha ? 800 : 1070 }}>
            <div style={{ display: "flex", fontSize: 30, letterSpacing: 4, color: "#6ed559" }}>{etiqueta.toUpperCase()}</div>
            <div style={{ display: "flex", fontSize: titulo.length > 28 ? 68 : 92, lineHeight: 1.05, marginTop: 16 }}>{titulo}</div>
            <div style={{ display: "flex", fontSize: 34, marginTop: 28, color: "#d4d4d4" }}>{subtitulo}</div>
          </div>
          {derecha && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 230,
                height: 230,
                borderRadius: 115,
                backgroundColor: "#171717",
                border: "3px solid #6ed559",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
              <img src={derecha} width={150} height={150} style={{ objectFit: "contain" }} />
            </div>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          {logo && <img src={logo} width={64} height={64} style={{ borderRadius: 14 }} />}
          <div style={{ display: "flex", fontSize: 36, marginLeft: 20 }}>futbolin.app</div>
          <div style={{ display: "flex", fontSize: 28, marginLeft: 24, color: "#a3a3a3" }}>{pie}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400" },
    }
  );
}
