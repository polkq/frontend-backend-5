import express from "express";
import { randomUUID } from "node:crypto";
import {
  MAIN_EXCHANGE,
  MAIN_ROUTING_KEY
} from "./config.js";
import { assertTopology, createChannel } from "./rabbit.js";

const PORT = Number(process.env.PORT || 3001);

const app = express();
app.use(express.json());

const { connection, channel } = await createChannel();
await assertTopology(channel);

app.post("/tasks", async (req, res) => {
  const { type, payload } = req.body ?? {};

  if (!type || typeof type !== "string") {
    return res.status(400).json({ error: "Field 'type' is required" });
  }

  const task = {
    id: randomUUID(),
    type,
    payload: payload ?? {},
    createdAt: new Date().toISOString()
  };

  channel.publish(
    MAIN_EXCHANGE,
    MAIN_ROUTING_KEY,
    Buffer.from(JSON.stringify(task)),
    { persistent: true, contentType: "application/json" }
  );

  return res.status(202).json({
    status: "queued",
    queue: "tasks_queue",
    task
  });
});

app.get("/health", (_, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`[Producer API] Listening on port ${PORT}`);
});

process.on("SIGINT", async () => {
  await channel.close();
  await connection.close();
  process.exit(0);
});
