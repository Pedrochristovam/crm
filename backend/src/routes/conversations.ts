import { Router } from "express";
import type { ConversationMode } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { serializeConversation, serializeLead } from "./serializers";
import { getIO } from "../realtime/socket";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    const conversations = await prisma.conversation.findMany({
      include: {
        lead: {
          include: {
            conversation: true,
            messages: { orderBy: { createdAt: "desc" }, take: 1 },
          },
        },
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    res.json(conversations.map(serializeConversation));
  } catch (err) {
    next(err);
  }
});

router.get("/:leadId", async (req, res, next) => {
  try {
    const conversation = await prisma.conversation.findUnique({
      where: { leadId: req.params.leadId },
      include: {
        lead: {
          include: {
            conversation: true,
            messages: { orderBy: { createdAt: "desc" }, take: 1 },
          },
        },
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!conversation) {
      return res.status(404).json({ error: "Conversa não encontrada" });
    }

    res.json(serializeConversation(conversation));
  } catch (err) {
    next(err);
  }
});

router.patch("/:leadId/modo", async (req, res, next) => {
  try {
    const { modo } = req.body as { modo?: ConversationMode };
    if (!modo) {
      return res.status(400).json({ error: "modo é obrigatório (bot|humano)" });
    }

    const conversation = await prisma.conversation.update({
      where: { leadId: req.params.leadId },
      data: { modo },
      include: {
        lead: {
          include: {
            conversation: true,
            messages: { orderBy: { createdAt: "desc" }, take: 1 },
          },
        },
        messages: { orderBy: { createdAt: "asc" } },
      },
    });

    const payload = serializeConversation(conversation);
    getIO().emit("conversation:update", payload);
    // also emit lead summary update for sidebar/status
    getIO().emit("lead:update", serializeLead(conversation.lead));
    res.json(payload);
  } catch (err) {
    next(err);
  }
});

export default router;
