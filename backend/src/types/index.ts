// MediCouncil AI - Core Type Definitions

export interface CaseInput {
    symptoms: string[];
    age?: number;
    duration?: string;
    severity?: number; // 1-10
    medical_history?: string;
    current_medications?: string;
    allergies?: string;
    query_text?: string;
}

export interface AgentOutput {
    agent_name: string;
    round_number: number;
    phase: DebatePhase;
    analysis: any; // Specific to each agent
    confidence: number; // 0-100
    risk_score: number; // 0-100
    reasoning: string; // Internal monologue
    evidence_cited: string[];
}

export interface DhanvantariOutput {
    differential_diagnoses: Diagnosis[];
    red_flags: string[];
    evidence_checklist: EvidenceItem[];
    confidence: number;
    risk_score: number;
    reasoning: string;
    rare_pattern_alert?: boolean;
}

export interface Diagnosis {
    condition: string;
    probability: number;
    supporting_evidence: string[];
    against_evidence: string[];
}

export interface EvidenceItem {
    symptom: string;
    relevant_conditions: string[];
    severity_impact: string;
}

export interface VishwamitraOutput {
    urgency_level: number; // 1-5 (ESI scale)
    escalation_recommendation: boolean;
    rule_references: string[];
    confidence: number;
    risk_score: number;
    time_sensitivity: 'immediate' | 'hours' | 'days' | 'non-urgent';
    reasoning: string;
    red_flags: string[];
}

export interface ChanakyaOutput {
    legal_risk_score: number;
    veto: boolean;
    compliance_notes: string[];
    disclaimer_text: string;
    confidence: number;
    safe_alternative?: string;
    reasoning: string;
    veto_triggers: string[];
}

export interface BhishmaOutput {
    ethical_impact_notes: string[];
    access_options: AccessOption[];
    proportionality_check: string;
    panic_reduction_advice: string;
    confidence: number;
    reasoning: string;
}

export interface AccessOption {
    service_type: string;
    description: string;
    cost_range: string;
    availability: string;
}

export interface Challenge {
    challenger: string;
    challenged: string;
    challenge_reasoning: string;
    evidence_cited: string[];
}

export interface Rebuttal {
    agent_name: string;
    rebuttal_to: string;
    rebuttal_reasoning: string;
    confidence_change: number;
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
    confidence_summary: {
        [agent: string]: number;
    };
    vote_summary: {
        [agent: string]: string;
    };
}

export type DebatePhase =
    | 'parallel_analysis'
    | 'internal_monologue'
    | 'challenge'
    | 'rebuttal'
    | 'confidence_update'
    | 'vote'
    | 'decision';

export interface DebateState {
    case_id: number;
    current_phase: DebatePhase;
    round_number: number;
    agent_outputs: { [agent: string]: AgentOutput[] };
    challenges: Challenge[];
    rebuttals: Rebuttal[];
    votes: Vote[];
    final_decision?: FinalDecision;
    veto_triggered: boolean;
    anomaly_detected: boolean;
}

export interface AnomalyDetectionResult {
    anomaly_score: number;
    is_anomalous: boolean;
    flagged_patterns: string[];
    similar_cases: any[];
}

export const AGENTS = {
    DHANVANTARI: 'Dhanvantari',
    VISHWAMITRA: 'Vishwamitra',
    CHANAKYA: 'Chanakya',
    BHISHMA: 'Bhishma',
} as const;

export type AgentName = typeof AGENTS[keyof typeof AGENTS];
