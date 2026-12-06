
import { CircleCheckBig, Clock3, Headphones, TicketCheck } from "lucide-react";
import { redirect } from "next/navigation";

import { RecentTickets } from "@/components/dashboard/recent-tickets";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export default async function Home() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const isPrivileged =
    session.user.role === "ADMIN" ||
    session.user.role === "AGENT";

  const where = isPrivileged
    ? {}
    : {
        requesterId: session.user.id,
      };

  const [openTickets, inProgressTickets, resolvedTickets, totalTickets] =
    await Promise.all([
      prisma.ticket.count({
        where: {
          ...where,
          status: "OPEN",
        },
      }),

      prisma.ticket.count({
        where: {
          ...where,
          status: "IN_PROGRESS",
        },
      }),

      prisma.ticket.count({
        where: {
          ...where,
          status: "RESOLVED",
        },
      }),

      prisma.ticket.count({
        where,
      }),
    ]);

  const summaryCards = [
    {
      title: "Chamados abertos",
      value: openTickets,
      description: "Aguardando atendimento",
      icon: TicketCheck,
    },
    {
      title: "Em andamento",
      value: inProgressTickets,
      description: "Sendo atendidos agora",
      icon: Headphones,
    },
    {
      title: "Resolvidos",
      value: resolvedTickets,
      description: "Chamados já solucionados",
      icon: CircleCheckBig,
    },
    {
      title: "Total de chamados",
      value: totalTickets,
      description: isPrivileged
        ? "Registrados no sistema"
        : "Seus chamados registrados",
      icon: Clock3,
    },
  ];

  return (
    <main className="flex min-h-screen bg-slate-100">
      <Sidebar
        user={{
          name: session.user.name ?? "Usuário",
          role: session.user.role,
        }}
      />

      <section className="min-w-0 flex-1">
        <Header />

        <div className="p-8">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => (
              <SummaryCard
                key={card.title}
                title={card.title}
                value={card.value}
                description={card.description}
                icon={card.icon}
              />
            ))}
          </div>

          <RecentTickets
            user={{
              id: session.user.id,
              role: session.user.role,
            }}
          />
        </div>
      </section>
    </main>
  );
}
