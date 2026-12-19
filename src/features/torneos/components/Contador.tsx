import { Minus, Plus } from "lucide-react";

type ContadorProps = {
  nombre: string;
  /** Texto tras el número: con él se lee como una frase ("Gana el que llegue a 7 goles") y no como etiqueta y valor */
  despues?: string;
  valor: number;
  min: number;
  max: number;
  menos: string;
  mas: string;
  onChange: (valor: number) => void;
};

/** Número con botones de menos y más: más cómodo con el dedo que un campo numérico */
export function Contador({ nombre, despues, valor, min, max, menos, mas, onChange }: ContadorProps) {
  const boton =
    "flex size-11 items-center justify-center rounded-xl border border-neutral-700 bg-neutral-900 cursor-pointer hover:bg-neutral-800 disabled:cursor-default disabled:opacity-30";
  return (
    <div className={despues ? "flex flex-wrap items-center gap-3 py-2" : "flex items-center justify-between gap-4 py-2"}>
      <span className="text-neutral-200">{nombre}</span>
      <div className="flex items-center gap-3">
        <button type="button" className={boton} aria-label={menos} disabled={valor <= min} onClick={() => onChange(valor - 1)}>
          <Minus aria-hidden="true" size={18} />
        </button>
        <output className="w-8 text-center text-xl font-bold tabular-nums">{valor}</output>
        <button type="button" className={boton} aria-label={mas} disabled={valor >= max} onClick={() => onChange(valor + 1)}>
          <Plus aria-hidden="true" size={18} />
        </button>
      </div>
      {despues && <span className="text-neutral-200">{despues}</span>}
    </div>
  );
}
