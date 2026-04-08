import { Router } from "express";
import type { MessageType } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { getIO } from "../realtime/socket";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const { leadId, conteudo, tipo } = req.body as {
      leadId?: string;
      conteudo?: string;
      tipo?: MessageType;
    };

    if (!leadId || !conteudo || !tipo) {
      return res.status(400).json({ error: "leadId, conteudo e tipo são obrigatórios" });
    }

    const conversation = await prisma.conversation.findUnique({
      where: { leadId },
    });
    if (!conversation) {
      return res.status(404).json({ error: "Conversa não encontrada" });
    }

    const message = await prisma.message.create({
      data: {
        leadId,
        conversationId: conversation.id,
        conteudo,
        tipo,
      },
    });

    // bump updatedAt on conversation
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });

    getIO().to(`lead:${leadId}`).emit("message:new", message);
    getIO().emit("lead:update", { leadId, lastMessage: message });
    res.status(201).json(message);
  } catch (err) {
    next(err);
  }
});

export default router;
