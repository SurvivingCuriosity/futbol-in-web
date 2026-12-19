import { useAuth } from "@/src/features/auth/context/AuthContext";
import { API_URL } from "@/src/config";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EditarUserBody } from "futbol-in-core/schemas";
import { UserDTO } from "futbol-in-core/types";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";

function useEditarUsuarioService() {
  const { token } = useAuth();
  const t = useTranslations("user.editar");

  return async (payload: EditarUserBody): Promise<UserDTO> => {
    const res = await fetch(`${API_URL}/user/editar`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      // El backend ya devuelve { success: false, message, error, ... }
      const msg = data?.message || data?.error || t("errorActualizar");
      throw new Error(msg);
    }

    return data.data as UserDTO;
  };
}

export function useEditarUsuario() {
  const editar = useEditarUsuarioService();
  const qc = useQueryClient();
  const t = useTranslations("user.editar");

  return useMutation({
    mutationFn: editar,
    onSuccess: (data) => {
      toast.success(t("actualizado"));
      qc.invalidateQueries({ queryKey: ["fullUser", data.id] });
      // Foto y posición cuentan para el aviso de completar el perfil
      qc.invalidateQueries({ queryKey: ["me"] });
    },
    onError: (err) => {
      const msg =
        err instanceof Error ? err.message : t("errorDesconocido");
      toast.error(msg);
      console.error(err);
    },
  });
}
