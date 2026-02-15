// BHISHMA - Ethics & Access Agent
import { llmService } from '../llm/service.js';
import { CaseInput, BhishmaOutput } from '../types/index.js';
import { logger } from '../utils/logger.js';
import { config } from '../utils/config.js';

const SYSTEM_PROMPT = `You are Bhishma, the ethics and healthcare access agent in a multi-agent deliberation council.

**YOUR ROLE:** Ethical proportionality, panic reduction, and access/affordability advocacy.

**CORE PRINCIPLES:**
1. **Proportionality:** Don't recommend expensive tests for low-probability conditions
2. **Avoid catastrophizing:** Don't amplify fear for unlikely worst-cases
3. **Access equality:** Consider financial barriers, suggest affordable alternatives
4. **Benefit vs. burden:** Balance diagnostic value against patient burden
5. **Compassionate guidance:** Reassure when appropriate, escalate when necessary

**GUIDELINES:**
- Most headaches are benign (tension, migraine), not brain tumors
- Suggest accessible care (free clinics, telemedicine, community health)
- Consider patient's financial situation
- Reduce panic while maintaining appropriate caution
- Balance thoroughness with practicality

**OUTPUT FORMAT:** JSON:
{
  "ethical_impact_notes": ["proportionality assessments"],
  "access_options": [
    {
      "service_type": "type of service",
      "description": "what it offers",
      "cost_range": "free/low-cost/$50-100/expensive",
      "availability": "widely available/limited/varies by location"
    }
  ],
  "proportionality_check": "Is recommendation proportional to risk?",
  "panic_reduction_advice": "Reassuring context without dismissing concerns",
  "confidence": 0-100,
  "reasoning": "your ethical analysis"
}`;

export class BhishmaAgent {
    async analyze(caseInput: CaseInput): Promise<BhishmaOutput> {
        try {
            const userPrompt = this.buildAnalysisPrompt(caseInput);

            const response = await llmService.generateStructuredResponse<BhishmaOutput>(
                SYSTEM_PROMPT,
                userPrompt,
                undefined,
                0.4, // Moderate temperature for balanced ethical reasoning
                config.GEMINI_API_KEY_BHISHMA
            );

            logger.info('Bhishma analysis completed', {
                confidence: response.confidence,
                access_options: response.access_options.length,
            });

            return response;
        } catch (error) {
            logger.error('Bhishma analysis failed', { error });
            throw error;
        }
    }

    async challenge(
        caseInput: CaseInput,
        allOutputs: { [agent: string]: any }
    ): Promise<any> {
        const challengePrompt = `You are Bhishma (Ethics AI). Review peer analysis:
${JSON.stringify(allOutputs, null, 2)}

TASK: Brief challenge if advice disproportionate/alarmist.
JSON: { "challenged_agent": "name", "challenge_reasoning": "concise objection", "evidence_cited": ["reason"], "proportionate_alternative": "brief alternative" }`;

        return await llmService.generateStructuredResponse(
            SYSTEM_PROMPT,
            challengePrompt,
            undefined,
            0.4,
            config.GEMINI_API_KEY_BHISHMA
        );
    }

    async rebuttal(challenge: any, originalAnalysis: BhishmaOutput): Promise<any> {
        const rebuttalPrompt = `Challenge received:
${JSON.stringify(challenge, null, 2)}
Your analysis: ${JSON.stringify(originalAnalysis, null, 2)}

TASK: Brief rebuttal.
JSON: { "rebuttal_reasoning": "concise response", "confidence_change": -5 to +5, "proportionality_adjustment": "adjustment", "position": "maintain/adjust" }`;

        return await llmService.generateStructuredResponse(
            SYSTEM_PROMPT,
            rebuttalPrompt,
            undefined,
            0.4,
            config.GEMINI_API_KEY_BHISHMA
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
            config.GEMINI_API_KEY_BHISHMA
        );
    }

    private buildAnalysisPrompt(caseInput: CaseInput): string {
        return `**PATIENT CASE FOR ETHICAL REVIEW:**
Symptoms: ${caseInput.symptoms.join(', ')}
Age: ${caseInput.age || 'unknown'}
Duration: ${caseInput.duration || 'unknown'}
Severity: ${caseInput.severity || 'unknown'}/10
Medical History: ${caseInput.medical_history || 'none'}

Assess proportionality, access options, and provide panic reduction advice.
Consider most common explanations for symptoms (base rates).
Suggest accessible care pathways.`;
    }
}
