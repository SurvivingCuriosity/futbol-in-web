import ConfirmarEmailPage from "@/src/features/auth/components/ConfirmarEmailPage";
import { PantallaCarga } from "@/src/shared/components/PantallaCarga";
import { Suspense } from "react";

export default function ConfirmarEmailRoute() {
  return (
    <Suspense fallback={<PantallaCarga />}>
      <ConfirmarEmailPage />
    </Suspense>
  );
}
