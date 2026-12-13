"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { pedir } from "@/src/features/torneos/hooks/useTorneo";
import { cn } from "@/src/shared/utils/cn";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";

/** Espera tras la última tecla antes de preguntar a la API */
const ESPERA_MS = 250;
const MIN_LETRAS = 2;

type Props<T> = {
  etiqueta: string;
  placeholder?: string;
  /** Nombre de la consulta, para no mezclar resultados de buscadores distintos */
  clave: string;
  /** Ruta de la API que devuelve las coincidencias de un texto */
  ruta: (texto: string) => string;
  idDe: (opcion: T) => string;
  pintar: (opcion: T) => React.ReactNode;
  onElegir: (opcion: T) => void;
  /** Qué decir si nadie coincide; sin él no se dice nada (el texto libre también vale) */
  sinResultados?: string;
  /** Texto controlado desde fuera, cuando lo escrito sirve aunque no se elija nada */
  texto?: string;
  onTexto?: (texto: string) => void;
  inputRef?: React.Ref<HTMLInputElement>;
};

/**
 * Campo que busca en la API mientras se escribe y enseña las coincidencias en
 * un desplegable bajo él. Se elige con el ratón o con flechas y Enter.
 */
export function Buscador<T>({ etiqueta, placeholder, clave, ruta, idDe, pintar, onElegir, sinResultados, texto: textoDeFuera, onTexto, inputRef }: Props<T>) {
  const t = useTranslations("equipos.buscador");
  const { token } = useAuth();
  const id = useId();
  const [textoPropio, setTextoPropio] = useState("");
  const texto = textoDeFuera ?? textoPropio;
  // Lo que de verdad se busca: el texto, con retraso para no preguntar en cada tecla
  const [consulta, setConsulta] = useState("");
  const [enfocado, setEnfocado] = useState(false);
  const [senalada, setSenalada] = useState(0);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);

  const escribir = (valor: string) => {
    setTextoPropio(valor);
    onTexto?.(valor);
    setSenalada(0);
    clearTimeout(espera.current);
    espera.current = setTimeout(() => setConsulta(valor.trim()), ESPERA_MS);
  };

  const limpio = texto.trim();
  const { data } = useQuery({
    queryKey: [clave, consulta],
    queryFn: () => pedir<T[]>(ruta(consulta), { token }),
    enabled: consulta.length >= MIN_LETRAS,
    staleTime: 30_000,
  });
  // Mientras lo buscado no sea lo escrito, los resultados son de otra búsqueda
  const opciones = consulta === limpio ? data : undefined;
  const abierto = enfocado && limpio.length >= MIN_LETRAS && (!!opciones?.length || !!sinResultados);
  const lista = `${id}-lista`;

  const elegir = (opcion: T) => {
    escribir("");
    setConsulta("");
    onElegir(opcion);
  };

  const tecla = (e: React.KeyboardEvent) => {
    if (!abierto || !opciones?.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setSenalada((n) => (n + (e.key === "ArrowDown" ? 1 : -1) + opciones.length) % opciones.length);
    }
    if (e.key === "Enter") {
      // Sin esto, Enter enviaría el formulario en el que esté el buscador
      e.preventDefault();
      elegir(opciones[senalada]);
    }
  };

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-300">{etiqueta}</label>
      <input
        id={id}
        ref={inputRef}
        // text y no search: el aspa de borrar que pone el navegador sale azul y fuera de estilo
        type="text"
        role="combobox"
        aria-expanded={abierto}
        aria-controls={lista}
        aria-autocomplete="list"
        aria-activedescendant={abierto && opciones?.length ? `${id}-${senalada}` : undefined}
        className="h-12 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 text-base text-neutral-50 placeholder:text-neutral-500 focus:border-accent focus:outline-none"
        placeholder={placeholder}
        maxLength={40}
        autoComplete="off"
        autoCapitalize="none"
        value={texto}
        onChange={(e) => escribir(e.target.value)}
        onKeyDown={tecla}
        onFocus={() => setEnfocado(true)}
        onBlur={() => setEnfocado(false)}
      />
      {abierto && (
        <ul id={lista} role="listbox" className="absolute inset-x-0 top-full z-10 mt-1 max-h-56 overflow-y-auto rounded-xl border border-neutral-700 bg-neutral-900 py-1 shadow-xl shadow-black/50">
          {opciones?.length ? (
            opciones.map((o, i) => (
              <li
                key={idDe(o)}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === senalada}
                className={cn("flex min-h-12 cursor-pointer items-center gap-3 px-3", i === senalada && "bg-accent/15")}
                // Sin perder el foco del campo: si no, el desplegable se cerraría antes del clic
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setSenalada(i)}
                onClick={() => elegir(o)}
              >
                {pintar(o)}
              </li>
            ))
          ) : (
            <li role="presentation" className="px-3 py-3 text-sm text-neutral-400">{opciones ? sinResultados : t("buscando")}</li>
          )}
        </ul>
      )}
    </div>
  );
}
