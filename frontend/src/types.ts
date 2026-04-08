export type LeadStatus = "novo" | "em_atendimento" | "finalizado";
export type ConversationMode = "bot" | "humano";
export type Origem = "whatsapp" | "instagram" | "facebook";
export type MessageType = "cliente" | "atendente" | "bot";

export interface Lead {
  id: string;
  nome: string;
  contato: string;
  origem: Origem;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
  modo?: ConversationMode;
  lastMessage?: {
    conteudo: string;
    tipo: MessageType;
    createdAt: string;
  } | null;
  unread?: boolean;
}

export interface Message {
  id: string;
  leadId: string;
  conversationId?: string;
  conteudo: string;
  tipo: MessageType;
  createdAt: string;
  lido?: boolean;
}

export interface Conversation {
  leadId: string;
  modo: ConversationMode;
  createdAt: string;
  updatedAt: string;
  lead: Lead;
  messages: Message[];
}
