export const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://rabbitmq:5672";

export const MAIN_EXCHANGE = "tasks_exchange";
export const MAIN_QUEUE = "tasks_queue";
export const MAIN_ROUTING_KEY = "task.process";

export const DLX_EXCHANGE = "tasks_dlx_exchange";
export const DLQ_QUEUE = "tasks_dead_letter_queue";
export const DLQ_ROUTING_KEY = "task.dead";

export const MAX_RETRIES = 3;
