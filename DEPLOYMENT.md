# CareMesh AI — Deployment Guide

## Local Development

```bash
npm install && npm install --prefix shared && npm install --prefix backend && npm install --prefix frontend
cp backend/.env.example backend/.env
npm run dev
```

## Production Build

```bash
# Build shared types, backend, and frontend
npm run build

# Start production backend
npm start
```

Serve the frontend `frontend/dist` via any static host (Vercel, Netlify, Nginx).

## Option 1: Railway (Recommended — Full Stack)

### Backend

1. Create a new Railway project
2. Connect your GitHub repo
3. Set root directory to `backend`
4. Add environment variables:

```
PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://your-frontend.vercel.app
DATABASE_PATH=/app/data/caremesh.db
AICOO_MODE=mock
AICOO_WORKSPACE_ID=caremesh-demo
```

5. Add a persistent volume mounted at `/app/data` for SQLite
6. Build command: `npm install && cd ../shared && npm install && cd ../backend && npm run build`
7. Start command: `npm start`

### Frontend (Vercel)

1. Import repo, set root to `frontend`
2. Build: `npm run build`
3. Output: `dist`
4. Add rewrite in `vercel.json`:

```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "https://your-railway-backend.up.railway.app/api/$1" }
  ]
}
```

Or set `VITE_API_URL` and update the frontend API client.

## Option 2: Docker

Create `Dockerfile` in project root:

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY shared/ shared/
COPY backend/ backend/
COPY frontend/ frontend/
COPY package.json .
RUN npm install --prefix shared && npm install --prefix backend && npm run build --prefix backend
RUN npm install --prefix frontend && npm run build --prefix frontend

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/backend/dist backend/dist
COPY --from=builder /app/backend/package.json backend/
COPY --from=builder /app/backend/node_modules backend/node_modules
COPY --from=builder /app/shared shared/
COPY --from=builder /app/frontend/dist frontend/dist
RUN mkdir -p /app/data
ENV PORT=3001 NODE_ENV=production DATABASE_PATH=/app/data/caremesh.db
EXPOSE 3001
CMD ["node", "backend/dist/index.js"]
```

```bash
docker build -t caremesh-ai .
docker run -p 3001:3001 -v caremesh-data:/app/data caremesh-ai
```

## Option 3: Render

### Web Service (Backend)

- **Root Directory:** `backend`
- **Build:** `npm install && cd ../shared && npm install`
- **Start:** `npx tsx src/index.ts` (or `npm run build && npm start`)
- **Disk:** Add persistent disk at `/app/data`

### Static Site (Frontend)

- **Root Directory:** `frontend`
- **Build:** `npm install && npm run build`
- **Publish:** `dist`

Set `CORS_ORIGIN` on backend to your Render static URL.

## Environment Checklist

| Variable | Required | Notes |
|----------|----------|-------|
| `PORT` | Yes | Platform-assigned or 3001 |
| `CORS_ORIGIN` | Yes (prod) | Frontend URL |
| `DATABASE_PATH` | Yes | Persistent volume path |
| `AICOO_MODE` | No | `mock` works for demos |
| `AICOO_API_KEY` | Live only | From aicoo.io |
| `AICOO_WORKSPACE_ID` | Live only | Your workspace |

## Connecting Live Aicoo

1. Register at [aicoo.io](https://www.aicoo.io)
2. Obtain API key and workspace ID
3. Set in production env:

```
AICOO_MODE=live
AICOO_API_KEY=your_key
AICOO_WORKSPACE_ID=your_workspace
```

The integration layer in `backend/src/aicoo/client.ts` automatically switches between mock and live modes.

## Health Checks

```bash
curl https://your-backend/api/health
curl https://your-backend/api/agents/aicoo/status
```

## Demo Tips for Judges

- Use demo symptom chips for consistent flow timing
- Full workflow completes in ~8–10 seconds
- Point out: animated edges = Aicoo routing, tooltips = context cells
- Show `/api/agents/aicoo/status` to prove agent registration
- Open browser DevTools → Network → `stream` to show SSE live updates

## Troubleshooting

| Issue | Fix |
|-------|-----|
| CORS errors | Set `CORS_ORIGIN` to exact frontend URL |
| SSE disconnects | Ensure proxy doesn't buffer (`X-Accel-Buffering: no`) |
| DB resets | Mount persistent volume for SQLite |
| Slow demo | Reduce `AGENT_DELAY_*` env vars |
