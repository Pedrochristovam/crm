"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSocket = exports.getIO = void 0;
const socket_io_1 = require("socket.io");
let io = null;
const getIO = () => {
    if (!io) {
        throw new Error("Socket.io not initialized");
    }
    return io;
};
exports.getIO = getIO;
const setupSocket = (server, allowedOrigins) => {
    io = new socket_io_1.Server(server, {
        cors: {
            origin: allowedOrigins,
            methods: ["GET", "POST", "PATCH"],
        },
    });
    io.on("connection", (socket) => {
        socket.on("joinLead", (leadId) => {
            socket.join(`lead:${leadId}`);
        });
        socket.on("leaveLead", (leadId) => {
            socket.leave(`lead:${leadId}`);
        });
    });
    return io;
};
exports.setupSocket = setupSocket;
