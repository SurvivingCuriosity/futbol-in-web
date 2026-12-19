"use client";

import { Switch } from "@/src/shared/components/ui/switch";
import { cn } from "@/src/shared/utils/cn";
import { DoorOpen, KeyRound, LucideIcon, QrCode, UserCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { ModoInscripcion, TorneoDTO } from "../types";
import { alternarModo, modoValido } from "./formulario";

/** Lo que se le puede pedir a quien se apunta; se combinan como se quiera */
const REQUISITOS: { modo: ModoInscripcion; nombre: "conQr" | "conContrasena" | "aprobacion"; Icono: LucideIcon }[] = [
  { modo: "qr", nombre: "conQr", Icono: QrCode },
  { modo: "contrasena", nombre: "conContrasena", Icono: KeyRound },
  { modo: "aprobacion", nombre: "aprobacion", Icono: UserCheck },
];

/** La frase que cuenta en claro cómo se apunta la gente con esas formas, p. ej. `asi_qr_aprobacion` */
export const claveResumen = (modos: ModoInscripcion[]) => `asi_${modos.join("_")}` as "asi_qr";

type Props = {
  visibilidad: TorneoDTO["visibilidad"];
  modos: ModoInscripcion[];
  onModos: (modos: ModoInscripcion[]) => void;
  /** Lo que va justo debajo de "Con una contraseña" cuando está encendida: el campo para escribirla */
  contrasena?: React.ReactNode;
};

/**
 * Cómo se apunta la gente: un interruptor por cada cosa que se le puede pedir
 * (se combinan), otro para no pedir nada, y una frase que dice qué va a pasar.
 * Con todo apagado solo apunta quien organiza, que puede hacerlo siempre.
 */
export function CamposInscripcion({ visibilidad, modos, onModos, contrasena }: Props) {
  const t = useTranslations("torneos.crear");
  const libre = modos.includes("libre");
  const soloQr = !modoValido(visibilidad, "libre");

  const fila = (modo: ModoInscripcion, nombre: string, texto: string, Icono: LucideIcon) => {
    const encendido = modos.includes(modo);
    return (
      <div key={modo}>
        <label className={cn("flex cursor-pointer items-center gap-4 rounded-xl border p-4", encendido ? "border-accent bg-accent/10" : "border-neutral-700 bg-neutral-900")}>
          <Icono aria-hidden="true" className={cn("size-10 shrink-0", encendido ? "text-accent" : "text-neutral-500")} strokeWidth={1.5} />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{nombre}</span>
            <span className="mt-1 block text-sm text-neutral-400">{texto}</span>
          </span>
          <Switch checked={encendido} onCheckedChange={() => onModos(alternarModo(modos, modo))} />
        </label>
        {modo === "contrasena" && encendido && contrasena}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      {!soloQr && fila("libre", t("libre"), t("libreTexto"), DoorOpen)}
      {/* Sin pedir nada, lo demás sobra */}
      {!libre && REQUISITOS.filter((r) => modoValido(visibilidad, r.modo)).map((r) => fila(r.modo, t(r.nombre), t(`${r.nombre}Texto`), r.Icono))}
      {soloQr && <p className="text-sm text-neutral-400">{t("soloQrPrivado")}</p>}
      <p role="status" className="rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm text-neutral-200">
        <span className="font-semibold">{t(claveResumen(modos))}</span>
        {!modos.includes("manual") && ` ${t("asiTu")}`}
      </p>
    </div>
  );
}
