
import { z } from "zod";

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "O nome precisa ter pelo menos 3 caracteres.")
    .max(100, "O nome pode ter no máximo 100 caracteres."),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "O email informado é muito longo.")
    .email("Informe um email válido."),

  password: z
    .string()
    .min(12, "A senha precisa ter pelo menos 12 caracteres.")
    .refine(
      (password) => new TextEncoder().encode(password).length <= 72,
      {
        message: "A senha pode ter no máximo 72 bytes.",
      },
    ),

  role: z.enum(["ADMIN", "AGENT", "USER"]),
});
