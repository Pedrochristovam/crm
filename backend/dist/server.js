"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = require("http");
const app_1 = __importDefault(require("./app"));
const env_1 = require("./config/env");
const socket_1 = require("./realtime/socket");
const server = (0, http_1.createServer)(app_1.default);
(0, socket_1.setupSocket)(server, env_1.env.allowedOrigins);
server.listen(env_1.env.port, () => {
    console.log(`API listening on http://localhost:${env_1.env.port}`);
});
