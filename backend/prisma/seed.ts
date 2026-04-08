import { PrismaClient, LeadStatus, Origem, MessageType, ConversationMode } from "@prisma/client";
import "dotenv/config";

const prisma = new PrismaClient();

async function main() {
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.lead.deleteMany();

  const leadsData = [
    {
      nome: "Alice Martins",
      contato: "alice@empresa.com",
      origem: Origem.instagram,
      status: LeadStatus.novo,
      modo: ConversationMode.bot,
      mensagens: [
        { conteudo: "Oi, quero saber sobre planos", tipo: MessageType.cliente },
        { conteudo: "Auto: Obrigado por chamar, já te retorno!", tipo: MessageType.bot },
      ],
    },
    {
      nome: "Bruno Silva",
      contato: "+55 11 99999-9999",
      origem: Origem.whatsapp,
      status: LeadStatus.em_atendimento,
      modo: ConversationMode.humano,
      mensagens: [
        { conteudo: "Preciso de ajuda no onboarding", tipo: MessageType.cliente },
        { conteudo: "Claro, posso assumir seu caso", tipo: MessageType.atendente },
      ],
    },
    {
      nome: "Carla Souza",
      contato: "@carlinha",
      origem: Origem.facebook,
      status: LeadStatus.finalizado,
      modo: ConversationMode.humano,
      mensagens: [
        { conteudo: "Fechamos, obrigada!", tipo: MessageType.cliente },
        { conteudo: "Perfeito, qualquer coisa me chama", tipo: MessageType.atendente },
      ],
    },
    {
      nome: "Diego Rocha",
      contato: "diego@dominio.com",
      origem: Origem.instagram,
      status: LeadStatus.novo,
      modo: ConversationMode.bot,
      mensagens: [
        { conteudo: "Quais canais vocês atendem?", tipo: MessageType.cliente },
        { conteudo: "Auto: Atendemos WhatsApp, Instagram e Facebook.", tipo: MessageType.bot },
      ],
    },
    {
      nome: "Elisa Prado",
      contato: "elisa@lead.com",
      origem: Origem.whatsapp,
      status: LeadStatus.em_atendimento,
      modo: ConversationMode.humano,
      mensagens: [
        { conteudo: "Alguma novidade do contrato?", tipo: MessageType.cliente },
        { conteudo: "Estamos revisando, retorno já", tipo: MessageType.atendente },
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
          conversationId: lead.conversation!.id,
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
