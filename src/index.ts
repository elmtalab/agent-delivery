import type { QueueMessageBatch } from "@cloudflare/workers-types";

type Env = {
  WEBHOOK_URL?: string;
};

type WebhookPayload = {
  queue: string;
  messageId: string;
  timestamp: string;
  attempts: number;
  body: unknown;
};

async function forwardMessage(
  webhookUrl: string,
  payload: WebhookPayload
): Promise<Response> {
  return fetch(webhookUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export default {
  async queue(batch: QueueMessageBatch<unknown>, env: Env): Promise<void> {
    const webhookUrl = env.WEBHOOK_URL;

    if (!webhookUrl) {
      console.error("WEBHOOK_URL is not configured.");
      for (const message of batch.messages) {
        message.retry();
      }
      return;
    }

    const queueName = batch.queue ?? "transcripts-queue";

    await Promise.all(
      batch.messages.map(async (message) => {
        const payload: WebhookPayload = {
          queue: queueName,
          messageId: message.id,
          timestamp: message.timestamp,
          attempts: message.attempts,
          body: message.body,
        };

        try {
          const response = await forwardMessage(webhookUrl, payload);

          if (!response.ok) {
            throw new Error(`Webhook responded with status ${response.status}`);
          }

          message.ack();
        } catch (error) {
          console.error(`Failed to forward message ${message.id}:`, error);
          message.retry();
        }
      })
    );
  },
};
