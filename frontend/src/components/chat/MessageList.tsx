"use client";
"use client";
import { Message } from "@/types";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface Props {
  messages: Message[];
}

const badgeColor: Record<Message["tipo"], string> = {
  cliente: "bg-gray-200 text-gray-800",
  atendente: "bg-primary text-white",
  bot: "bg-blue-100 text-blue-700",
};

export function MessageList({ messages }: Props) {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-gray-50">
      {messages.map((msg) => (
        <div key={msg.id} className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className={cn("pill", badgeColor[msg.tipo])}>{msg.tipo.toUpperCase()}</span>
            <span className="text-xs text-gray-400">{format(new Date(msg.createdAt), "HH:mm dd/MM")}</span>
          </div>
          <div className="rounded-lg bg-white border border-gray-200 px-3 py-2 shadow-sm text-sm text-gray-800">
            {msg.conteudo}
          </div>
        </div>
      ))}
      {messages.length === 0 && <div className="text-sm text-gray-500">Nenhuma mensagem.</div>}
    </div>
  );
}
