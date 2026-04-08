"use client";
"use client";
import { Lead } from "@/types";
import { formatRelative } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface Props {
  leads: Lead[];
  activeLeadId?: string | null;
  onSelect: (lead: Lead) => void;
}

const statusColor: Record<Lead["status"], string> = {
  novo: "bg-green-100 text-green-700",
  em_atendimento: "bg-yellow-100 text-yellow-700",
  finalizado: "bg-gray-100 text-gray-700",
};

export function LeadList({ leads, activeLeadId, onSelect }: Props) {
  return (
    <div className="border-r border-gray-200 h-full flex flex-col bg-white">
      <div className="px-4 py-4 border-b border-gray-200 flex items-center justify-between">
        <div className="text-lg font-semibold text-gray-900">Messages</div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="pill bg-gray-100 text-gray-700">All Chats</span>
          <span className="pill bg-white text-gray-500 border border-gray-200">Unread</span>
          <span className="pill bg-white text-gray-500 border border-gray-200">Bot Active</span>
        </div>
      </div>
      <div className="overflow-y-auto flex-1">
        {leads.map((lead) => (
          <button
            key={lead.id}
            onClick={() => onSelect(lead)}
            className={cn(
              "w-full text-left px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition flex gap-3",
              activeLeadId === lead.id ? "bg-gray-100" : ""
            )}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <div className="font-semibold truncate">{lead.nome}</div>
                <span className={`pill ${statusColor[lead.status]}`}>{lead.status.replace("_", " ")}</span>
                {lead.modo && (
                  <span className="pill bg-primary/10 text-primary">{lead.modo.toUpperCase()}</span>
                )}
              </div>
              <div className="text-sm text-gray-600 truncate">{lead.lastMessage?.conteudo ?? "Sem mensagens"}</div>
              {lead.lastMessage?.createdAt && (
                <div className="text-xs text-gray-400">
                  {formatRelative(new Date(lead.lastMessage.createdAt), new Date(), { locale: ptBR })}
                </div>
              )}
            </div>
            {lead.unread && <span className="w-2 h-2 rounded-full bg-primary mt-2" aria-hidden />}
          </button>
        ))}
        {leads.length === 0 && (
          <div className="p-4 text-sm text-gray-500">Nenhum lead encontrado.</div>
        )}
      </div>
    </div>
  );
}
