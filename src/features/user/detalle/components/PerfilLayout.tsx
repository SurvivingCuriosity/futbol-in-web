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
  /** Lo que va antes de los futbolines: en el perfil propio, sus equipos y sus torneos */
  antes?: React.ReactNode;
  /** Qué decir si aún no ha añadido ningún futbolín */
  vacio: React.ReactNode;
};

/**
 * Un perfil, propio o ajeno. Estrecho: la ficha arriba y debajo sus futbolines, todo en un solo
 * desplazamiento. Con sitio: la ficha se queda fija a la izquierda y los futbolines corren a su lado.
 */
export const PerfilLayout = ({ user: { user, futbolines, imagen }, acciones, antes, vacio }: Props) => {
  const router = useRouter();
  const t = useTranslations("user.perfil");
  // La lista solo pinta las tarjetas a la vista, y para eso necesita saber quién se desplaza
  const [pagina, setPagina] = useState<HTMLElement | null>(null);

  const ciudades = new Set(futbolines.map((f) => f.ciudad)).size;
  const datos = [
    [t("datos.futbolines", { n: futbolines.length }), futbolines.length] as const,
    [t("datos.ciudades", { n: ciudades }), ciudades] as const,
    ...(user.createdAt ? [[t("datos.desde"), new Date(user.createdAt).getFullYear()] as const] : []),
  ];
  const provincia = user.ciudad?.split(",")[1]?.trim() || user.ciudad;

  return (
    <div ref={setPagina} className="@container h-full min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-10 pt-6 @3xl:px-10 @3xl:pt-12 @4xl:grid-cols-[19rem_minmax(0,1fr)] @4xl:gap-14">
        <aside className="flex flex-col gap-6 @4xl:sticky @4xl:top-12 @4xl:self-start">
          <div className="flex items-center gap-4 @4xl:flex-col @4xl:items-start @4xl:gap-5">
            <Image
              src={imagen || "/default_user.svg"}
              alt={t("imagenAlt")}
              width={112}
              height={112}
              className="size-20 shrink-0 rounded-full bg-neutral-800 object-cover object-top ring-2 ring-neutral-800 @xl:size-24 @4xl:size-28"
            />
            <div className="min-w-0">
              <h1 translate="no" className="truncate text-2xl font-black leading-tight tracking-tight text-white @xl:text-3xl">
                {user.name}
              </h1>
              {user.nombre && (
                <p translate="no" className="truncate text-neutral-400">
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
          </div>

          <dl className="grid auto-cols-fr grid-flow-col divide-x divide-neutral-800 rounded-2xl border border-neutral-800 bg-neutral-950/60">
            {datos.map(([etiqueta, valor]) => (
              <div key={etiqueta} className="flex flex-col-reverse px-4 py-3">
                <dt className="truncate text-xs text-neutral-500">{etiqueta}</dt>
                <dd className="text-xl font-bold tabular-nums text-white">{valor}</dd>
              </div>
            ))}
          </dl>

          <section aria-label={t("medallas")} className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-neutral-400">{t("medallas")}</h2>
            <MedallasUsuario createdAt={user.createdAt} user={user} futbolines={futbolines} />
          </section>

          {acciones}
        </aside>

        <div className="flex min-w-0 flex-col gap-8">
        {antes}
        <section aria-labelledby="perfil-futbolines" className="flex min-w-0 flex-col gap-4">
          <h2 id="perfil-futbolines" className="text-xl font-bold text-white @3xl:text-2xl">
            {t("futbolines")}
          </h2>
          {!futbolines.length ? (
            <div className="rounded-2xl border border-dashed border-neutral-800 bg-neutral-950/60 p-5 text-sm text-neutral-400 @xl:p-6">{vacio}</div>
          ) : (
            pagina && (
              <VirtuosoGrid
                data={futbolines}
                customScrollParent={pagina}
                overscan={400}
                listClassName="grid gap-3 @2xl:grid-cols-2 @4xl:grid-cols-1 @6xl:grid-cols-2"
                itemContent={(_, f) => <TarjetaFutbolin futbolin={f} onClick={() => router.push(`/app/bar/${f.id}`)} />}
              />
            )
          )}
        </section>
        </div>
      </div>
    </div>
  );
};
