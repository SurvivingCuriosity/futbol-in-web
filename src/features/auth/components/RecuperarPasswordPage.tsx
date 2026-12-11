"use client";

import { loginRequest } from "@/src/features/auth/api/loginRequest";
import {
  forgotPasswordRequest,
  resetPasswordRequest,
} from "@/src/features/auth/api/passwordResetRequest";
import { useAuth } from "@/src/features/auth/context/AuthContext";
import { mapTokenToUser } from "@/src/features/auth/utils/mapTokenToUser";
import { Link, useRouter } from "@/src/i18n/navigation";
import { entrarTrasLogin } from "@/src/shared/auth/rutasPublicas";
import { FormField, FormLabel } from "@/src/shared/components/FormField";
import { Button, PasswordInput, TextInput } from "futbol-in-ui";
import { useTranslations } from "next-intl";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";

/** Dos pasos en una página: pedir el código por correo y elegir la contraseña nueva. */
export default function RecuperarPasswordPage() {
  const t = useTranslations("auth");
  const router = useRouter();
  const { login } = useAuth();

  const [enviado, setEnviado] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pedirCodigo = async () => {
    const json = await forgotPasswordRequest(email.trim());
    if (!json.success) return setError(json.message || t("recuperar.errorEmail"));
    setEnviado(true);
  };

  const cambiar = async () => {
    if (password.length < 6) return setError(t("recuperar.contrasenaCorta"));
    const datos = { email: email.trim(), code, password };
    const json = await resetPasswordRequest(datos);
    if (!json.success) return setError(json.message || t("recuperar.codigoInvalido"));

    toast.success(t("recuperar.cambiada"));
    // Contraseña cambiada: se entra directamente con ella
    const sesion = await loginRequest(datos);
    if (!sesion.success || !sesion.data?.token) return router.replace("/app/login");
    await login(sesion.data.token, mapTokenToUser(sesion.data.token).user);
    entrarTrasLogin();
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await (enviado ? cambiar() : pedirCodigo());
    } catch {
      setError(t("comun.errorRed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="bg-neutral-950/90 backdrop-blur-xs p-2 pt-0 md:p-8 max-w-xl mx-auto rounded-lg flex flex-col items-center"
    >
      <h1 className="text-3xl font-bold mr-auto mb-2 text-accent">
        {t(enviado ? "recuperar.tituloNueva" : "recuperar.titulo")}
      </h1>
      <p className="mr-auto mb-4 text-neutral-400">
        {enviado
          ? t("recuperar.enviado", { email: email.trim() })
          : t("recuperar.descripcion")}
      </p>

      {enviado ? (
        <>
          <FormField>
            <FormLabel htmlFor="reset-code">{t("recuperar.codigo")}</FormLabel>
            <TextInput
              id="reset-code"
              placeholder="123456"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChangeText={setCode}
            />
          </FormField>
          <FormField>
            <FormLabel htmlFor="reset-pass">{t("recuperar.nueva")}</FormLabel>
            <PasswordInput
              id="reset-pass"
              placeholder={t("recuperar.nueva")}
              autoComplete="new-password"
              value={password}
              onChangeText={setPassword}
            />
          </FormField>
        </>
      ) : (
        <FormField>
          <FormLabel htmlFor="reset-email">Email</FormLabel>
          <TextInput
            id="reset-email"
            placeholder="Email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChangeText={setEmail}
          />
        </FormField>
      )}

      {error && (
        <p role="alert" className="text-red-500 text-sm mb-3 mr-auto">
          {error}
        </p>
      )}

      <Button
        type="submit"
        label={t(enviado ? "recuperar.cambiar" : "recuperar.enviar")}
        loading={loading}
        disabled={enviado ? code.length !== 6 || !password : !email.trim()}
      />

      <Link href="/app/login" className="underline my-5">
        {t("recuperar.volver")}
      </Link>
    </form>
  );
}
