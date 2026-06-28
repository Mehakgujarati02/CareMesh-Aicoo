# CareMesh AI — Sequence Diagram

## Multi-Agent Care Coordination via Aicoo

```mermaid
sequenceDiagram
    autonumber
    actor Patient
    participant FE as Frontend (React)
    participant Nova as Coordinator Agent (Nova)
    participant Aicoo as Aicoo Coordination Layer
    participant Pulse as Doctor Agent (Dr. Pulse)
    participant Atlas as Hospital Agent (Atlas)
    participant Medi as Pharmacy Agent (Medi)
    participant DB as SQLite Workflow Store

    Patient->>FE: Enter symptoms
    FE->>Nova: POST /api/workflows { symptoms }
    Nova->>Aicoo: registerWorkflow(workflowId, symptoms)
    Aicoo-->>Nova: aicooWorkflowId + registered agents
    Nova->>DB: createWorkflow + agent states

    Note over Nova,Aicoo: Phase 1 — Registration & Routing

    Nova->>Aicoo: routeRequest(coordinator → doctor, context cell)
    Aicoo-->>Nova: MCC scoped context for Dr. Pulse
    Nova->>DB: addRoutingEvent + addContextCell
    Nova-->>FE: SSE stream update (doctor: processing)

    Nova->>Pulse: Mount context cell (symptoms, intake)
    Pulse->>Pulse: Review symptoms (simulated)
    Pulse-->>Nova: diagnosis + urgency
    Nova->>DB: updateAgent(doctor: completed)
    Nova-->>FE: SSE stream update

    Note over Nova,Atlas: Phase 2 — Hospital Discovery

    Nova->>Aicoo: routeRequest(coordinator → hospital, context cell)
    Aicoo-->>Nova: MCC with location + insurance hint
    Nova->>Atlas: Mount context cell
    Atlas->>Atlas: Find facilities, verify insurance, book labs
    Atlas-->>Nova: facility + lab appointment
    Nova->>DB: updateAgent(hospital: completed)
    Nova-->>FE: SSE stream update

    Note over Nova,Medi: Phase 3 — Pharmacy Guidance

    Nova->>Aicoo: routeRequest(coordinator → pharmacy, context cell)
    Aicoo-->>Nova: MCC with medication hints
    Nova->>Medi: Mount context cell
    Medi->>Medi: Prepare medication guidance
    Medi-->>Nova: medications + guidance
    Nova->>DB: updateAgent(pharmacy: completed)
    Nova-->>FE: SSE stream update

    Note over Nova,Aicoo: Phase 4 — Aggregation

    Nova->>Aicoo: storeWorkflowState(completed)
    Nova->>Nova: Aggregate all agent responses
    Nova->>DB: setCarePlan + coordinator: completed
    Nova-->>FE: SSE stream update (care plan ready)
    FE->>Patient: Display coordinated care plan
```

## Architecture Layers

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                      │
│  Agent Network · Timeline · Symptom Form · Care Plan    │
└─────────────────────────┬───────────────────────────────┘
                          │ REST + SSE
┌─────────────────────────▼───────────────────────────────┐
│              Coordinator Agent (Nova)                    │
│         Orchestrates workflow, aggregates results        │
└─────────────────────────┬───────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────┐
│           Aicoo Coordination Layer (MCP-native)          │
│  • Agent registration    • Context routing (MCCs)        │
│  • Access policies       • Workflow state persistence    │
│  • Cross-org handshakes  • Audit trace IDs               │
└──────┬──────────────────┬──────────────────┬────────────┘
       │                  │                  │
┌──────▼──────┐  ┌────────▼────────┐  ┌──────▼──────┐
│ Dr. Pulse   │  │     Atlas       │  │    Medi     │
│  (Doctor)   │  │   (Hospital)    │  │ (Pharmacy)  │
│ Pulse Med   │  │ Atlas Health    │  │ MediCare Rx │
└─────────────┘  └─────────────────┘  └─────────────┘
```

## Context Cell Scoping (Access-Aware)

| Agent   | Receives from Aicoo                    | Returns to Coordinator        |
|---------|----------------------------------------|-------------------------------|
| Doctor  | symptoms, patient-intake, priority     | diagnosis, urgency, recs      |
| Hospital| symptoms, location, insurance-hint     | facility, insurance, lab slot |
| Pharmacy| symptoms, med-history, allergies       | medications, guidance         |

Each context cell is a **Mountable Context Cell (MCC)** — only permitted fields are mounted per Aicoo access policy.
