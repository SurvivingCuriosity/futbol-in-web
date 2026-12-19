import { Paletas } from "@/src/features/paletas/Paletas";
import { notFound } from "next/navigation";

// Herramienta de diseño para elegir los colores de la v2: no existe en producción.
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Paletas />;
}
