"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.serializeConversation = exports.serializeLead = void 0;
const serializeLead = (lead) => {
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
exports.serializeLead = serializeLead;
const serializeConversation = (conversation) => {
    return {
        leadId: conversation.leadId,
        modo: conversation.modo,
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
        lead: (0, exports.serializeLead)(conversation.lead),
        messages: conversation.messages
            .map((m) => ({
            ...m,
        }))
            .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()),
    };
};
exports.serializeConversation = serializeConversation;
