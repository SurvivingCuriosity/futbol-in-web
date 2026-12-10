import { useAuth } from "@/src/features/auth/context/AuthContext";
import { API_URL } from "@/src/config";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";

interface CambiarPasswordBody {
  currentPassword: string;
  nuevaPassword: string;
  confirmNuevaPassword: string;
}

export function useCambiarPassword() {
  const { token } = useAuth();
  const t = useTranslations("user.pass");

  const mutation = useMutation({
    mutationFn: async (payload: CambiarPasswordBody) => {
      const res = await fetch(
        `${API_URL}/user/cambiar-password`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      if (!res.ok)
        throw new Error(data?.message || t("error"));

      return data;
    },
    onSuccess: () => {
      toast.success(t("cambiada"));
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : t("errorInesperado"));
    },
  });

  return mutation;
}
