# NEXUS AI — Mobile 0.3.3

NEXUS AI is an early installable web-app prototype designed for iPhone first, with Android and Windows support planned.

## Current features
- Dark interface with blue and purple accents.
- Local chat history, memory notes, and knowledge-base notes.
- JSON backup export and restore.
- Offline app shell through a service worker.
- Chat UI now calls a same-origin `/api/chat` endpoint instead of displaying a fake AI answer.

## AI backend scaffold
- `worker.js` validates requests and calls Cloudflare Workers AI server-side.
- `wrangler.jsonc` configures static assets and the AI binding.
- The configured model is `@cf/meta/llama-3.1-8b-instruct-fast`.
- Deployment instructions are in [AI_BACKEND_SETUP.md](./AI_BACKEND_SETUP.md).

## Important status
The backend code is prepared in the repository but is **not deployed yet**. Until the Worker is deployed and its AI binding is enabled, the chat will report that the AI server is unavailable. The frontend does not contain an API token.

Cloudflare's current published free allocation is 10,000 Workers AI Neurons per day. This is limited free usage, not unlimited AI access. Usage beyond the free allocation can require a paid plan.

Chat history, memory, and knowledge-base entries are stored locally on the device and are not synchronized between devices. Authentication, user-specific rate limits, and production abuse protection still need to be added before public launch.

## GitHub Pages
The repository retains a GitHub Actions workflow for GitHub Pages, but Pages is not confirmed as enabled. The Cloudflare Worker deployment is the intended route for serving both the app and its AI API from one origin.
