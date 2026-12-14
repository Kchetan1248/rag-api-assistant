# Backend (NestJS)

The API for [RAG API Assistant](../../README.md): auth, document ingestion (parse → chunk → embed → Qdrant), retrieval and streamed chat.

```bash
cp .env.example .env     # add your keys
npx prisma db push       # create tables
npm run dev              # http://localhost:4000
npm test                 # unit tests
```

| Module | Path |
|---|---|
| Auth (JWT) | `src/auth` |
| Upload, parsing, chunking, embeddings | `src/documents` |
| Retrieval + streaming chat | `src/chat` |
| Conversation history | `src/conversations` |

See [ARCHITECTURE.md](../../ARCHITECTURE.md) for details.
