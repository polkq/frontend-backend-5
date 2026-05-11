import amqplib from "amqplib";
import {
  DLQ_QUEUE,
  DLQ_ROUTING_KEY,
  DLX_EXCHANGE,
  MAIN_EXCHANGE,
  MAIN_QUEUE,
  MAIN_ROUTING_KEY,
  RABBITMQ_URL
} from "./config.js";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function createChannel() {
  const maxAttempts = 10;
  let attempt = 0;

  while (attempt < maxAttempts) {
    try {
      const connection = await amqplib.connect(RABBITMQ_URL);
      const channel = await connection.createChannel();
      return { connection, channel };
    } catch (error) {
      attempt += 1;
      if (attempt >= maxAttempts) throw error;
      const delay = 1000 * attempt;
      console.warn(
        `[RabbitMQ] Connection failed (${attempt}/${maxAttempts}). Retry in ${delay}ms`
      );
      await sleep(delay);
    }
  }
}

export async function assertTopology(channel) {
  await channel.assertExchange(MAIN_EXCHANGE, "direct", { durable: true });
  await channel.assertExchange(DLX_EXCHANGE, "direct", { durable: true });

  await channel.assertQueue(DLQ_QUEUE, { durable: true });
  await channel.bindQueue(DLQ_QUEUE, DLX_EXCHANGE, DLQ_ROUTING_KEY);

  await channel.assertQueue(MAIN_QUEUE, {
    durable: true,
    arguments: {
      "x-dead-letter-exchange": DLX_EXCHANGE,
      "x-dead-letter-routing-key": DLQ_ROUTING_KEY
    }
  });
  await channel.bindQueue(MAIN_QUEUE, MAIN_EXCHANGE, MAIN_ROUTING_KEY);
}
