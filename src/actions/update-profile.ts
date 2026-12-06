
"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type UpdateProfileState = {
  success: boolean;
  message: string;
};

export async function updateProfile(
  _previousState: UpdateProfileState,
  formData: FormData,
): Promise<UpdateProfileState> {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
    };
  }

  const rawName = formData.get("name");

  if (typeof rawName !== "string") {
    return {
      success: false,
      message: "Informe um nome válido.",
    };
  }

  const name = rawName.trim();

  if (name.length < 2 || name.length > 100) {
    return {
      success: false,
      message: "O nome deve ter entre 2 e 100 caracteres.",
    };
  }

  try {
    const result = await prisma.user.updateMany({
      where: {
        id: session.user.id,
        isActive: true,
      },
      data: {
        name,
      },
    });

    if (result.count !== 1) {
      return {
        success: false,
        message: "Sua conta está desativada ou não foi encontrada.",
      };
    }

    revalidatePath("/", "layout");

    return {
      success: true,
      message: "Perfil atualizado com sucesso.",
    };
  } catch (error) {
    console.error("Erro ao atualizar perfil:", error);

    return {
      success: false,
      message: "Não foi possível atualizar o perfil.",
    };
  }
}
