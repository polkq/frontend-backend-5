import {
  MAIN_QUEUE,
  MAX_RETRIES
} from "./config.js";
import { assertTopology, createChannel } from "./rabbit.js";

const workerId = process.env.WORKER_ID || process.env.HOSTNAME || "1";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function processTask(task) {
  await sleep(900);
  if (Math.random() < 0.6) {
    throw new Error("Simulated processing failure");
  }
  console.log(`[Worker ${workerId}] Task done: ${task.id} (${task.type})`);
}

const { connection, channel } = await createChannel();
await assertTopology(channel);

channel.prefetch(1);
console.log(`[Worker ${workerId}] Waiting for tasks...`);

channel.consume(MAIN_QUEUE, async (msg) => {
  if (!msg) return;

  const task = JSON.parse(msg.content.toString());
  const retryCount = Number(msg.properties.headers?.["x-retry-count"] || 0);

  console.log(
    `[Worker ${workerId}] Try ${retryCount + 1}/${MAX_RETRIES} for task ${task.id}`
  );

  try {
    await processTask(task);
    channel.ack(msg);
  } catch (error) {
    if (retryCount < MAX_RETRIES) {
      const delayMs = Math.min(1000 * 2 ** retryCount, 8000);
      const jitterMs = Math.floor(Math.random() * 500);
      const totalDelay = delayMs + jitterMs;

      console.warn(
        `[Worker ${workerId}] Retry in ${totalDelay}ms for task ${task.id}: ${error.message}`
      );

      await sleep(totalDelay);

      channel.sendToQueue(MAIN_QUEUE, msg.content, {
        persistent: true,
        contentType: "application/json",
        headers: { "x-retry-count": retryCount + 1 }
      });
      channel.ack(msg);
    } else {
      console.error(
        `[Worker ${workerId}] Max retries reached for task ${task.id}. Send to DLQ.`
      );
      channel.nack(msg, false, false);
    }
  }
});

process.on("SIGINT", async () => {
  await channel.close();
  await connection.close();
  process.exit(0);
});
