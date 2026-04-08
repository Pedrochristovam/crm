import { Router } from "express";
import type { LeadStatus, Origem } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { serializeLead } from "./serializers";
import { getIO } from "../realtime/socket";
import { stringify } from "csv-stringify/sync";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    const leads = await prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        conversation: true,
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });
    res.json(leads.map(serializeLead));
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { nome, contato, origem } = req.body as {
      nome?: string;
      contato?: string;
      origem?: Origem;
    };

    if (!nome || !contato || !origem) {
      return res.status(400).json({ error: "nome, contato e origem são obrigatórios" });
    }

    const lead = await prisma.lead.create({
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

    getIO().emit("lead:update", serializeLead(lead));
    res.status(201).json(serializeLead(lead));
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const lead = await prisma.lead.findUnique({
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

    res.json(serializeLead(lead));
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/status", async (req, res, next) => {
  try {
    const { status } = req.body as { status?: LeadStatus };

    if (!status) {
      return res.status(400).json({ error: "status é obrigatório" });
    }

    const lead = await prisma.lead.update({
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

    const payload = serializeLead(lead);
    getIO().emit("lead:update", payload);
    res.json(payload);
  } catch (err) {
    next(err);
  }
});

// Importar leads via JSON (pré-processado no frontend a partir de CSV/XLSX)
router.post("/import", async (req, res, next) => {
  try {
    const { leads } = req.body as {
      leads?: { nome: string; contato: string; origem: Origem; status?: LeadStatus }[];
    };
    if (!leads || !Array.isArray(leads) || leads.length === 0) {
      return res.status(400).json({ error: "Nenhum lead enviado" });
    }
    const created: any[] = [];
    for (const item of leads) {
      if (!item.nome || !item.contato || !item.origem) continue;
      const lead = await prisma.lead.create({
        data: {
          nome: item.nome,
          contato: item.contato,
          origem: item.origem,
          status: item.status ?? "novo",
          conversation: { create: { modo: "bot" } },
        },
        include: { conversation: true, messages: { orderBy: { createdAt: "desc" }, take: 1 } },
      });
      created.push(serializeLead(lead));
      getIO().emit("lead:update", serializeLead(lead));
    }
    res.status(201).json({ imported: created.length, leads: created });
  } catch (err) {
    next(err);
  }
});

// Exportar leads em CSV
router.get("/export", async (_req, res, next) => {
  try {
    const leads = await prisma.lead.findMany({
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
    const csv = stringify(records, { header: true, delimiter: ";" });
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", "attachment; filename=leads.csv");
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

export default router;
