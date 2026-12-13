"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Link } from "@/src/i18n/navigation";
import { UsuarioEnRanking } from "futbol-in-core/types";
import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useGetRanking } from "../hooks/useRanking";

type Props = { usuarios: UsuarioEnRanking[]; miId?: string };

/** El ranking en pequeño para inicio: los tres primeros y, si no estoy entre ellos, mi puesto */
export function RankingResumen({ usuarios, miId }: Props) {
  const t = useTranslations("ranking");
  const yo = usuarios.find((u) => u.id === miId);
  const filas = [...usuarios.slice(0, 3), ...(yo && yo.posicion > 2 ? [yo] : [])];
  if (!filas.length) return null;

  return (
    <section className="mt-4 flex flex-col md:mt-8 md:rounded-2xl md:bg-neutral-900 md:p-6">
      <h2 className="mb-2 text-2xl font-bold text-primary">{t("titulo")}</h2>
      <ol className="flex flex-col gap-1">
        {filas.map((u) => (
          <li
            key={u.id}
            className={`flex items-center gap-3 rounded-lg border px-4 py-2 ${u.id === miId ? "border-primary" : "border-neutral-700"}`}
          >
            <span className="w-8 text-sm text-neutral-400">#{u.posicion + 1}</span>
            <Image
              src={u.imagen ? u.imagen : "/default_user.svg"}
              width={32}
              height={32}
              className="size-8 rounded-full object-cover object-top"
              alt=""
            />
            <span className="min-w-0 flex-1 truncate">{u.usuario}</span>
            <span className="text-xl font-bold text-primary">{u.puntuacion}</span>
          </li>
        ))}
      </ol>
      <Link href="/app/ranking" className="mt-2 flex h-11 items-center justify-center gap-1 font-semibold text-primary">
        {t("verCompleto")}
        <ChevronRight aria-hidden="true" className="size-5" />
      </Link>
    </section>
  );
}

export function RankingInicio() {
  const { user } = useAuth();
  const { data } = useGetRanking();
  return data ? <RankingResumen usuarios={data} miId={user?.id} /> : null;
}
