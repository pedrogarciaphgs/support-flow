import { redirect } from "next/navigation";
import Image from "next/image";

import { auth } from "@/auth";
import { LoginForm } from "@/components/auth/login-form";

export default async function LoginPage() {
  const session = await auth();

  if (session?.user?.id) {
    redirect("/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-white p-8 shadow-2xl">
        <div className="flex items-center justify-center gap-3">
          <div className="relative h-12 w-12 shrink-0">
            <Image
              src="/images/supportflow-logo.png"
              alt="SupportFlow"
              fill
              className="scale-150 object-contain"
              priority
            />
          </div>

          <span className="text-2xl font-bold text-slate-900">SupportFlow</span>
        </div>

        <div className="mt-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            Acesse sua conta
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Entre com suas credenciais para acessar o sistema
          </p>
        </div>

        <LoginForm />
      </section>
    </main>
  );
}
