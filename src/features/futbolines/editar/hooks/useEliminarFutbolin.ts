import { useAuth } from "@/src/features/auth/context/AuthContext";
import { API_URL } from "@/src/config";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";

export function useEliminarFutbolinService() {
  const { token } = useAuth();
  const t = useTranslations("futbolines.editar");

  return async (payload: {id:string}): Promise<number> => {
    const res = await fetch(`${API_URL}/futbolines/${payload.id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.error || t("errorEliminarServicio"));
    }

    return data.data;
  };
}


export function useEliminarFutbolin() {
  const eliminarFutbolin = useEliminarFutbolinService();
  const qc = useQueryClient();
  const t = useTranslations("futbolines.editar");

  return useMutation({
    mutationFn: eliminarFutbolin,
    onSuccess: () => {
      toast.success(t("toastEliminado"));
      qc.invalidateQueries({ queryKey: ["futbolines"] });
    },
    onError: (err) => {
      toast.error(err.message || t("errorEliminar"));
      console.error("[useCambiarEmail]", err);
    },
  });
}
