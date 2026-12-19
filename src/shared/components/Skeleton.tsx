import { CELDA, REJILLA } from "./TarjetaFutbolin/rejilla";
import { useTranslations } from "next-intl";
import { cn } from "../utils/cn";

// Bloque gris con pulso. Los skeletons de abajo copian las clases exteriores del
// componente real para que al llegar los datos nada cambie de sitio.
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-md bg-neutral-800", className)} />;
}

const veces = (n: number) => Array.from({ length: n }, (_, i) => i);

// Envoltorio accesible: los lectores de pantalla anuncian "Cargando" una sola vez.
function Cargando({ children, className }: { children: React.ReactNode; className?: string }) {
  const t = useTranslations("common.estados");
  return (
    <div role="status" aria-label={t("cargando")} className={className}>
      {children}
    </div>
  );
}

export function TarjetaFutbolinSkeleton({ conPie = false }: { conPie?: boolean }) {
  return (
    <div className="w-full rounded-2xl border border-neutral-800 bg-neutral-950 p-3 sm:p-4 flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-5 w-28" />
      </div>
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-4 w-52 max-w-full" />
      {conPie && <Skeleton className="h-4 w-32 mt-1" />}
    </div>
  );
}

export function CarruselFutbolinesSkeleton() {
  return (
    <Cargando className={cn(REJILLA, "overflow-hidden")}>
      {veces(3).map((i) => (
        <div key={i} className={CELDA}>
          <TarjetaFutbolinSkeleton conPie />
        </div>
      ))}
    </Cargando>
  );
}

export function ListaFutbolinesSkeleton({ n = 5 }: { n?: number }) {
  return (
    <Cargando className="flex flex-col gap-2">
      {veces(n).map((i) => (
        <TarjetaFutbolinSkeleton key={i} />
      ))}
    </Cargando>
  );
}

export function MapaSkeleton() {
  return (
    <Cargando className="h-full w-full min-h-[300px] animate-pulse bg-neutral-900 flex items-center justify-center">
      <div className="size-10 rounded-full bg-neutral-800" />
    </Cargando>
  );
}

export function RankingSkeleton() {
  return (
    <Cargando className="w-full p-3 pt-0 max-w-4xl mx-auto">
      <p className="text-3xl font-black text-primary p-3">Ranking</p>
      <div className="w-full mt-2 flex flex-col md:grid grid-cols-3 gap-2 mb-1">
        {veces(3).map((i) => (
          <Skeleton key={i} className="h-[70px] rounded-lg" />
        ))}
      </div>
      <div className="flex flex-col gap-1 mt-1">
        {veces(8).map((i) => (
          <Skeleton key={i} className="h-[60px] rounded-lg bg-neutral-900" />
        ))}
      </div>
    </Cargando>
  );
}

/** Misma forma que el perfil: la ficha y, al lado o debajo según el sitio, sus futbolines */
export function PerfilSkeleton() {
  return (
    <Cargando className="@container h-full w-full overflow-hidden">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-10 pt-6 @3xl:px-10 @3xl:pt-12 @4xl:grid-cols-[19rem_minmax(0,1fr)] @4xl:gap-14">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4 @4xl:flex-col @4xl:items-start @4xl:gap-5">
            <Skeleton className="size-20 shrink-0 rounded-full @xl:size-24 @4xl:size-28" />
            <div className="space-y-2">
              <Skeleton className="h-7 w-40" />
              <Skeleton className="h-4 w-28" />
            </div>
          </div>
          <Skeleton className="h-[74px] rounded-2xl" />
          <div className="flex gap-2">
            {veces(3).map((i) => (
              <Skeleton key={i} className="size-[50px] rounded-full" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-7 w-48" />
          <ListaFutbolinesSkeleton n={3} />
        </div>
      </div>
    </Cargando>
  );
}

export function BarDetalleSkeleton() {
  return (
    <Cargando className="h-full bg-neutral-950 flex flex-col w-full max-w-5xl mx-auto pb-2">
      <Skeleton className="w-full h-48 lg:h-72 rounded-none bg-neutral-900" />
      <div className="flex flex-col grow px-4 py-3 gap-3">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="min-h-38 max-w-sm rounded-2xl" />
        <Skeleton className="h-[72px] max-w-sm rounded-lg bg-neutral-900" />
        <div className="grid grid-cols-2 gap-2 mt-auto">
          <Skeleton className="h-12 rounded-xl" />
          <Skeleton className="h-12 rounded-xl" />
        </div>
      </div>
    </Cargando>
  );
}

export function TarjetaBarSkeleton() {
  return (
    <Cargando className="flex flex-col gap-3">
      <Skeleton className="h-48 rounded-none bg-neutral-900" />
      <div className="px-3 pb-3 flex flex-col gap-3">
        <Skeleton className="h-6 w-48" />
        <div className="flex gap-2">
          <Skeleton className="h-[34px] w-[150px] rounded-xl" />
          <Skeleton className="h-[34px] w-[150px] rounded-xl" />
        </div>
        <Skeleton className="min-h-38 rounded-2xl" />
      </div>
    </Cargando>
  );
}

// Hueco de un campo de formulario; también sirve de `loading` para los selectores con next/dynamic.
export function CampoSkeleton() {
  return <Skeleton className="h-12 w-full rounded-xl" />;
}

export function FormSkeleton({ campos = 4 }: { campos?: number }) {
  return (
    <Cargando className="p-3 flex flex-col gap-4 max-w-xl mx-auto w-full">
      <Skeleton className="h-8 w-48" />
      {veces(campos).map((i) => (
        <div key={i} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-24" />
          <CampoSkeleton />
        </div>
      ))}
      <Skeleton className="h-12 w-full rounded-xl mt-2" />
    </Cargando>
  );
}
