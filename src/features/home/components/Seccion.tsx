import { useId } from "react";

/** Un bloque de inicio: título, a la derecha un enlace si lo hay, y debajo su contenido */
export const Seccion = ({ titulo, enlace, children }: { titulo: string; enlace?: React.ReactNode; children: React.ReactNode }) => {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={id} className="text-xl font-bold text-white @3xl:text-2xl">
          {titulo}
        </h2>
        {enlace}
      </div>
      {children}
    </section>
  );
};

/** Lo que se dice cuando no hay tarjetas que enseñar: qué pasa y, si se puede, qué hacer */
export const Aviso = ({ titulo, texto, accion }: { titulo?: string; texto: string; accion?: React.ReactNode }) => (
  <div className="flex flex-col items-start gap-1 rounded-2xl border border-dashed border-neutral-800 bg-neutral-950/60 p-5 @xl:p-6">
    {titulo && <p className="font-semibold text-neutral-100">{titulo}</p>}
    <p className="max-w-prose text-sm text-neutral-400">{texto}</p>
    {accion && <div className="mt-3">{accion}</div>}
  </div>
);
