
"use server";

import bcrypt from "bcryptjs";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type ChangePasswordState = {
  success: boolean;
  message: string;
};

export async function changePassword(
  _previousState: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
    };
  }

  const currentPassword = formData.get("currentPassword");
  const newPassword = formData.get("newPassword");
  const confirmPassword = formData.get("confirmPassword");

  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string" ||
    typeof confirmPassword !== "string" ||
    !currentPassword ||
    !newPassword ||
    !confirmPassword
  ) {
    return {
      success: false,
      message: "Preencha todos os campos.",
    };
  }

  if (newPassword.length < 12) {
    return {
      success: false,
      message: "A nova senha deve ter pelo menos 12 caracteres.",
    };
  }

  if (
    Buffer.byteLength(currentPassword, "utf8") > 72 ||
    Buffer.byteLength(newPassword, "utf8") > 72
  ) {
    return {
      success: false,
      message: "A senha não pode ultrapassar 72 bytes.",
    };
  }

  if (newPassword !== confirmPassword) {
    return {
      success: false,
      message: "As novas senhas não coincidem.",
    };
  }

  if (currentPassword === newPassword) {
    return {
      success: false,
      message: "A nova senha deve ser diferente da atual.",
    };
  }

  try {
    const user = await prisma.user.findFirst({
      where: {
        id: session.user.id,
        isActive: true,
      },
      select: {
        id: true,
        password: true,
      },
    });

    if (!user) {
      return {
        success: false,
        message: "Sua conta está desativada ou não foi encontrada.",
      };
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!passwordMatches) {
      return {
        success: false,
        message: "Senha atual incorreta.",
      };
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    const result = await prisma.user.updateMany({
      where: {
        id: user.id,
        isActive: true,
        password: user.password,
      },
      data: {
        password: hashedPassword,
      },
    });

    if (result.count !== 1) {
      return {
        success: false,
        message: "Não foi possível alterar a senha. Tente novamente.",
      };
    }

    return {
      success: true,
      message: "Senha alterada com sucesso.",
    };
  } catch (error) {
    console.error("Erro ao alterar senha:", error);

    return {
      success: false,
      message: "Não foi possível alterar a senha.",
    };
  }
}
