
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const updateTicketSchema = z.object({
  ticketId: z.string().min(1, "Chamado inválido."),
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]),
  assignedToId: z.string().optional(),
});

export type UpdateTicketState = {
  success: boolean;
  message: string;
};

export async function updateTicket(
  _previousState: UpdateTicketState,
  formData: FormData,
): Promise<UpdateTicketState> {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      success: false,
      message: "Você precisa estar autenticado.",
    };
  }

  const parsedData = updateTicketSchema.safeParse({
    ticketId: formData.get("ticketId"),
    status: formData.get("status"),
    assignedToId: formData.has("assignedToId")
      ? formData.get("assignedToId")
      : undefined,
  });

  if (!parsedData.success) {
    return {
      success: false,
      message: parsedData.error.issues[0]?.message ?? "Dados inválidos.",
    };
  }

  try {
    const currentUser = await prisma.user.findFirst({
      where: {
        id: session.user.id,
        isActive: true,
      },
      select: {
        id: true,
        role: true,
      },
    });

    if (!currentUser) {
      return {
        success: false,
        message: "Sua conta está desativada ou não foi encontrada.",
      };
    }

    const isAdmin = currentUser.role === "ADMIN";
    const isAgent = currentUser.role === "AGENT";

    if (!isAdmin && !isAgent) {
      return {
        success: false,
        message: "Você não possui permissão para atualizar chamados.",
      };
    }

    if (isAgent && formData.has("assignedToId")) {
      return {
        success: false,
        message: "Somente administradores podem alterar o responsável.",
      };
    }

    const shouldUpdateAssignee =
      isAdmin && formData.has("assignedToId");

    const ticket = await prisma.ticket.findUnique({
      where: {
        id: parsedData.data.ticketId,
      },
      select: {
        id: true,
        status: true,
        assignedToId: true,
      },
    });

    if (!ticket) {
      return {
        success: false,
        message: "Chamado não encontrado.",
      };
    }

    if (shouldUpdateAssignee && parsedData.data.assignedToId) {
      const agent = await prisma.user.findFirst({
        where: {
          id: parsedData.data.assignedToId,
          isActive: true,
          role: {
            in: ["ADMIN", "AGENT"],
          },
        },
        select: {
          id: true,
        },
      });

      if (!agent) {
        return {
          success: false,
          message: "Atendente inválido ou desativado.",
        };
      }
    }

    const newAssignedToId = shouldUpdateAssignee
      ? parsedData.data.assignedToId || null
      : ticket.assignedToId;

    const historyEntries: {
      ticketId: string;
      userId: string;
      action: string;
      oldValue: string | null;
      newValue: string | null;
    }[] = [];

    if (ticket.status !== parsedData.data.status) {
      historyEntries.push({
        ticketId: ticket.id,
        userId: currentUser.id,
        action: "STATUS_CHANGED",
        oldValue: ticket.status,
        newValue: parsedData.data.status,
      });
    }

    if (shouldUpdateAssignee && ticket.assignedToId !== newAssignedToId) {
      historyEntries.push({
        ticketId: ticket.id,
        userId: currentUser.id,
        action: "ASSIGNEE_CHANGED",
        oldValue: ticket.assignedToId,
        newValue: newAssignedToId,
      });
    }

    await prisma.$transaction(async (tx) => {
      await tx.ticket.update({
        where: {
          id: ticket.id,
        },
        data: {
          status: parsedData.data.status,
          ...(shouldUpdateAssignee && {
            assignedToId: newAssignedToId,
          }),
        },
      });

      if (historyEntries.length > 0) {
        await tx.ticketHistory.createMany({
          data: historyEntries,
        });
      }
    });

    revalidatePath("/");
    revalidatePath("/tickets");
    revalidatePath(`/tickets/${ticket.id}`);

    return {
      success: true,
      message: "Chamado atualizado com sucesso!",
    };
  } catch (error) {
    console.error("Erro ao atualizar chamado:", error);

    return {
      success: false,
      message: "Não foi possível atualizar o chamado.",
    };
  }
}
