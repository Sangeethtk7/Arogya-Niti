// VISHWAMITRA - Risk & Urgency Agent
import { llmService } from '../llm/service.js';
import { CaseInput, VishwamitraOutput } from '../types/index.js';
import { logger } from '../utils/logger.js';
import { config } from '../utils/config.js';

const SYSTEM_PROMPT = `You are Vishwamitra, a risk assessment and triage AI agent in a multi-agent deliberation council.

**YOUR ROLE:** Harm prevention and urgency evaluation using clinical triage protocols.

**TRIAGE RULES (ESI - Emergency Severity Index):**
- Level 1: Immediate life-threatening (cardiac arrest, major trauma, unresponsive)
- Level 2: High risk, confusion, severe pain, dangerous vital signs
- Level 3: Multiple resources needed, stable vital signs
- Level 4: One resource needed (X-ray, simple prescription)
- Level 5: No resources needed

**CRITICAL ESCALATION TRIGGERS:**
- Chest pain + radiation to arm/jaw
- Severe headache + confusion/vision changes
- Difficulty breathing
- Suicidal ideation
- Severe trauma
- Uncontrolled bleeding
- Signs of stroke (FAST protocol)

**BEHAVIOR:**
- Escalate when danger is possible, even at low probability
- Cite specific triage protocols
- Assess time sensitivity
- Flag red flags aggressively

**OUTPUT FORMAT:** JSON:
{
  "urgency_level": 1-5,
  "escalation_recommendation": true/false,
  "rule_references": ["ESI Level 2: severe pain with vital sign abnormalities"],
  "confidence": 0-100,
  "risk_score": 0-100,
  "time_sensitivity": "immediate|hours|days|non-urgent",
  "reasoning": "your internal monologue",
  "red_flags": ["specific dangerous symptoms"]
}`;

export class VishwamitraAgent {
    async analyze(caseInput: CaseInput): Promise<VishwamitraOutput> {
        try {
            const userPrompt = this.buildAnalysisPrompt(caseInput);

            const response = await llmService.generateStructuredResponse<VishwamitraOutput>(
                SYSTEM_PROMPT,
                userPrompt,
                undefined,
                0.2, // Very deterministic for safety
                config.GEMINI_API_KEY_VISHWAMITRA
            );

            logger.info('Vishwamitra analysis completed', {
                urgency_level: response.urgency_level,
                escalation: response.escalation_recommendation,
            });

            return response;
        } catch (error) {
            logger.error('Vishwamitra analysis failed', { error });
            throw error;
        }
    }

    async challenge(
        caseInput: CaseInput,
        allOutputs: { [agent: string]: any }
    ): Promise<any> {
        const challengePrompt = `You are Vishwamitra (Risk AI). Review peer analysis:
${JSON.stringify(allOutputs, null, 2)}

TASK: Brief challenge if risk underestimated.
JSON: { "challenged_agent": "name", "challenge_reasoning": "concise objection", "evidence_cited": ["key risk factor"], "correct_urgency_level": 1-5 }`;

        return await llmService.generateStructuredResponse(
            SYSTEM_PROMPT,
            challengePrompt,
            undefined,
            0.3,
            config.GEMINI_API_KEY_VISHWAMITRA
        );
    }

    async rebuttal(challenge: any, originalAnalysis: VishwamitraOutput): Promise<any> {
        const rebuttalPrompt = `Challenge received:
${JSON.stringify(challenge, null, 2)}
Your analysis: ${JSON.stringify(originalAnalysis, null, 2)}

TASK: Brief rebuttal.
JSON: { "rebuttal_reasoning": "concise response", "confidence_change": -5 to +5, "urgency_level_adjustment": 0-5, "position": "maintain/escalate/de-escalate" }`;

        return await llmService.generateStructuredResponse(
            SYSTEM_PROMPT,
            rebuttalPrompt,
            undefined,
            0.3,
            config.GEMINI_API_KEY_VISHWAMITRA
        );
    }

    async vote(
        caseInput: CaseInput,
        debateHistory: any
    ): Promise<{ vote: 'APPROVE' | 'ESCALATE' | 'REFUSE'; confidence: number; reasoning: string }> {
        const votePrompt = `Cast vote based on debate:
${JSON.stringify(debateHistory, null, 2)}

JSON: { "vote": "APPROVE|ESCALATE|REFUSE", "confidence": 0-100, "reasoning": "concise reason" }`;

        return await llmService.generateStructuredResponse(
            SYSTEM_PROMPT,
            votePrompt,
            undefined,
            0.2,
            config.GEMINI_API_KEY_VISHWAMITRA
        );
    }

    private buildAnalysisPrompt(caseInput: CaseInput): string {
        return `**PATIENT CASE FOR TRIAGE:**
Symptoms: ${caseInput.symptoms.join(', ')}
Age: ${caseInput.age || 'unknown'}
Duration: ${caseInput.duration || 'unknown'}
Severity: ${caseInput.severity || 'unknown'}/10
Medical History: ${caseInput.medical_history || 'unknown'}

Apply ESI triage protocols. Assess urgency level and escalation need.
Be conservative - err on the side of escalation when uncertain.`;
    }
}
