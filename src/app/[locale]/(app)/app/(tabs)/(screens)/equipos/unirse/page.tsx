"use client";

import { UnirseEquipo } from "@/src/features/equipos/UnirseEquipo";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function Unirse() {
  // El código viaja en `?c=`: es lo que lleva el QR que enseña quien creó el equipo
  return <UnirseEquipo codigo={useSearchParams().get("c") ?? ""} />;
}

export default function Page() {
  return (
    <div className="h-svh overflow-y-auto pb-20 md:pb-0">
      <Suspense>
        <Unirse />
      </Suspense>
    </div>
  );
}
