"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const serializers_1 = require("./serializers");
const socket_1 = require("../realtime/socket");
const router = (0, express_1.Router)();
router.get("/", async (_req, res, next) => {
    try {
        const conversations = await prisma_1.prisma.conversation.findMany({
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
        res.json(conversations.map(serializers_1.serializeConversation));
    }
    catch (err) {
        next(err);
    }
});
router.get("/:leadId", async (req, res, next) => {
    try {
        const conversation = await prisma_1.prisma.conversation.findUnique({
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
        res.json((0, serializers_1.serializeConversation)(conversation));
    }
    catch (err) {
        next(err);
    }
});
router.patch("/:leadId/modo", async (req, res, next) => {
    try {
        const { modo } = req.body;
        if (!modo) {
            return res.status(400).json({ error: "modo é obrigatório (bot|humano)" });
        }
        const conversation = await prisma_1.prisma.conversation.update({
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
        const payload = (0, serializers_1.serializeConversation)(conversation);
        (0, socket_1.getIO)().emit("conversation:update", payload);
        // also emit lead summary update for sidebar/status
        (0, socket_1.getIO)().emit("lead:update", (0, serializers_1.serializeLead)(conversation.lead));
        res.json(payload);
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
