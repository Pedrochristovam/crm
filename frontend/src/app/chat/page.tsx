/* eslint-disable react-hooks/exhaustive-deps */
"use client";
import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { Lead, Conversation, Message, ConversationMode } from "@/types";
import { LeadList } from "@/components/chat/LeadList";
import { MessageList } from "@/components/chat/MessageList";
import { MessageInput } from "@/components/chat/MessageInput";
import { getSocket } from "@/lib/socket";
import { API_URL } from "@/lib/api";

export default function ChatPage() {
  const { data: leads, mutate: mutateLeads } = useSWR<Lead[]>("/leads", fetcher);
  const [activeLead, setActiveLead] = useState<Lead | null>(null);
  const { data: conversation, mutate: mutateConversation } = useSWR<Conversation>(
    activeLead ? `/conversas/${activeLead.id}` : null,
    fetcher
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const leadParam = params.get("lead");
    if (leadParam && leads) {
      const found = leads.find((l) => l.id === leadParam);
      if (found) setActiveLead(found);
    }
  }, [leads]);

  useEffect(() => {
    const socket = getSocket();

    socket.on("lead:update", (payload) => {
      mutateLeads(
        (prev) => {
          if (!prev) return prev;
          const idx = prev.findIndex((l) => l.id === payload.id || l.id === payload.leadId);
          if (idx >= 0) {
            const updated = [...prev];
            updated[idx] = { ...updated[idx], ...payload, unread: true };
            return updated;
          }
          return prev;
        },
        { revalidate: true }
      );
    });

    socket.on("message:new", (message: Message) => {
      mutateConversation(
        (prev) => {
          if (!prev) return prev;
          return { ...prev, messages: [...prev.messages, message] };
        },
        { revalidate: true }
      );

      mutateLeads(
        (prev) => {
          if (!prev) return prev;
          return prev.map((lead) =>
            lead.id === message.leadId
              ? { ...lead, lastMessage: message, unread: activeLead?.id !== message.leadId }
              : lead
          );
        },
        { revalidate: false }
      );
    });

    return () => {
      socket.off("lead:update");
      socket.off("message:new");
    };
  }, [mutateConversation, mutateLeads, activeLead?.id]);

  useEffect(() => {
    const socket = getSocket();
    if (activeLead) {
      socket.emit("joinLead", activeLead.id);
    }
    return () => {
      if (activeLead) {
        socket.emit("leaveLead", activeLead.id);
      }
    };
  }, [activeLead?.id]);

  const sortedLeads = useMemo(
    () =>
      [...(leads ?? [])].sort((a, b) =>
        (b.lastMessage?.createdAt ?? b.createdAt).localeCompare(a.lastMessage?.createdAt ?? a.createdAt)
      ),
    [leads]
  );

  const handleSend = async (text: string) => {
    if (!activeLead) return;
    await fetch(`${API_URL}/mensagens`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId: activeLead.id, conteudo: text, tipo: "atendente" }),
    });
  };

  const toggleModo = async (modo: ConversationMode) => {
    if (!activeLead) return;
    await fetch(`${API_URL}/conversas/${activeLead.id}/modo`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ modo }),
    });
    mutateConversation();
    mutateLeads();
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-[360px_1fr] h-[85vh] bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-lg shadow-gray-100">
      <div className="bg-white">
        <LeadList leads={sortedLeads} activeLeadId={activeLead?.id ?? null} onSelect={setActiveLead} />
      </div>
      <div className="flex flex-col">
        {activeLead && conversation ? (
          <>
            <div className="border-b border-gray-200 px-4 py-3 flex items-center justify-between bg-gray-50">
              <div>
                <div className="font-semibold text-gray-900">{activeLead.nome}</div>
                <div className="text-sm text-gray-500">{activeLead.contato}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="pill bg-gray-100 text-gray-700">
                  Modo: {conversation.modo === "bot" ? "BOT" : "HUMANO"}
                </span>
                {conversation.modo === "bot" ? (
                  <button className="btn-primary" onClick={() => toggleModo("humano")}>
                    Assumir atendimento
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button className="btn-primary" onClick={() => handleSend("Mensagem rápida: Olá, posso ajudar?")}>
                      Resposta rápida
                    </button>
                    <button className="btn-ghost" onClick={() => toggleModo("bot")}>
                      Voltar para BOT
                    </button>
                  </div>
                )}
              </div>
            </div>
            <MessageList messages={conversation.messages} />
            <MessageInput onSend={handleSend} />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Selecione um lead para conversar.
          </div>
        )}
      </div>
    </div>
  );
}
