# Frontend (Next.js)

The web app for [RAG API Assistant](../../README.md): chat UI with streaming answers, document sidebar, and login/register.

```bash
cp .env.example .env.local   # points at the backend
npm run dev                  # http://localhost:3000
```

Key files: `src/app/page.tsx` (chat and documents), `src/app/login`, `src/app/register`, `src/lib/auth.ts`.
