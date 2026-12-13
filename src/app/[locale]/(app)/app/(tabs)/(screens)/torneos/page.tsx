"use client";

import { MisTorneosRuta } from "@/src/features/torneos/components/MisTorneos";

export default function Page() {
  return (
    <div className="h-svh overflow-y-auto pb-20 md:pb-0">
      <MisTorneosRuta />
    </div>
  );
}
