import express from "express";
import cors from "cors";
import { env } from "./config/env";
import leadsRouter from "./routes/leads";
import conversationsRouter from "./routes/conversations";
import messagesRouter from "./routes/messages";
import webhookRouter from "./routes/webhook";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(
  cors({
    origin: env.allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/leads", leadsRouter);
app.use("/conversas", conversationsRouter);
app.use("/mensagens", messagesRouter);
app.use("/webhook", webhookRouter);

app.use(errorHandler);

export default app;
