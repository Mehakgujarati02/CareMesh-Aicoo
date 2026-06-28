import { CarePlan, AGENT_IDENTITIES } from '@caremesh/shared';
import { v4 as uuidv4 } from 'uuid';
import { aicooClient } from '../aicoo/client';
import {
  processDoctorAgent,
  processHospitalAgent,
  processPharmacyAgent,
} from '../agents/processors';
import { workflowStore } from '../store/workflowStore';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function orchestrateCareWorkflow(workflowId: string, symptoms: string): Promise<void> {
  const store = workflowStore;

  // ── Phase 1: Register workflow with Aicoo ──
  store.updateStatus(workflowId, 'routing');
  store.updateAgent(workflowId, 'coordinator', {
    status: 'processing',
    message: AGENT_IDENTITIES.coordinator.tagline,
  });
  store.addStep(workflowId, {
    id: uuidv4(),
    agentId: 'coordinator',
    label: 'Registering workflow with Aicoo',
    status: 'processing',
    timestamp: new Date().toISOString(),
  });

  await delay(800);

  const aicooRegistration = await aicooClient.registerWorkflow(workflowId, symptoms);
  await aicooClient.storeWorkflowState(workflowId, {
    phase: 'registered',
    aicooWorkflowId: aicooRegistration.aicooWorkflowId,
    agents: aicooRegistration.registeredAgents.map((a) => a.name),
  });

  store.updateAgent(workflowId, 'coordinator', {
    status: 'processing',
    message: 'Routing to specialist agents via Aicoo...',
  });

  // ── Phase 2: Route to Doctor ──
  store.updateStatus(workflowId, 'processing');

  const doctorRoute = await aicooClient.routeRequest({
    workflowId,
    from: 'coordinator',
    to: 'doctor',
    context: {
      symptoms,
      'patient-intake': { chiefComplaint: symptoms, timestamp: new Date().toISOString() },
      priority: 'standard',
    },
    accessPolicy: ['symptoms', 'patient-intake', 'priority'],
    message: `Nova → Dr. Pulse: Please review patient symptoms`,
  });

  store.addContextCell(workflowId, doctorRoute.contextCell);
  store.addRoutingEvent(workflowId, {
    id: doctorRoute.routingId,
    from: 'coordinator',
    to: 'doctor',
    contextCellId: doctorRoute.contextCell.id,
    message: 'Symptom intake + triage context mounted',
    timestamp: new Date().toISOString(),
  });

  store.updateAgent(workflowId, 'doctor', {
    status: 'processing',
    message: AGENT_IDENTITIES.doctor.tagline,
  });
  store.addStep(workflowId, {
    id: uuidv4(),
    agentId: 'doctor',
    label: 'Aicoo routed context to Dr. Pulse',
    status: 'processing',
    timestamp: new Date().toISOString(),
  });

  const doctorResult = await processDoctorAgent(symptoms, doctorRoute.contextCell);
  store.updateAgent(workflowId, 'doctor', {
    status: 'completed',
    message: doctorResult.message,
    result: doctorResult.result,
  });

  // ── Phase 3: Route to Hospital (parallel context from coordinator) ──
  const hospitalRoute = await aicooClient.routeRequest({
    workflowId,
    from: 'coordinator',
    to: 'hospital',
    context: {
      symptoms,
      location: { city: 'Demo City', radius: '10mi' },
      'insurance-hint': 'CarePlus PPO',
      diagnosisHint: doctorResult.result.diagnosis,
    },
    accessPolicy: ['symptoms', 'location', 'insurance-hint'],
    message: `Nova → Atlas: Find care facilities & book labs`,
  });

  store.addContextCell(workflowId, hospitalRoute.contextCell);
  store.addRoutingEvent(workflowId, {
    id: hospitalRoute.routingId,
    from: 'coordinator',
    to: 'hospital',
    contextCellId: hospitalRoute.contextCell.id,
    message: 'Location + insurance context mounted',
    timestamp: new Date().toISOString(),
  });

  store.updateAgent(workflowId, 'hospital', {
    status: 'processing',
    message: AGENT_IDENTITIES.hospital.tagline,
  });

  const hospitalResult = await processHospitalAgent(
    symptoms,
    hospitalRoute.contextCell,
    doctorResult.result
  );
  store.updateAgent(workflowId, 'hospital', {
    status: 'completed',
    message: hospitalResult.message,
    result: hospitalResult.result,
  });

  // ── Phase 4: Route to Pharmacy ──
  const pharmacyRoute = await aicooClient.routeRequest({
    workflowId,
    from: 'coordinator',
    to: 'pharmacy',
    context: {
      symptoms,
      'medication-history-hint': 'No known allergies reported',
      'allergies-hint': [],
      diagnosis: doctorResult.result.diagnosis,
    },
    accessPolicy: ['symptoms', 'medication-history-hint', 'allergies-hint'],
    message: `Nova → Medi: Prepare medication guidance`,
  });

  store.addContextCell(workflowId, pharmacyRoute.contextCell);
  store.addRoutingEvent(workflowId, {
    id: pharmacyRoute.routingId,
    from: 'coordinator',
    to: 'pharmacy',
    contextCellId: pharmacyRoute.contextCell.id,
    message: 'Medication context cell mounted',
    timestamp: new Date().toISOString(),
  });

  store.updateAgent(workflowId, 'pharmacy', {
    status: 'processing',
    message: AGENT_IDENTITIES.pharmacy.tagline,
  });

  const pharmacyResult = await processPharmacyAgent(
    symptoms,
    pharmacyRoute.contextCell,
    doctorResult.result
  );
  store.updateAgent(workflowId, 'pharmacy', {
    status: 'completed',
    message: pharmacyResult.message,
    result: pharmacyResult.result,
  });

  // ── Phase 5: Aggregate care plan ──
  store.updateStatus(workflowId, 'aggregating');
  store.updateAgent(workflowId, 'coordinator', {
    status: 'processing',
    message: 'Collecting agent responses via Aicoo...',
  });

  await delay(1000);

  const facility = hospitalResult.result.facility as { name: string; distance: string };

  const carePlan: CarePlan = {
    summary: `Coordinated care plan for: "${symptoms.slice(0, 80)}${symptoms.length > 80 ? '...' : ''}"`,
    diagnosis: doctorResult.result.diagnosis as string,
    hospital: {
      name: facility.name,
      distance: facility.distance,
      insuranceAccepted: hospitalResult.result.insuranceAccepted as boolean,
      labAppointment: hospitalResult.result.labAppointment as string,
    },
    medications: pharmacyResult.result.medications as string[],
    followUp: 'Video check-in scheduled in 7 days — Nova will coordinate reminders',
    coordinatedBy: `Aicoo orchestrated ${aicooRegistration.registeredAgents.length} agents across 3 organizations`,
  };

  await aicooClient.storeWorkflowState(workflowId, { phase: 'completed', carePlan });

  store.setCarePlan(workflowId, carePlan);
  store.updateAgent(workflowId, 'coordinator', {
    status: 'completed',
    message: 'Care plan ready — all agents synchronized',
  });
  store.addStep(workflowId, {
    id: uuidv4(),
    agentId: 'coordinator',
    label: 'Final care plan generated',
    status: 'completed',
    timestamp: new Date().toISOString(),
  });
}
