
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const toggleUserStatusSchema = z.object({
  userId: z.string().min(1, "Usuário inválido."),
  isActive: z.enum(["true", "false"]),
});

export type ToggleUserStatusState = {
  success: boolean;
  message: string;
};

export async function toggleUserStatus(
  _previousState: ToggleUserStatusState,
  formData: FormData,
): Promise<ToggleUserStatusState> {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
    };
  }

  if (session.user.role !== "ADMIN") {
    return {
      success: false,
      message: "Somente administradores podem alterar usuários.",
    };
  }

  const parsedData = toggleUserStatusSchema.safeParse({
    userId: formData.get("userId"),
    isActive: formData.get("isActive"),
  });

  if (!parsedData.success) {
    return {
      success: false,
      message: "Dados inválidos.",
    };
  }

  const { userId, isActive } = parsedData.data;
  const newStatus = isActive === "true";

  if (userId === session.user.id && !newStatus) {
    return {
      success: false,
      message: "Você não pode desativar sua própria conta.",
    };
  }

  try {
    await prisma.$transaction(
      async (tx) => {
        const targetUser = await tx.user.findUnique({
          where: { id: userId },
          select: { id: true, role: true, isActive: true },
        });

        if (!targetUser) {
          throw new Error("USER_NOT_FOUND");
        }

        if (targetUser.isActive === newStatus) {
          return;
        }

        if (
          targetUser.role === "ADMIN" &&
          !newStatus
        ) {
          const activeAdmins = await tx.user.count({
            where: {
              role: "ADMIN",
              isActive: true,
            },
          });

          if (activeAdmins <= 1) {
            throw new Error("LAST_ACTIVE_ADMIN");
          }
        }

        await tx.user.update({
          where: { id: userId },
          data: { isActive: newStatus },
        });
      },
      {
        isolationLevel: "Serializable",
      },
    );

    revalidatePath("/users");

    return {
      success: true,
      message: newStatus
        ? "Usuário reativado com sucesso!"
        : "Usuário desativado com sucesso!",
    };
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "USER_NOT_FOUND") {
        return {
          success: false,
          message: "Usuário não encontrado.",
        };
      }

      if (error.message === "LAST_ACTIVE_ADMIN") {
        return {
          success: false,
          message: "Não é possível desativar o último administrador ativo.",
        };
      }
    }

    console.error("Erro ao alterar status do usuário:", error);

    return {
      success: false,
      message: "Não foi possível alterar o status do usuário.",
    };
  }
}
