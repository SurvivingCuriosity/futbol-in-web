import { useAuth } from "@/src/features/auth/context/AuthContext";
import { API_URL } from "@/src/config";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AgregarFutbolin } from "futbol-in-core/schemas";
import { SpotDTO } from "futbol-in-core/types";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";

function useAgregarFutbolinService() {
  const { token } = useAuth();
  const t = useTranslations("futbolines.agregar");

  return async (payload: AgregarFutbolin): Promise<SpotDTO> => {
    const res = await fetch(`${API_URL}/futbolines/agregar`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      // El backend ya devuelve { success: false, message, error, ... }
      const msg = data?.message || data?.error || t("errorServicio");
      throw new Error(msg);
    }

    return data.data;
  };
}

export function useAgregarFutbolin() {
  const crearFutbolin = useAgregarFutbolinService();
  const qc = useQueryClient();
  const t = useTranslations("futbolines.agregar");

  return useMutation({
    mutationFn: crearFutbolin,
    onSuccess: (data) => {
      toast.success(t("toastOk"));
      qc.invalidateQueries({ queryKey: ["fullUser", data.id] });
    },
    onError: (err) => {
      const msg =
        err instanceof Error ? err.message : t("errorDesconocido");
      toast.error(msg);
      console.error(err);
    },
  });
}
