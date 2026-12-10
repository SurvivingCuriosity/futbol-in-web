import { FormField, FormLabel } from "@/src/shared/components/FormField";
import { useCambiarPassword } from "@/src/features/user/editar/hooks/useActualizarPass";
import { Button, PasswordInput } from "futbol-in-ui";
import { useRouter } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

export const CambiarContrasena = () => {
  const router = useRouter();
  const t = useTranslations("user.pass");

  const [nuevaPass, setNuevaPass] = useState<string>("");
  const [confirmNuevaPass, setConfirmNuevaPass] = useState<string>("");
  const [currentPassword, setCurrentPassword] = useState<string>("");

  const {mutate: actualizarPass, isPending} = useCambiarPassword()

  const handleClickCambiarContrasena = async () => {
    const res = await actualizarPass({
      currentPassword,
      nuevaPassword: nuevaPass,
      confirmNuevaPassword: confirmNuevaPass,
    });
    console.log(res);
  };

  return (
    <>
      <p className="text-primary text-lg">{t("titulo")}</p>
      <FormField>
        <FormLabel>{t("actual")}</FormLabel>
        <PasswordInput
          value={currentPassword}
          onChangeText={setCurrentPassword}
        />
      </FormField>

      <FormField>
        <FormLabel>{t("nueva")}</FormLabel>
        <PasswordInput value={nuevaPass} onChangeText={setNuevaPass} />
      </FormField>

      <FormField>
        <FormLabel>{t("confirmar")}</FormLabel>
        <PasswordInput
          value={confirmNuevaPass}
          onChangeText={setConfirmNuevaPass}
        />
      </FormField>

      <span className="flex items-center gap-2">
        <Button
          label={t("cancelar")}
          variant="neutral-outline"
          size="sm"
          onClick={() => router.back()}
        />
        <Button
          label={t("enviar")}
          variant="outline"
          size="sm"
          onClick={handleClickCambiarContrasena}
          loading={isPending}
        />
      </span>
    </>
  );
};
