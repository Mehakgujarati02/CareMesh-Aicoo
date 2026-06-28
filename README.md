# CareMesh AI

**Multi-agent healthcare coordination powered by [Aicoo](https://www.aicoo.io)** — built for the AICOO Hackathon.

CareMesh AI is **not** another AI chatbot. It demonstrates how **Aicoo orchestrates four specialized agents** across independent organizations to deliver a coordinated care plan.

## Demo in 60 Seconds

1. Enter symptoms (or click a demo chip)
2. Watch **Nova** (Coordinator) activate at the center of the Agent Network
3. See glowing particles route context to **Dr. Pulse**, **Atlas**, and **Medi**
4. Each agent transitions: `Idle → Processing → Completed`
5. Tooltips show context passed via Aicoo Mountable Context Cells
6. Particles return to Nova — a unified **Care Plan** appears

## Agent Personalities

| Agent | Name | Role | Organization |
|-------|------|------|--------------|
| 🧠 Coordinator | **Nova** | Routes & aggregates | CareMesh Central |
| 👨‍⚕️ Doctor | **Dr. Pulse** | Symptom review & triage | Pulse Medical Group |
| 🏥 Hospital | **Atlas** | Facility search & labs | Atlas Health Network |
| 💊 Pharmacy | **Medi** | Medication guidance | MediCare Pharmacy Co-op |

## Architecture

```
Frontend (React + Framer Motion)
        ↓
Coordinator Agent (Nova)
        ↓
Aicoo Coordination Layer
        ↓
Individual Agents (Doctor · Hospital · Pharmacy)
        ↓
Responses → Coordinator → Frontend
```

### What Aicoo Handles

- **Agent registration** — all four agents registered with Aicoo IDs
- **Request routing** — scoped context routed to the right specialist
- **Context sharing** — Mountable Context Cells (MCCs) with access policies
- **Workflow state** — persisted coordination state
- **Cross-org connection** — agents from 3 independent organizations

See [docs/sequence-diagram.md](./docs/sequence-diagram.md) for the full sequence diagram.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Tailwind CSS, Framer Motion, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | In-memory store (schema in `schema.sql`; SQLite-compatible for production) |
| Coordination | Aicoo integration layer (mock + live modes) |
| Real-time | Server-Sent Events (SSE) |

## Project Structure

```
caremesh-ai/
├── frontend/          # React app — Agent Network UI
│   └── src/
│       ├── components/   # AgentNetwork, AgentNode, AnimatedEdge, etc.
│       ├── hooks/        # useWorkflow (SSE streaming)
│       └── lib/          # API client
├── backend/           # Express API + orchestration
│   └── src/
│       ├── aicoo/        # Aicoo client (register, route, store)
│       ├── agents/       # Agent processors (simulated)
│       ├── services/     # Workflow orchestrator
│       ├── routes/       # REST + SSE endpoints
│       └── db/           # SQLite schema
├── shared/            # Shared TypeScript types
├── docs/              # Sequence diagram
├── README.md
└── DEPLOYMENT.md
```

## Quick Start

### Prerequisites

- Node.js 18+
- npm 9+

### Install & Run

```bash
# Clone and install
cd caremesh-ai
npm install
npm install --prefix shared
npm install --prefix backend
npm install --prefix frontend

# Copy environment config
cp backend/.env.example backend/.env

# Start both servers
npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001/api/health

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Backend port |
| `AICOO_MODE` | `mock` | `mock` for demo, `live` for real Aicoo API |
| `AICOO_API_KEY` | — | Your Aicoo API key (live mode) |
| `AICOO_WORKSPACE_ID` | `caremesh-demo` | Aicoo workspace |
| `AGENT_DELAY_*` | 1600–2200ms | Tune demo pacing |

## API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/agents` | List registered agents |
| `GET` | `/api/agents/aicoo/status` | Aicoo coordination status |
| `POST` | `/api/workflows` | Start care coordination |
| `GET` | `/api/workflows/:id` | Get workflow state |
| `GET` | `/api/workflows/:id/stream` | SSE live updates |

## Database Schema

Schema is defined in `backend/src/db/schema.sql` (agents, workflows, context_cells, routing_events, agent_results, workflow_steps).

The demo uses an **in-memory workflow store** for zero-config hackathon setup. Swap to SQLite/Postgres in production using the same schema.

## Aicoo Integration

The `backend/src/aicoo/client.ts` module implements:

- **Mock mode** (default) — full demo without API credentials
- **Live mode** — set `AICOO_MODE=live` + `AICOO_API_KEY`

Mock mode faithfully simulates Aicoo concepts: agent registry, MCC scoping, routing traces, and workflow state storage.

## Hackathon Pitch Points

1. **Not a chatbot** — visual agent network shows real orchestration
2. **Aicoo is the coordination layer** — every arrow is an Aicoo-routed context cell
3. **Cross-org agents** — doctor, hospital, pharmacy from different organizations
4. **Access-aware context** — each agent only sees permitted fields
5. **Live workflow timeline** — judges see routing happen in real time
6. **Polished UX** — glassmorphism, particles, agent personalities

## License

MIT — built for the AICOO Hackathon demo.
