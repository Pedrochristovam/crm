"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const socket_1 = require("../realtime/socket");
const router = (0, express_1.Router)();
router.post("/", async (req, res, next) => {
    try {
        const { leadId, conteudo, tipo } = req.body;
        if (!leadId || !conteudo || !tipo) {
            return res.status(400).json({ error: "leadId, conteudo e tipo são obrigatórios" });
        }
        const conversation = await prisma_1.prisma.conversation.findUnique({
            where: { leadId },
        });
        if (!conversation) {
            return res.status(404).json({ error: "Conversa não encontrada" });
        }
        const message = await prisma_1.prisma.message.create({
            data: {
                leadId,
                conversationId: conversation.id,
                conteudo,
                tipo,
            },
        });
        // bump updatedAt on conversation
        await prisma_1.prisma.conversation.update({
            where: { id: conversation.id },
            data: { updatedAt: new Date() },
        });
        (0, socket_1.getIO)().to(`lead:${leadId}`).emit("message:new", message);
        (0, socket_1.getIO)().emit("lead:update", { leadId, lastMessage: message });
        res.status(201).json(message);
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
