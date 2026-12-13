# NEXUS AI — AI backend deployment

This repository now includes a Cloudflare Worker backend using the Workers AI binding.

## What is prepared
- `worker.js`: validates chat input and calls one model through the server-side AI binding.
- `wrangler.jsonc`: configures the static app assets and the AI binding.
- The browser calls `/api/chat` on the same origin. No API token is placed in browser JavaScript.

## Model and free usage
The configured model is `@cf/meta/llama-3.1-8b-instruct-fast`. Cloudflare's current documentation lists this fast variant as active. Workers AI currently includes a free daily allocation of 10,000 Neurons; usage beyond it requires a paid Workers plan. Free usage is limited and can stop when the daily allocation is exhausted. This is not unlimited free AI.

## Deployment still required
A repository commit does not create a Cloudflare account or authorize deployment. To deploy, the account owner must sign in to Cloudflare and deploy this Worker with the AI binding enabled. The configuration is ready for Wrangler:
```bash
npx wrangler deploy
```
Cloudflare CLI sign-in and deployment must be performed by the account owner. Never put Cloudflare API tokens in frontend files or public GitHub commits.

## Security notes
The Worker limits request size, message count, and per-message length. For a public production service, add authenticated users and per-user/IP rate limiting before inviting others to use it.
