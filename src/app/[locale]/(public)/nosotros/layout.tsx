import { Metadata } from "next";

// La página es un componente cliente: los metadatos van en este layout.
export const metadata: Metadata = {
  title: "Sobre nosotros",
  description: "Quiénes estamos detrás de Futbolin.app, el mapa colaborativo de futbolines de España, y por qué lo hacemos.",
  alternates: { canonical: "https://futbolin.app/nosotros" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
