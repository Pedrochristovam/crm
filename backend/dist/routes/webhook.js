"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const socket_1 = require("../realtime/socket");
const router = (0, express_1.Router)();
router.post("/mensagem", async (req, res, next) => {
    try {
        const { nome, contato, mensagem, origem } = req.body;
        if (!contato || !mensagem || !origem) {
            return res.status(400).json({ error: "contato, mensagem e origem são obrigatórios" });
        }
        let lead = await prisma_1.prisma.lead.findFirst({
            where: { contato },
            include: {
                conversation: true,
            },
        });
        if (!lead) {
            lead = await prisma_1.prisma.lead.create({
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
            (0, socket_1.getIO)().emit("lead:update", {
                id: lead.id,
                nome: lead.nome,
                contato: lead.contato,
                origem: lead.origem,
                status: lead.status,
                modo: lead.conversation?.modo ?? "bot",
            });
        }
        const conversation = await prisma_1.prisma.conversation.findUnique({ where: { leadId: lead.id } });
        if (!conversation) {
            return res.status(400).json({ error: "Conversa não encontrada para o lead" });
        }
        const createdMessage = await prisma_1.prisma.message.create({
            data: {
                leadId: lead.id,
                conversationId: conversation.id,
                conteudo: mensagem,
                tipo: "cliente",
            },
        });
        await prisma_1.prisma.conversation.update({
            where: { id: conversation.id },
            data: { updatedAt: new Date() },
        });
        (0, socket_1.getIO)().to(`lead:${lead.id}`).emit("message:new", createdMessage);
        (0, socket_1.getIO)().emit("lead:update", { leadId: lead.id, lastMessage: createdMessage });
        // Auto response if modo bot
        if (lead.conversation?.modo === "bot") {
            const autoContent = `Auto: recebemos sua mensagem "${mensagem}". Em breve retornaremos.`;
            const botMessage = await prisma_1.prisma.message.create({
                data: {
                    leadId: lead.id,
                    conversationId: conversation.id,
                    conteudo: autoContent,
                    tipo: "bot",
                },
            });
            await prisma_1.prisma.conversation.update({
                where: { id: conversation.id },
                data: { updatedAt: new Date() },
            });
            (0, socket_1.getIO)().to(`lead:${lead.id}`).emit("message:new", botMessage);
            (0, socket_1.getIO)().emit("lead:update", { leadId: lead.id, lastMessage: botMessage });
        }
        res.json({ ok: true });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
