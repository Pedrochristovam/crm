"use client";
import useSWR from "swr";
import { Lead } from "@/types";
import { fetcher } from "@/lib/fetcher";
import { useMemo, useState } from "react";

const statusLabels: Record<Lead["status"], string> = {
  novo: "Novo",
  em_atendimento: "Em atendimento",
  finalizado: "Finalizado",
};

export default function LeadsPage() {
  const { data: leads } = useSWR<Lead[]>("/leads", fetcher);
  const [filter, setFilter] = useState<Lead["status"] | "todos">("todos");

  const filtered = useMemo(() => {
    if (!leads) return [];
    if (filter === "todos") return leads;
    return leads.filter((l) => l.status === filter);
  }, [filter, leads]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Leads</h1>
        <div className="flex gap-2">
          {(["todos", "novo", "em_atendimento", "finalizado"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`btn ${filter === s ? "bg-primary text-white" : "btn-ghost"}`}
            >
              {s === "todos" ? "Todos" : statusLabels[s as Lead["status"]]}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-600">
            <tr>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Contato</th>
              <th className="px-4 py-3">Origem</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Última mensagem</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((lead) => (
              <tr key={lead.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{lead.nome}</td>
                <td className="px-4 py-3 text-gray-600">{lead.contato}</td>
                <td className="px-4 py-3 capitalize text-gray-600">{lead.origem}</td>
                <td className="px-4 py-3">
                  <span className="pill bg-gray-100 text-gray-700">{statusLabels[lead.status]}</span>
                </td>
                <td className="px-4 py-3 text-gray-600 truncate max-w-xs">
                  {lead.lastMessage?.conteudo ?? "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <a className="text-primary text-sm" href={`/chat?lead=${lead.id}`}>
                    Abrir chat
                  </a>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-gray-500" colSpan={6}>
                  Nenhum lead encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
