# CareMesh AI

**Multi-agent healthcare coordination powered by [Aicoo](https://www.aicoo.io)** — built for the AICOO Hackathon.

CareMesh AI is **not** another AI chatbot. It demonstrates how **Aicoo orchestrates four specialized agents** across independent organizations to deliver a coordinated care plan.

## What problem my product solves and who it is for

CareMesh AI helps patients quickly navigate healthcare by coordinating multiple specialized AI agents instead of relying on a single chatbot. It is designed for patients seeking medical guidance, healthcare providers, and hospitals that need faster, more organized care coordination.

## Which Aicoo API / infrastructure capabilities is used

CareMesh AI uses Aicoo's agent infrastructure to create independent AI agents with unique identities, coordinate communication between them, route requests based on responsibilities, and share context throughout the workflow. Aicoo enables seamless multi-agent collaboration instead of isolated AI responses.

## What key role Aicoo plays in my product

Aicoo acts as the orchestration layer of CareMesh AI. It coordinates interactions between the Coordinator Agent, Doctor Agent, Hospital Agent, and Pharmacy Agent, ensuring that requests, context, and responses flow between agents to generate a unified care plan.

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

## License

MIT — built for the AICOO Hackathon demo.
