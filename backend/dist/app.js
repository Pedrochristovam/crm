"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const env_1 = require("./config/env");
const leads_1 = __importDefault(require("./routes/leads"));
const conversations_1 = __importDefault(require("./routes/conversations"));
const messages_1 = __importDefault(require("./routes/messages"));
const webhook_1 = __importDefault(require("./routes/webhook"));
const errorHandler_1 = require("./middleware/errorHandler");
const app = (0, express_1.default)();
app.use((0, cors_1.default)({
    origin: env_1.env.allowedOrigins,
    credentials: true,
}));
app.use(express_1.default.json());
app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});
app.use("/leads", leads_1.default);
app.use("/conversas", conversations_1.default);
app.use("/mensagens", messages_1.default);
app.use("/webhook", webhook_1.default);
app.use(errorHandler_1.errorHandler);
exports.default = app;
