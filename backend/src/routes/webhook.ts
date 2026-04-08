import { Router } from "express";
import type { MessageType, Origem } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { getIO } from "../realtime/socket";

const router = Router();

router.post("/mensagem", async (req, res, next) => {
  try {
    const { nome, contato, mensagem, origem } = req.body as {
      nome?: string;
      contato?: string;
      mensagem?: string;
      origem?: Origem;
    };

    if (!contato || !mensagem || !origem) {
      return res.status(400).json({ error: "contato, mensagem e origem são obrigatórios" });
    }

    let lead = await prisma.lead.findFirst({
      where: { contato },
      include: {
        conversation: true,
      },
    });

    if (!lead) {
      lead = await prisma.lead.create({
        data: {
          nome: nome ?? contato,
          contato,
          origem,
          status: "novo",
          conversation: {
            create: { modo: "bot" },
          },
        },
        include: {
          conversation: true,
        },
      });
      getIO().emit("lead:update", {
        id: lead.id,
        nome: lead.nome,
        contato: lead.contato,
        origem: lead.origem,
        status: lead.status,
        modo: lead.conversation?.modo ?? "bot",
      });
    }

    const conversation = await prisma.conversation.findUnique({ where: { leadId: lead.id } });

    if (!conversation) {
      return res.status(400).json({ error: "Conversa não encontrada para o lead" });
    }

    const createdMessage = await prisma.message.create({
      data: {
        leadId: lead.id,
        conversationId: conversation.id,
        conteudo: mensagem,
        tipo: "cliente",
      },
    });

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });

    getIO().to(`lead:${lead.id}`).emit("message:new", createdMessage);
    getIO().emit("lead:update", { leadId: lead.id, lastMessage: createdMessage });

    // Auto response if modo bot
    if (lead.conversation?.modo === "bot") {
      const autoContent = `Auto: recebemos sua mensagem "${mensagem}". Em breve retornaremos.`;
      const botMessage = await prisma.message.create({
        data: {
          leadId: lead.id,
          conversationId: conversation.id,
          conteudo: autoContent,
          tipo: "bot",
        },
      });
      await prisma.conversation.update({
        where: { id: conversation.id },
        data: { updatedAt: new Date() },
      });
      getIO().to(`lead:${lead.id}`).emit("message:new", botMessage);
      getIO().emit("lead:update", { leadId: lead.id, lastMessage: botMessage });
    }

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
