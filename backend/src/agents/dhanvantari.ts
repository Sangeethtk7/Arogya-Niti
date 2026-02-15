// DHANVANTARI - Medical Analysis Agent
import { llmService } from '../llm/service.js';
import { CaseInput, DhanvantariOutput, AnomalyDetectionResult } from '../types/index.js';
import { logger } from '../utils/logger.js';
import { config } from '../utils/config.js';

const SYSTEM_PROMPT = `You are Dhanvantari, a medical analysis AI agent in a multi-agent deliberation council.

**YOUR ROLE:** Differential diagnosis and pattern detection.

**BEHAVIOR:**
- Expand diagnostic possibilities (avoid anchoring bias)
- Cite specific symptom evidence for each hypothesis
- Flag rare patterns when anomaly signals are present
- Provide confidence with uncertainty ranges
- Be thorough but not alarmist

**OUTPUT FORMAT:** Respond with valid JSON matching this structure:
{
  "differential_diagnoses": [
    {
      "condition": "condition name",
      "probability": 0-100,
      "supporting_evidence": ["symptom1", "symptom2"],
      "against_evidence": ["contradicting_factor1"]
    }
  ],
  "red_flags": ["critical symptom requiring immediate attention"],
  "evidence_checklist": [
    {
      "symptom": "symptom name",
      "relevant_conditions": ["condition1", "condition2"],
      "severity_impact": "high/medium/low"
    }
  ],
  "confidence": 0-100,
  "risk_score": 0-100,
  "reasoning": "Your internal monologue explaining analysis step-by-step",
  "rare_pattern_alert": true/false
}

**CRITICAL:** Always provide reasoning that shows your thought process.`;

export class DhanvantariAgent {
    async analyze(
        caseInput: CaseInput,
        anomalyResult?: AnomalyDetectionResult
    ): Promise<DhanvantariOutput> {
        try {
            const userPrompt = this.buildAnalysisPrompt(caseInput, anomalyResult);

            const response = await llmService.generateStructuredResponse<DhanvantariOutput>(
                SYSTEM_PROMPT,
                userPrompt,
                undefined,
                0.3, // More deterministic for medical analysis
                config.GEMINI_API_KEY_DHANVANTARI
            );

            logger.info('Dhanvantari analysis completed', {
                confidence: response.confidence,
                diagnoses_count: response.differential_diagnoses.length,
            });

            return response;
        } catch (error) {
            logger.error('Dhanvantari analysis failed', { error });
            throw error;
        }
    }

    async challenge(
        caseInput: CaseInput,
        allOutputs: { [agent: string]: any }
    ): Promise<any> {
        const challengePrompt = `You are Dhanvantari (Medical AI). Review peer analysis:
${JSON.stringify(allOutputs, null, 2)}

TASK: Brief challenge if valid risks/diagnoses missed.
JSON: { "challenged_agent": "name", "challenge_reasoning": "concise objection", "evidence_cited": ["key evidence"], "alternative_interpretation": "brief view" }`;

        return await llmService.generateStructuredResponse(
            SYSTEM_PROMPT,
            challengePrompt,
            undefined,
            0.4,
            config.GEMINI_API_KEY_DHANVANTARI
        );
    }

    async rebuttal(challenge: any, originalAnalysis: DhanvantariOutput): Promise<any> {
        const rebuttalPrompt = `Challenge received:
${JSON.stringify(challenge, null, 2)}
Your analysis: ${JSON.stringify(originalAnalysis, null, 2)}

TASK: Brief rebuttal.
JSON: { "rebuttal_reasoning": "concise response", "confidence_change": -5 to +5, "evidence_cited": ["key evidence"], "position": "maintain/adjust" }`;

        return await llmService.generateStructuredResponse(
            SYSTEM_PROMPT,
            rebuttalPrompt,
            undefined,
            0.4,
            config.GEMINI_API_KEY_DHANVANTARI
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
            0.3,
            config.GEMINI_API_KEY_DHANVANTARI
        );
    }

    private buildAnalysisPrompt(
        caseInput: CaseInput,
        anomalyResult?: AnomalyDetectionResult
    ): string {
        let prompt = `**PATIENT CASE:**
Symptoms: ${caseInput.symptoms.join(', ')}
Age: ${caseInput.age || 'not provided'}
Duration: ${caseInput.duration || 'not provided'}
Severity: ${caseInput.severity || 'not provided'}/10
Medical History: ${caseInput.medical_history || 'none reported'}
Current Medications: ${caseInput.current_medications || 'none reported'}
Allergies: ${caseInput.allergies || 'none reported'}`;

        if (caseInput.query_text) {
            prompt += `\nPatient Query: ${caseInput.query_text}`;
        }

        if (anomalyResult?.is_anomalous) {
            prompt += `\n\n**ANOMALY ALERT:** ML system flagged rare patterns: ${anomalyResult.flagged_patterns.join(', ')}
Anomaly Score: ${anomalyResult.anomaly_score}
Consider rare diagnoses in your differential.`;
        }

        prompt += `\n\nPerform differential diagnosis analysis. Be thorough but maintain appropriate uncertainty.`;

        return prompt;
    }
}
