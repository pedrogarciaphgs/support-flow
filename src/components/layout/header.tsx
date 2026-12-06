import { Search } from "lucide-react";

export function Header() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-8 py-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>

        <p className="text-sm text-slate-500">
          Visão geral do sistema de suporte
        </p>
      </div>

      <form action="/tickets" method="GET" className="relative hidden md:block">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          name="search"
          aria-label="Buscar chamados"
          maxLength={100}
          placeholder="Buscar chamados..."
          className="w-64 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-indigo-500"
        />
      </form>
    </header>
  );
}
