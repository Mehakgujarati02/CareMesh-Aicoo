import { ContextCell } from '@caremesh/shared';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

function getDelay(envKey: string, fallback: number): number {
  const val = parseInt(process.env[envKey] ?? String(fallback), 10);
  return Number.isNaN(val) ? fallback : val;
}

export interface AgentProcessResult {
  agentId: 'doctor' | 'hospital' | 'pharmacy';
  message: string;
  result: Record<string, unknown>;
}

export async function processDoctorAgent(
  symptoms: string,
  context: ContextCell
): Promise<AgentProcessResult> {
  await delay(getDelay('AGENT_DELAY_DOCTOR', 1800));

  const symptomLower = symptoms.toLowerCase();
  const isRespiratory =
    symptomLower.includes('cough') ||
    symptomLower.includes('breath') ||
    symptomLower.includes('fever');
  const isFatigue = symptomLower.includes('tired') || symptomLower.includes('fatigue');

  const diagnosis = isRespiratory
    ? 'Upper respiratory infection — moderate priority'
    : isFatigue
      ? 'General fatigue — low urgency, wellness check recommended'
      : 'Non-urgent evaluation — primary care visit suggested';

  const urgency = isRespiratory ? 'moderate' : 'low';

  return {
    agentId: 'doctor',
    message: 'Symptom review complete',
    result: {
      diagnosis,
      urgency,
      recommendations: [
        'Rest and hydration advised',
        'Monitor symptoms for 48 hours',
        isRespiratory ? 'Consider chest X-ray if symptoms persist' : 'Schedule routine check-up',
      ],
      reviewedSymptoms: context.data.symptoms ?? symptoms,
      organization: 'Pulse Medical Group',
    },
  };
}

export async function processHospitalAgent(
  symptoms: string,
  context: ContextCell,
  doctorResult?: Record<string, unknown>
): Promise<AgentProcessResult> {
  await delay(getDelay('AGENT_DELAY_HOSPITAL', 2200));

  const urgency = (doctorResult?.urgency as string) ?? 'low';
  const facilities =
    urgency === 'moderate'
      ? [
          { name: 'CityCare Medical Center', distance: '2.3 mi', rating: 4.8 },
          { name: 'Northside Urgent Care', distance: '4.1 mi', rating: 4.6 },
        ]
      : [
          { name: 'Green Valley Clinic', distance: '1.8 mi', rating: 4.7 },
          { name: 'Wellness Point', distance: '3.5 mi', rating: 4.5 },
        ];

  const selected = facilities[0];
  const labDate = new Date();
  labDate.setDate(labDate.getDate() + 2);

  return {
    agentId: 'hospital',
    message: 'Hospital and labs booked',
    result: {
      facility: selected,
      insuranceAccepted: true,
      insuranceProvider: 'CarePlus PPO',
      labAppointment: labDate.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }),
      labTests: urgency === 'moderate' ? ['CBC', 'Chest X-ray'] : ['Basic metabolic panel'],
      searchedFor: context.data.symptoms ?? symptoms,
      organization: 'Atlas Health Network',
    },
  };
}

export async function processPharmacyAgent(
  symptoms: string,
  context: ContextCell,
  doctorResult?: Record<string, unknown>
): Promise<AgentProcessResult> {
  await delay(getDelay('AGENT_DELAY_PHARMACY', 1600));

  const symptomLower = symptoms.toLowerCase();
  const isRespiratory =
    symptomLower.includes('cough') ||
    symptomLower.includes('breath') ||
    symptomLower.includes('fever');

  const medications = isRespiratory
    ? ['Acetaminophen 500mg — as needed for fever', 'Dextromethorphan syrup — cough relief']
    : ['Multivitamin daily', 'Ibuprofen 200mg — as needed for discomfort'];

  return {
    agentId: 'pharmacy',
    message: 'Medication guidance ready',
    result: {
      medications,
      guidance: [
        'Take with food to avoid stomach upset',
        'No known drug interactions with reported symptoms',
        'Pharmacist review completed via Aicoo secure channel',
      ],
      interactions: [],
      refillPlan: '30-day supply, auto-refill available',
      basedOnDiagnosis: doctorResult?.diagnosis ?? 'General wellness',
      organization: 'MediCare Pharmacy Co-op',
    },
  };
}
