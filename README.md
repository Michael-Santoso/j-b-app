# Job Application Helper

Monorepo containing:

- `apps/web`: Next.js web app for job tracking, review queue, and application history
- `apps/extension`: WXT browser extension for capturing job-application context
- `packages/shared`: shared schemas and extraction helpers
- `packages/storage`: storage abstractions and in-memory repository for local development

## Getting started

1. Install dependencies with `npm install`
2. Start the web app with `npm run dev:web`
3. Start the extension with `npm run dev:extension`

## Current status

This scaffold implements the first end-to-end flow:

- capture job metadata, HTML, and screenshot in the extension
- review extracted fields before submission
- send the payload to the web app ingestion API
- dedupe and store the job as applied
- show captures and uncertain items in the web app review queue
