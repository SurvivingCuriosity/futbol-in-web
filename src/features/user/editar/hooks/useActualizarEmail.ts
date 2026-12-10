import { useAuth } from "@/src/features/auth/context/AuthContext";
import { API_URL } from "@/src/config";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CambiarEmailBody } from "futbol-in-core/schemas";
import { UserDTO } from "futbol-in-core/types";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";

export function useCambiarEmailService() {
  const { token } = useAuth();
  const t = useTranslations("user.email");

  return async (payload: CambiarEmailBody): Promise<UserDTO> => {
    const res = await fetch(`${API_URL}/user/cambiar-email`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.error || t("error"));
    }

    return data.data;
  };
}


export function useCambiarEmail() {
  const cambiarEmail = useCambiarEmailService();
  const qc = useQueryClient();
  const t = useTranslations("user.email");

  return useMutation({
    mutationFn: cambiarEmail,
    onSuccess: (data) => {
      toast.success(t("actualizado"));
      // invalidar cache del usuario si procede
      qc.invalidateQueries({ queryKey: ["fullUser", data.id] });
    },
    onError: (err) => {
      toast.error(err.message || t("error"));
      console.error("[useCambiarEmail]", err);
    },
  });
}
