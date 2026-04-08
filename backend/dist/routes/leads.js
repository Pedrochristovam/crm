"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const serializers_1 = require("./serializers");
const socket_1 = require("../realtime/socket");
const sync_1 = require("csv-stringify/sync");
const router = (0, express_1.Router)();
router.get("/", async (_req, res, next) => {
    try {
        const leads = await prisma_1.prisma.lead.findMany({
            orderBy: { createdAt: "desc" },
            include: {
                conversation: true,
                messages: {
                    orderBy: { createdAt: "desc" },
                    take: 1,
                },
            },
        });
        res.json(leads.map(serializers_1.serializeLead));
    }
    catch (err) {
        next(err);
    }
});
router.post("/", async (req, res, next) => {
    try {
        const { nome, contato, origem } = req.body;
        if (!nome || !contato || !origem) {
            return res.status(400).json({ error: "nome, contato e origem são obrigatórios" });
        }
        const lead = await prisma_1.prisma.lead.create({
            data: {
                nome,
                contato,
                origem,
                status: "novo",
                conversation: {
                    create: {
                        modo: "bot",
                    },
                },
            },
            include: {
                conversation: true,
                messages: {
                    orderBy: { createdAt: "desc" },
                    take: 1,
                },
            },
        });
        (0, socket_1.getIO)().emit("lead:update", (0, serializers_1.serializeLead)(lead));
        res.status(201).json((0, serializers_1.serializeLead)(lead));
    }
    catch (err) {
        next(err);
    }
});
router.get("/:id", async (req, res, next) => {
    try {
        const lead = await prisma_1.prisma.lead.findUnique({
            where: { id: req.params.id },
            include: {
                conversation: true,
                messages: {
                    orderBy: { createdAt: "desc" },
                    take: 1,
                },
            },
        });
        if (!lead) {
            return res.status(404).json({ error: "Lead não encontrado" });
        }
        res.json((0, serializers_1.serializeLead)(lead));
    }
    catch (err) {
        next(err);
    }
});
router.patch("/:id/status", async (req, res, next) => {
    try {
        const { status } = req.body;
        if (!status) {
            return res.status(400).json({ error: "status é obrigatório" });
        }
        const lead = await prisma_1.prisma.lead.update({
            where: { id: req.params.id },
            data: { status },
            include: {
                conversation: true,
                messages: {
                    orderBy: { createdAt: "desc" },
                    take: 1,
                },
            },
        });
        const payload = (0, serializers_1.serializeLead)(lead);
        (0, socket_1.getIO)().emit("lead:update", payload);
        res.json(payload);
    }
    catch (err) {
        next(err);
    }
});
// Importar leads via JSON (pré-processado no frontend a partir de CSV/XLSX)
router.post("/import", async (req, res, next) => {
    try {
        const { leads } = req.body;
        if (!leads || !Array.isArray(leads) || leads.length === 0) {
            return res.status(400).json({ error: "Nenhum lead enviado" });
        }
        const created = [];
        for (const item of leads) {
            if (!item.nome || !item.contato || !item.origem)
                continue;
            const lead = await prisma_1.prisma.lead.create({
                data: {
                    nome: item.nome,
                    contato: item.contato,
                    origem: item.origem,
                    status: item.status ?? "novo",
                    conversation: { create: { modo: "bot" } },
                },
                include: { conversation: true, messages: { orderBy: { createdAt: "desc" }, take: 1 } },
            });
            created.push((0, serializers_1.serializeLead)(lead));
            (0, socket_1.getIO)().emit("lead:update", (0, serializers_1.serializeLead)(lead));
        }
        res.status(201).json({ imported: created.length, leads: created });
    }
    catch (err) {
        next(err);
    }
});
// Exportar leads em CSV
router.get("/export", async (_req, res, next) => {
    try {
        const leads = await prisma_1.prisma.lead.findMany({
            orderBy: { createdAt: "desc" },
            include: {
                conversation: true,
                messages: { orderBy: { createdAt: "desc" }, take: 1 },
            },
        });
        const records = leads.map((l) => ({
            id: l.id,
            nome: l.nome,
            contato: l.contato,
            origem: l.origem,
            status: l.status,
            createdAt: l.createdAt.toISOString(),
            updatedAt: l.updatedAt.toISOString(),
            modo: l.conversation?.modo ?? "bot",
            ultimaMensagem: l.messages[0]?.conteudo ?? "",
        }));
        const csv = (0, sync_1.stringify)(records, { header: true, delimiter: ";" });
        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader("Content-Disposition", "attachment; filename=leads.csv");
        res.send(csv);
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
