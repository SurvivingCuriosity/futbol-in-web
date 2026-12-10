import { FormField, FormLabel } from "@/src/shared/components/FormField";
import { useCambiarEmail } from "@/src/features/user/editar/hooks/useActualizarEmail";
import { Button, PasswordInput, TextInput } from "futbol-in-ui";
import { useRouter } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

export interface CambiarEmailProps {
  emailActual: string;
  closeCallback: () => void;
}

export const CambiarEmail = (props: CambiarEmailProps) => {
  const { emailActual, closeCallback } = props;

  const router = useRouter();
  const t = useTranslations("user.email");

  const [nuevoEmail, setNuevoEmail] = useState<string>("");
  const [confirmNuevoEmail, setConfirmNuevoEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const { mutate: actualizarEmail, isPending, isError } = useCambiarEmail();

  const handleClickCambiarEmail = async () => {
    actualizarEmail({
      currentEmail: emailActual,
      nuevoEmail,
      confirmNuevoEmail,
      currentPassword: password,
    });
    if (!isPending && !isError) {
      router.replace(`/app/confirmar-email?new-email=${nuevoEmail}`);
    }
  };

  return (
    <>
      <p className="text-primary text-lg">{t("titulo")}</p>
      <p className="text-xs my-2 mb-4 bg-neutral-900 p-1 border text-neutral-500 rounded-lg">
        {t("aviso")}
      </p>
      <FormField>
        <FormLabel>{t("actual")}</FormLabel>
        <TextInput value={emailActual} onChangeText={() => {}} disabled />
      </FormField>

      <FormField>
        <FormLabel>{t("nuevo")}</FormLabel>
        <TextInput value={nuevoEmail} onChangeText={setNuevoEmail} />
      </FormField>

      <FormField>
        <FormLabel>{t("confirmar")}</FormLabel>
        <TextInput
          value={confirmNuevoEmail}
          onChangeText={setConfirmNuevoEmail}
        />
      </FormField>

      <FormField>
        <FormLabel>{t("contrasena")}</FormLabel>
        <PasswordInput value={password} onChangeText={setPassword} />
      </FormField>

      <span className="flex items-center gap-2">
        <Button
          label={t("cancelar")}
          variant="neutral-outline"
          size="sm"
          onClick={closeCallback}
        />
        <Button
          label={t("enviar")}
          variant="outline"
          size="sm"
          onClick={handleClickCambiarEmail}
        />
      </span>
    </>
  );
};
