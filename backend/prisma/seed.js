"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
require("dotenv/config");
const prisma = new client_1.PrismaClient();
async function main() {
    await prisma.message.deleteMany();
    await prisma.conversation.deleteMany();
    await prisma.lead.deleteMany();
    const leadsData = [
        {
            nome: "Alice Martins",
            contato: "alice@empresa.com",
            origem: client_1.Origem.instagram,
            status: client_1.LeadStatus.novo,
            modo: client_1.ConversationMode.bot,
            mensagens: [
                { conteudo: "Oi, quero saber sobre planos", tipo: client_1.MessageType.cliente },
                { conteudo: "Auto: Obrigado por chamar, já te retorno!", tipo: client_1.MessageType.bot },
            ],
        },
        {
            nome: "Bruno Silva",
            contato: "+55 11 99999-9999",
            origem: client_1.Origem.whatsapp,
            status: client_1.LeadStatus.em_atendimento,
            modo: client_1.ConversationMode.humano,
            mensagens: [
                { conteudo: "Preciso de ajuda no onboarding", tipo: client_1.MessageType.cliente },
                { conteudo: "Claro, posso assumir seu caso", tipo: client_1.MessageType.atendente },
            ],
        },
        {
            nome: "Carla Souza",
            contato: "@carlinha",
            origem: client_1.Origem.facebook,
            status: client_1.LeadStatus.finalizado,
            modo: client_1.ConversationMode.humano,
            mensagens: [
                { conteudo: "Fechamos, obrigada!", tipo: client_1.MessageType.cliente },
                { conteudo: "Perfeito, qualquer coisa me chama", tipo: client_1.MessageType.atendente },
            ],
        },
        {
            nome: "Diego Rocha",
            contato: "diego@dominio.com",
            origem: client_1.Origem.instagram,
            status: client_1.LeadStatus.novo,
            modo: client_1.ConversationMode.bot,
            mensagens: [
                { conteudo: "Quais canais vocês atendem?", tipo: client_1.MessageType.cliente },
                { conteudo: "Auto: Atendemos WhatsApp, Instagram e Facebook.", tipo: client_1.MessageType.bot },
            ],
        },
        {
            nome: "Elisa Prado",
            contato: "elisa@lead.com",
            origem: client_1.Origem.whatsapp,
            status: client_1.LeadStatus.em_atendimento,
            modo: client_1.ConversationMode.humano,
            mensagens: [
                { conteudo: "Alguma novidade do contrato?", tipo: client_1.MessageType.cliente },
                { conteudo: "Estamos revisando, retorno já", tipo: client_1.MessageType.atendente },
            ],
        },
    ];
    for (const leadData of leadsData) {
        const lead = await prisma.lead.create({
            data: {
                nome: leadData.nome,
                contato: leadData.contato,
                origem: leadData.origem,
                status: leadData.status,
                conversation: {
                    create: {
                        modo: leadData.modo,
                    },
                },
            },
            include: { conversation: true },
        });
        for (const msg of leadData.mensagens) {
            await prisma.message.create({
                data: {
                    leadId: lead.id,
                    conversationId: lead.conversation.id,
                    conteudo: msg.conteudo,
                    tipo: msg.tipo,
                },
            });
        }
    }
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
