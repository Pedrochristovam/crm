import { createServer } from "http";
import app from "./app";
import { env } from "./config/env";
import { setupSocket } from "./realtime/socket";

const server = createServer(app);
setupSocket(server, env.allowedOrigins);

server.listen(env.port, () => {
  console.log(`API listening on http://localhost:${env.port}`);
});
