# RAG API Assistant

A self-hostable assistant for API documentation. Upload your docs — Markdown, OpenAPI JSON/YAML, PDF, CSV or plain text — and ask questions in plain English. Answers are grounded in your documents, scoped to the file you pick, and streamed back in real time.

Most RAG examples stop at a notebook. This is a complete, runnable app: authentication, persistent chat history, per-document retrieval, streaming responses and a production deploy config — something you can clone and point at your own docs.

## Features

- **Bring your own docs** — `.md`, `.txt`, `.csv`, `.json`, `.yaml`/`.yml` and `.pdf`, up to 10 MB each.
- **Grounded answers** — the model answers only from the most relevant chunks of your documents, plus the conversation so far.
- **Per-document scope** — select a document and retrieval is strictly filtered to it in Qdrant.
- **Streaming** — tokens arrive over Server-Sent Events as they're generated.
- **Pluggable embeddings** — uses OpenAI `text-embedding-3-small` or Google `gemini-embedding-2`, picked from whichever API key you set.
- **Reasoning view** — `<think>` blocks from reasoning models are folded into a collapsible panel.
- **Accounts** — JWT auth; each user only sees their own documents and conversations.

## Architecture

```
Next.js frontend ──REST/SSE──▶ NestJS backend ──▶ PostgreSQL (users, documents, chats)
                                     │
                                     ├──▶ Qdrant (chunk vectors)
                                     ├──▶ OpenAI / Gemini (embeddings)
                                     └──▶ Sarvam AI (answer generation)
```

Upload → parse → split into 1,000-character chunks with 200-character overlap → embed → store in Qdrant.
Question → embed → top-3 chunks from Qdrant + conversation history → prompt → streamed answer.

The full walkthrough is in [ARCHITECTURE.md](ARCHITECTURE.md).

## Tech stack

Next.js 16 · React · Tailwind CSS 4 · Framer Motion · NestJS 11 · Prisma · PostgreSQL · Qdrant · LangChain.js

## Getting started

**Prerequisites:** Node.js 20+, Docker, an OpenAI *or* Gemini API key, and a [Sarvam AI](https://www.sarvam.ai/) API key.

```bash
git clone https://github.com/Kchetan1248/rag-api-assistant.git
cd rag-api-assistant
npm install

# 1. Start PostgreSQL and Qdrant
docker compose up -d

# 2. Configure the backend
cp apps/backend/.env.example apps/backend/.env   # add your API keys
cd apps/backend && npx prisma db push && cd ../..

# 3. Configure the frontend
cp apps/frontend/.env.example apps/frontend/.env.local

# 4. Run both apps
npm run dev
```

Open http://localhost:3000, create an account, upload [`sample_documentation.md`](sample_documentation.md) and try asking *"How do I check a team's status?"*

The backend runs on http://localhost:4000 and exposes `GET /health`, which checks the database, Qdrant and your API keys.

## Configuration

| Variable | Where | Purpose |
|---|---|---|
| `DATABASE_URL` | backend | PostgreSQL connection string |
| `QDRANT_URL` | backend | Qdrant URL, e.g. `http://localhost:6333` |
| `OPENAI_API_KEY` | backend | Embeddings via OpenAI (used first if set) |
| `GEMINI_API_KEY` | backend | Embeddings via Gemini (used if no OpenAI key) |
| `SARVAM_API_KEY` | backend | Answer generation |
| `JWT_SECRET` | backend | Secret for signing login tokens — **set this in production** |
| `PORT` | backend | Defaults to `4000` |
| `NEXT_PUBLIC_API_URL` | frontend | Backend URL, e.g. `http://localhost:4000` |

## Tests

```bash
cd apps/backend
npm test
```

Unit tests cover document parsing, chunking, the JWT secret handling and the health controller.

## Project structure

```
apps/
  backend/    NestJS API — auth, documents (parser, chunker, vectorization), chat, conversations
  frontend/   Next.js app — chat UI, document sidebar, login/register
docker-compose.yml   PostgreSQL, Qdrant (and Redis, reserved for a future job queue)
ARCHITECTURE.md      Detailed technical walkthrough
```

## Roadmap

- [ ] Background ingestion queue for large documents (BullMQ + Redis)
- [ ] OpenAPI-aware chunking (one chunk per endpoint)
- [ ] Retrieval evaluation harness
- [ ] Choose the generation model from configuration (Claude, OpenAI, local models)
- [ ] Source citations in answers

## Contributing

Issues and pull requests are welcome. Please run `npm test` in `apps/backend` before opening a PR.

## License

[MIT](LICENSE) © Chetan Kadam
