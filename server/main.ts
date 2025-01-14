import { createServer } from "./server";

const server = createServer({
  dev: process.env.NODE_ENV === "development",
  port: 3001,
  prefix: "/trpc",
});

void server.start();
