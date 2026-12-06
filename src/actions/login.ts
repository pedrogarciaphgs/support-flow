
"use server";

import { AuthError } from "next-auth";
import { z } from "zod";

import { signIn } from "@/auth";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  password: z.string().min(1).refine(
    (password) => Buffer.byteLength(password, "utf8") <= 72,
    {
      message: "Senha inválida.",
    },
  ),
});

export type LoginState = {
  message: string;
};

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsedData = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsedData.success) {
    return {
      message: "Email ou senha inválidos.",
    };
  }

  try {
    await signIn("credentials", {
      email: parsedData.data.email,
      password: parsedData.data.password,
      redirectTo: "/",
    });

    return {
      message: "",
    };
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return {
            message: "Email ou senha inválidos.",
          };

        default:
          return {
            message: "Não foi possível entrar no sistema.",
          };
      }
    }

    throw error;
  }
}
