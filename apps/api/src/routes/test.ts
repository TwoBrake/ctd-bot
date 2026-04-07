// Resources
import { Hono } from "hono";

/* Initialize Route */
const test = new Hono();

/* Create root route for sub route. */
test.get("/", ctx => ctx.text("test route!!!"));

/* Export Route */
export default test;
