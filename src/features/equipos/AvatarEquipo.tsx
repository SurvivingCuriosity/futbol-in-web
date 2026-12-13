import { cn } from "@/src/shared/utils/cn";
import Image from "next/image";

type Props = { nombre: string; color: string; fotoUrl?: string | null; className?: string };

/** La cara del equipo: su foto, o su inicial sobre su color */
export function AvatarEquipo({ nombre, color, fotoUrl, className }: Props) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: color }}
      className={cn("flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full text-lg font-black text-neutral-950", className)}
    >
      {fotoUrl ? <Image src={fotoUrl} alt="" width={96} height={96} className="size-full object-cover" /> : nombre.trim().charAt(0).toUpperCase()}
    </span>
  );
}
