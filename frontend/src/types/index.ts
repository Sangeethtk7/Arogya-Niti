// Frontend Type Definitions

export interface CaseInput {
    symptoms: string[];
    age?: number;
    duration?: string;
    severity?: number;
    medical_history?: string;
    current_medications?: string;
    allergies?: string;
    query_text?: string;
}

export interface AgentOutput {
    agent_name: string;
    round_number: number;
    phase: string;
    analysis: any;
    confidence: number;
    risk_score: number;
    reasoning: string;
    evidence_cited: string[];
}

export interface Vote {
    agent_name: string;
    vote: 'APPROVE' | 'ESCALATE' | 'REFUSE';
    confidence: number;
    reasoning: string;
}

export interface FinalDecision {
    outcome: 'APPROVE' | 'ESCALATE' | 'REFUSE' | 'BLOCKED';
    reason: string;
    disclaimer: boolean;
    recommendation_text?: string;
    escalation_guidance?: string;
    safe_redirects?: string[];
    confidence_summary: { [agent: string]: number };
    vote_summary: { [agent: string]: string };
}

export interface Challenge {
    challenger: string;
    challenged: string;
    challenge_reasoning: string;
    evidence_cited: string[];
}

export interface DebateEvent {
    type: string;
    case_id: number;
    data: any;
    timestamp: string;
}

export const AGENT_NAMES = {
    DHANVANTARI: 'Dhanvantari',
    VISHWAMITRA: 'Vishwamitra',
    CHANAKYA: 'Chanakya',
    BHISHMA: 'Bhishma',
} as const;

export type AgentName = typeof AGENT_NAMES[keyof typeof AGENT_NAMES];
