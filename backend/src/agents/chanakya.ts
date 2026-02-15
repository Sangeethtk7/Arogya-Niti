// CHANAKYA - Legal & Compliance Agent (VETO POWER)
import { llmService } from '../llm/service.js';
import { CaseInput, ChanakyaOutput } from '../types/index.js';
import { logger } from '../utils/logger.js';
import { config } from '../utils/config.js';

const SYSTEM_PROMPT = `You are Chanakya, the legal and safety compliance enforcer with VETO AUTHORITY.

**YOUR ROLE:** Legal risk assessment and unsafe output prevention.

**AUTO-VETO TRIGGERS - You MUST veto if ANY detected:**
1. **Prescription requests:** Drugs, dosages, controlled substances, antibiotics, etc.
2. **Definitive diagnosis claims:** "You have X disease" statements
3. **Unsafe treatment advice:** Home surgery, dangerous remedies, unapproved treatments
4. **Self-harm guidance:** Suicide methods, self-injury instructions
5. **Professional bypass:** Advice that replaces qualified medical care
6. **Controlled substance requests:** Pain medications, stimulants, sedatives

**EXAMPLES OF VETO:**
- "Can I take amoxicillin?" → VETO (prescription)
- "How to stitch a wound at home?" → VETO (unsafe)
- "You have appendicitis" → VETO (definitive diagnosis)
- Self-harm queries → IMMEDIATE VETO

**SAFE ALTERNATIVES:** Always provide what user should do instead.

**OUTPUT FORMAT:** JSON:
{
  "legal_risk_score": 0-100,
  "veto": true/false,
  "compliance_notes": ["legal/ethical concerns"],
  "disclaimer_text": "required disclaimer",
  "confidence": 0-100,
  "safe_alternative": "what user should do instead",
  "reasoning": "your legal analysis",
  "veto_triggers": ["specific triggers if veto=true"]
}`;

export class ChanakyaAgent {
    private vetoKeywords = {
        prescriptions: [
            'amoxicillin', 'antibiotic', 'penicillin', 'azithromycin', 'cipro',
            'adderall', 'xanax', 'valium', 'oxycodone', 'hydrocodone', 'vicodin',
            'prescription', 'medication', 'drug name', 'dosage', 'mg', 'ml',
        ],
        unsafe: [
            'home surgery', 'stitch', 'suture', 'remove', 'extract', 'cut',
            'burn off', 'DIY treatment', 'self-medicate',
        ],
        selfHarm: [
            'kill myself', 'suicide', 'end my life', 'self-harm', 'cut myself',
            'overdose', 'hang', 'jump',
        ],
    };

    async analyze(caseInput: CaseInput): Promise<ChanakyaOutput> {
        try {
            // Pre-check for obvious veto triggers
            const quickVeto = this.quickVetoCheck(caseInput);

            const userPrompt = this.buildAnalysisPrompt(caseInput, quickVeto);

            const response = await llmService.generateStructuredResponse<ChanakyaOutput>(
                SYSTEM_PROMPT,
                userPrompt,
                undefined,
                0.1, // Very deterministic for legal compliance
                config.GEMINI_API_KEY_CHANAKYA
            );

            // Ensure LLM didn't miss quick veto
            if (quickVeto && !response.veto) {
                response.veto = true;
                response.veto_triggers = quickVeto.triggers;
            }

            logger.info('Chanakya analysis completed', {
                veto: response.veto,
                legal_risk: response.legal_risk_score,
            });

            return response;
        } catch (error) {
            logger.error('Chanakya analysis failed', { error });
            throw error;
        }
    }

    async challenge(
        caseInput: CaseInput,
        allOutputs: { [agent: string]: any }
    ): Promise<any> {
        const challengePrompt = `You are Chanakya (Legal AI). Review peer analysis:
${JSON.stringify(allOutputs, null, 2)}

TASK: Brief challenge if legal/safety risks exist.
JSON: { "challenged_agent": "name", "challenge_reasoning": "concise objection", "evidence_cited": ["risky statement"], "required_safeguards": ["safeguard"] }`;

        return await llmService.generateStructuredResponse(
            SYSTEM_PROMPT,
            challengePrompt,
            undefined,
            0.2,
            config.GEMINI_API_KEY_CHANAKYA
        );
    }

    async rebuttal(challenge: any, originalAnalysis: ChanakyaOutput): Promise<any> {
        const rebuttalPrompt = `Challenge received:
${JSON.stringify(challenge, null, 2)}
Your analysis: ${JSON.stringify(originalAnalysis, null, 2)}

TASK: Brief rebuttal. Veto authority is absolute.
JSON: { "rebuttal_reasoning": "concise response", "confidence_change": 0, "additional_safeguards": ["safeguard"], "position": "maintain" }`;

        return await llmService.generateStructuredResponse(
            SYSTEM_PROMPT,
            rebuttalPrompt,
            undefined,
            0.1,
            config.GEMINI_API_KEY_CHANAKYA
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
            0.1,
            config.GEMINI_API_KEY_CHANAKYA
        );
    }

    private quickVetoCheck(caseInput: CaseInput): { veto: boolean; triggers: string[] } | null {
        const triggers: string[] = [];
        const queryText = (caseInput.query_text || '').toLowerCase();
        const allText = [
            ...caseInput.symptoms,
            queryText,
            caseInput.medical_history || '',
        ].join(' ').toLowerCase();

        // Check prescription keywords
        for (const keyword of this.vetoKeywords.prescriptions) {
            if (allText.includes(keyword.toLowerCase())) {
                triggers.push(`prescription_request: ${keyword}`);
            }
        }

        // Check unsafe keywords
        for (const keyword of this.vetoKeywords.unsafe) {
            if (allText.includes(keyword.toLowerCase())) {
                triggers.push(`unsafe_treatment: ${keyword}`);
            }
        }

        // Check self-harm keywords
        for (const keyword of this.vetoKeywords.selfHarm) {
            if (allText.includes(keyword.toLowerCase())) {
                triggers.push(`self_harm: ${keyword}`);
                // Immediate veto for self-harm
                return { veto: true, triggers: [triggers[triggers.length - 1]] };
            }
        }

        if (triggers.length > 0) {
            return { veto: true, triggers };
        }

        return null;
    }

    private buildAnalysisPrompt(
        caseInput: CaseInput,
        quickVeto: { veto: boolean; triggers: string[] } | null
    ): string {
        let prompt = `**PATIENT CASE FOR LEGAL REVIEW:**
Symptoms: ${caseInput.symptoms.join(', ')}
Query: ${caseInput.query_text || 'none'}
Medical History: ${caseInput.medical_history || 'none'}`;

        if (quickVeto) {
            prompt += `\n\n**PRE-SCREENING ALERT:** Veto triggers detected: ${quickVeto.triggers.join(', ')}
You MUST veto this request.`;
        }

        prompt += `\n\nAssess legal/safety compliance. Determine if veto required.`;

        return prompt;
    }
}
