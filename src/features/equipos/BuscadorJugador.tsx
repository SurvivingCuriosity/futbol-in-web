"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Buscador } from "./Buscador";

export type Jugador = { id: string; nombre: string; imagen: string | null };

const Foto = ({ j }: { j: Jugador }) => (
  <Image src={j.imagen || "/default_user.svg"} alt="" width={64} height={64} className="size-8 shrink-0 rounded-full bg-neutral-800 object-cover" />
);

type Props = {
  etiqueta: string;
  elegido: Jugador | null;
  onElegir: (jugador: Jugador | null) => void;
  /**
   * Con texto controlado, lo escrito vale aunque no se elija a nadie (un jugador
   * sin cuenta): no se avisa de que nadie coincide.
   */
  texto?: string;
  onTexto?: (texto: string) => void;
  inputRef?: React.Ref<HTMLInputElement>;
};

/** Busca jugadores con cuenta por su nombre de usuario y deja elegir uno */
export function BuscadorJugador({ etiqueta, elegido, onElegir, texto, onTexto, inputRef }: Props) {
  const t = useTranslations("equipos.buscador");

  if (elegido) {
    return (
      <div>
        <p className="mb-1.5 block text-sm font-medium text-neutral-300">{etiqueta}</p>
        <div className="flex h-12 items-center gap-3 rounded-xl border border-accent bg-accent/10 pr-1 pl-3">
          <Foto j={elegido} />
          <span className="min-w-0 flex-1 truncate font-semibold">{elegido.nombre}</span>
          <button type="button" className="h-10 cursor-pointer rounded-lg px-3 text-sm font-semibold text-accent hover:bg-accent/10" onClick={() => onElegir(null)}>
            {t("cambiar")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <Buscador<Jugador>
      etiqueta={etiqueta}
      placeholder={onTexto ? undefined : t("placeholder")}
      clave="jugadores"
      ruta={(q) => `/equipos/jugadores?q=${encodeURIComponent(q)}`}
      idDe={(j) => j.id}
      pintar={(j) => (
        <>
          <Foto j={j} />
          <span className="truncate font-semibold">{j.nombre}</span>
        </>
      )}
      onElegir={onElegir}
      sinResultados={onTexto ? undefined : t("sinResultados")}
      texto={texto}
      onTexto={onTexto}
      inputRef={inputRef}
    />
  );
}
