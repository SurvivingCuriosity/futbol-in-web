import { Metadata } from "next";

// La página es un componente cliente: los metadatos van en este layout.
export const metadata: Metadata = {
  title: "Contacto",
  description: "Escríbenos: dudas, colaboraciones, bares que quieren aparecer o cualquier cosa sobre Futbolin.app.",
  alternates: { canonical: "https://futbolin.app/contacto" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
