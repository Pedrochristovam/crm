import { Server, Socket } from "socket.io";

let io: Server | null = null;

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};

export const setupSocket = (server: any, allowedOrigins: string[]) => {
  io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST", "PATCH"],
    },
  });

  io.on("connection", (socket: Socket) => {
    socket.on("joinLead", (leadId: string) => {
      socket.join(`lead:${leadId}`);
    });

    socket.on("leaveLead", (leadId: string) => {
      socket.leave(`lead:${leadId}`);
    });
  });

  return io;
};
