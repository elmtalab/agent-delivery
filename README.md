# Cloudflare Queue Forwarder Worker

This project contains a Cloudflare Worker written in TypeScript. The worker consumes messages from the
`transcripts-queue` queue and forwards each message to a configured webhook endpoint.

## Getting Started

1. Install dependencies (for type checking and local tooling):
   ```bash
   npm install
   ```
2. Update any secrets or environment-specific configuration as needed in `wrangler.toml`.

## Deployment

Deploy the worker with Wrangler:

```bash
wrangler deploy
```

The worker expects the `WEBHOOK_URL` variable (configured in `wrangler.toml`) to point to the desired webhook endpoint.
