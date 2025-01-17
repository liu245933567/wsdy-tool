import { createServer } from "./server";

const server = createServer({
  // eslint-disable-next-line turbo/no-undeclared-env-vars
  dev: process.env.NODE_ENV === "development",
  port: 3001,
  prefix: "/trpc",
});

void server.start();
