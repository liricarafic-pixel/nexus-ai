# NEXUS AI — Mobile 0.3.2

NEXUS AI is an early, installable web-app prototype designed for iPhone first, with Android and Windows support planned.

## Current features
- Dark interface with blue and purple accents.
- Local chat history in the browser.
- Local memory notes.
- Local knowledge-base notes.
- Export and restore a JSON backup.
- Offline app shell through a service worker.

## Important status
The AI model/backend is **not connected yet**. Chat replies are currently demonstration messages; this version does not provide real AI inference. Memory, knowledge-base entries, and chat history are stored locally on the device and are not synchronized between devices.

## Run locally
Serve this folder from a local web server. A secure HTTPS origin (or localhost) is required for service-worker features.

## Publish
The repository includes a GitHub Actions workflow at `.github/workflows/deploy.yml` intended to publish the static app to GitHub Pages when Pages is enabled for the repository.

## Project direction
The next major milestone is a real backend with one configurable AI model, followed by secure accounts and cross-device synchronization. A genuinely free, unlimited hosted AI service cannot be assumed; the backend/model choice must be made before connecting inference.
