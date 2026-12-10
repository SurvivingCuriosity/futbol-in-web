import { Metadata } from "next";

// La página es un componente cliente: los metadatos van en este layout.
export const metadata: Metadata = {
  title: "Descargar la app de futbolín para iOS y Android",
  description: "Descarga Futbolin.app: el mapa de futbolines de España en tu móvil. Encuentra bares con futbolín, añade mesas y reta a otros jugadores.",
  alternates: { canonical: "https://futbolin.app/descargar" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
