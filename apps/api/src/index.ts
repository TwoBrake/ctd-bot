// Resources
import { Hono } from "hono";
import { logger } from "hono/logger";
import { serve } from "@hono/node-server";
import { env } from "@bot/utility";

// Routes
import auth from "./routes/auth";
import consola from "consola";

/* Create base router. */
const app = new Hono();

/* Logging Middleware */
app.use(
  logger((message, ...rest) => {
    consola.info(message, ...rest);
  })
);

/* Set Sub-Routes */
app.route("/auth", auth);

/* Start HTTP server. */
serve(
  {
    fetch: app.fetch,
    port: env.API_PORT
  },
  data => {
    consola.success(
      `API server successfully started internally on port ${data.port} (${env.API_BASE_URL}).`
    );
  }
);
