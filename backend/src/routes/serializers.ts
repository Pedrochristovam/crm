import type { Conversation, Lead, Message } from "@prisma/client";

type LeadWithRelations = Lead & {
  conversation?: Conversation | null;
  messages?: Message[];
};

type ConversationWithMessages = Conversation & {
  lead: Lead;
  messages: Message[];
};

export const serializeLead = (lead: LeadWithRelations) => {
  const lastMessage = lead.messages?.[0];
  return {
    id: lead.id,
    nome: lead.nome,
    contato: lead.contato,
    origem: lead.origem,
    status: lead.status,
    createdAt: lead.createdAt,
    updatedAt: lead.updatedAt,
    modo: lead.conversation?.modo ?? "bot",
    lastMessage: lastMessage
      ? {
        conteudo: lastMessage.conteudo,
        tipo: lastMessage.tipo,
        createdAt: lastMessage.createdAt,
      }
      : null,
  };
};

export const serializeConversation = (conversation: ConversationWithMessages) => {
  return {
    leadId: conversation.leadId,
    modo: conversation.modo,
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
    lead: serializeLead(conversation.lead),
    messages: conversation.messages
      .map((m) => ({
        ...m,
      }))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()),
  };
};
