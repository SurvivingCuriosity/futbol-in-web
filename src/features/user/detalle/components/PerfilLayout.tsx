"use client";

import { FullUser } from "@/src/features/user/detalle/hooks/useGetFullUser";
import { useRouter } from "@/src/i18n/navigation";
import ChipPosicion from "@/src/shared/components/ChipPosicion";
import { TarjetaFutbolin } from "@/src/shared/components/TarjetaFutbolin/TarjetaFutbolin";
import { faMapMarkerAlt } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { VirtuosoGrid } from "react-virtuoso";
import { MedallasUsuario } from "./MedallasUsuario";

type Props = {
  user: FullUser;
  /** Lo que puede hacer quien mira: en el perfil propio, editar, idioma y salir */
  acciones?: React.ReactNode;
  /** Lo que va entre las acciones y los futbolines: en el perfil propio, su zona, equipos y torneos */
  antes?: React.ReactNode;
  /** Qué decir si aún no ha añadido ningún futbolín */
  vacio: React.ReactNode;
};

/**
 * Un perfil, propio o ajeno, en una sola columna que se desplaza entera: cabecera con lo básico
 * y debajo, por orden, medallas, acciones, lo propio de cada perfil y los futbolines añadidos.
 */
export const PerfilLayout = ({ user: { user, futbolines, imagen }, acciones, antes, vacio }: Props) => {
  const router = useRouter();
  const t = useTranslations("user.perfil");
  // La lista solo pinta las tarjetas a la vista, y para eso necesita saber quién se desplaza
  const [pagina, setPagina] = useState<HTMLElement | null>(null);
  const provincia = user.ciudad?.split(",")[1]?.trim() || user.ciudad;

  return (
    <div ref={setPagina} className="@container h-full min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 pb-10 pt-6 @3xl:gap-8 @3xl:px-8 @3xl:pt-10">
        <header className="flex items-center gap-4 @3xl:gap-6">
          <Image
            src={imagen || "/default_user.svg"}
            alt={t("imagenAlt")}
            width={128}
            height={128}
            className="size-20 shrink-0 rounded-full bg-neutral-800 object-cover object-top ring-2 ring-neutral-800 @xl:size-24 @3xl:size-32"
          />
          <div className="min-w-0">
            <h1 translate="no" className="truncate text-2xl font-black leading-tight tracking-tight text-primary @xl:text-3xl @3xl:text-4xl">
              {user.name}
            </h1>
            {user.nombre && (
              <p translate="no" className="truncate text-neutral-400 @3xl:text-lg">
                {user.nombre}
              </p>
            )}
            {(user.posicion || provincia) && (
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                {user.posicion && <ChipPosicion posicion={user.posicion} />}
                {provincia && (
                  <p className="flex items-center gap-1.5 text-sm text-neutral-400">
                    <FontAwesomeIcon icon={faMapMarkerAlt} className="text-neutral-500" />
                    {provincia}
                  </p>
                )}
              </div>
            )}
          </div>
        </header>

        <MedallasUsuario createdAt={user.createdAt} user={user} futbolines={futbolines} />

        {acciones}
        {antes}

        <section aria-labelledby="perfil-futbolines" className="flex min-w-0 flex-col gap-4">
          <h2 id="perfil-futbolines" className="flex items-baseline gap-2 text-xl font-bold text-white @3xl:text-2xl">
            {t("futbolines")}
            {futbolines.length > 0 && <span className="text-base font-medium tabular-nums text-neutral-500">{futbolines.length}</span>}
          </h2>
          {!futbolines.length ? (
            <div className="rounded-2xl border border-dashed border-neutral-800 bg-neutral-950/60 p-5 text-sm text-neutral-400 @xl:p-6">{vacio}</div>
          ) : (
            pagina && (
              <VirtuosoGrid
                data={futbolines}
                customScrollParent={pagina}
                overscan={400}
                listClassName="grid gap-3 @2xl:grid-cols-2"
                itemContent={(_, f) => <TarjetaFutbolin futbolin={f} onClick={() => router.push(`/app/bar/${f.id}`)} />}
              />
            )
          )}
        </section>
      </div>
    </div>
  );
};
