// Resources
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { env } from "@bot/utility/env";

// Routes
import auth from "./routes/auth";
import consola from "consola";

/* Create base router. */
const app = new Hono();

/* Allow GET at root route '/'. */
app.get("/", ctx => ctx.text("hi"));

/* Set Sub-Routes */
app.route("/auth", auth);

/* Start HTTP server. */
serve(
  {
    fetch: app.fetch,
    port: env.API_PORT
  },
  data => {
    consola.success(`API server successfully started at http://localhost:${data.port}.`);
  }
);

/* Do Final Exports */
export { app };
