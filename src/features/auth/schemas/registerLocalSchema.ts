import { registerSchema } from "futbol-in-core/schemas";
import { z } from "zod";

type Clave = "registro.debesRepetir" | "registro.debesConfirmar" | "registro.noCoinciden";

// El esquema depende de `t` para que los mensajes salgan en el idioma activo.
export const crearRegisterLocalSchema = (t: (clave: Clave) => string) =>
  registerSchema.extend({
    confirmPassword: z.string(t("registro.debesRepetir")).min(1, t("registro.debesConfirmar"))
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      message: t("registro.noCoinciden"),
      path: ["confirmPassword"],
    }
  );

export type RegisterLocalBody = z.infer<ReturnType<typeof crearRegisterLocalSchema>>;
