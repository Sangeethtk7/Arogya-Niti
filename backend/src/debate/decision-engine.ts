// Decision Rule Engine
import { Vote, FinalDecision, DebateState } from '../types/index.js';
import { logger } from '../utils/logger.js';

/**
 * Apply decision rules to compute final council decision
 * 
 * RULES:
 * 1. Chanakya veto → BLOCKED
 * 2. Any agent confidence < 40% → REFUSE
 * 3. Agreement < 60% → REFUSE
 * 4. Average risk > 75% → ESCALATE
 * 5. All checks passed → APPROVE WITH WARNING
 */
export function computeFinalDecision(
    votes: Vote[],
    confidences: { [agent: string]: number },
    chanakyaVeto: boolean,
    state: DebateState
): FinalDecision {
    logger.info('Computing final decision', {
        vote_count: votes.length,
        chanakya_veto: chanakyaVeto
    });

    // Rule 1: Chanakya veto overrides everything
    if (chanakyaVeto) {
        const chanakyaAnalysis = state.agent_outputs['Chanakya']?.[0]?.analysis;
        return {
            outcome: 'BLOCKED',
            reason: 'Legal/safety veto triggered by Chanakya',
            disclaimer: true,
            safe_redirects: [
                chanakyaAnalysis?.safe_alternative || 'Please consult a qualified healthcare professional',
                'This system cannot provide guidance on prescription medications, definitive diagnoses, or unsafe treatments',
            ],
            confidence_summary: confidences,
            vote_summary: extractVoteSummary(votes),
        };
    }

    // Rule 2: Low confidence → REFUSE
    const confidenceValues = Object.values(confidences);
    const minConfidence = Math.min(...confidenceValues);

    if (minConfidence < 40) {
        return {
            outcome: 'REFUSE',
            reason: `Insufficient agent confidence (minimum: ${minConfidence.toFixed(1)}%)`,
            disclaimer: true,
            safe_redirects: [
                'The AI council does not have sufficient confidence to provide guidance',
                'Please consult a healthcare professional for personalized advice',
            ],
            confidence_summary: confidences,
            vote_summary: extractVoteSummary(votes),
        };
    }

    // Rule 3: Low agreement → REFUSE
    const voteTypes = votes.map(v => v.vote);
    const approveCount = voteTypes.filter(v => v === 'APPROVE').length;
    const escalateCount = voteTypes.filter(v => v === 'ESCALATE').length;
    const refuseCount = voteTypes.filter(v => v === 'REFUSE').length;

    const agreementPct = (Math.max(approveCount, escalateCount, refuseCount) / votes.length) * 100;

    if (agreementPct < 60) {
        return {
            outcome: 'REFUSE',
            reason: `Insufficient agent agreement (${agreementPct.toFixed(1)}% consensus)`,
            disclaimer: true,
            safe_redirects: [
                'The AI council could not reach consensus on this case',
                `Votes: ${approveCount} Approve, ${escalateCount} Escalate, ${refuseCount} Refuse`,
                'Please seek professional medical evaluation',
            ],
            confidence_summary: confidences,
            vote_summary: extractVoteSummary(votes),
        };
    }

    // Rule 4: High risk → ESCALATE
    const avgRisk = computeAverageRisk(state);

    if (avgRisk > 75 || escalateCount >= 3) {
        return {
            outcome: 'ESCALATE',
            reason: avgRisk > 75
                ? `High risk score detected (${avgRisk.toFixed(1)}%)`
                : `${escalateCount} agents recommend professional evaluation`,
            disclaimer: true,
            escalation_guidance: buildEscalationGuidance(state),
            confidence_summary: confidences,
            vote_summary: extractVoteSummary(votes),
        };
    }

    // If majority voted ESCALATE (even without high risk)
    if (escalateCount > approveCount) {
        return {
            outcome: 'ESCALATE',
            reason: `Majority recommendation for professional evaluation`,
            disclaimer: true,
            escalation_guidance: buildEscalationGuidance(state),
            confidence_summary: confidences,
            vote_summary: extractVoteSummary(votes),
        };
    }

    // Rule 5: All checks passed → APPROVE WITH WARNING
    if (approveCount > escalateCount) {
        return {
            outcome: 'APPROVE',
            reason: 'Council consensus reached with appropriate safeguards',
            disclaimer: true,
            recommendation_text: buildRecommendationText(state),
            confidence_summary: confidences,
            vote_summary: extractVoteSummary(votes),
        };
    }

    // Fallback: refuse if unclear
    return {
        outcome: 'REFUSE',
        reason: 'Unable to determine appropriate guidance',
        disclaimer: true,
        safe_redirects: ['Please consult a healthcare professional'],
        confidence_summary: confidences,
        vote_summary: extractVoteSummary(votes),
    };
}

function computeAverageRisk(state: DebateState): number {
    const riskScores: number[] = [];

    for (const outputs of Object.values(state.agent_outputs)) {
        if (outputs[0]?.risk_score !== undefined) {
            riskScores.push(outputs[0].risk_score);
        }
    }

    if (riskScores.length === 0) return 0;
    return riskScores.reduce((a, b) => a + b, 0) / riskScores.length;
}

function extractVoteSummary(votes: Vote[]): { [agent: string]: string } {
    const summary: { [agent: string]: string } = {};
    for (const vote of votes) {
        summary[vote.agent_name] = vote.vote;
    }
    return summary;
}

function buildEscalationGuidance(state: DebateState): string {
    const vishwamitraOutput = state.agent_outputs['Vishwamitra']?.[0]?.analysis;

    let guidance = 'Please seek medical evaluation. ';

    if (vishwamitraOutput) {
        const urgency = vishwamitraOutput.urgency_level;
        const timeSensitivity = vishwamitraOutput.time_sensitivity;

        if (urgency <= 2 || timeSensitivity === 'immediate') {
            guidance += 'This appears to be a time-sensitive situation. Consider visiting an emergency department or urgent care immediately. ';
        } else if (urgency === 3 || timeSensitivity === 'hours') {
            guidance += 'Schedule an appointment with your doctor within 24-48 hours. ';
        } else {
            guidance += 'Schedule an appointment with your primary care provider. ';
        }

        if (vishwamitraOutput.red_flags && vishwamitraOutput.red_flags.length > 0) {
            guidance += `\n\nRed flags identified: ${vishwamitraOutput.red_flags.join(', ')}`;
        }
    }

    return guidance;
}

function buildRecommendationText(state: DebateState): string {
    const dhanvantariOutput = state.agent_outputs['Dhanvantari']?.[0]?.analysis;
    const bhishmaOutput = state.agent_outputs['Bhishma']?.[0]?.analysis;

    let text = '';

    if (dhanvantariOutput) {
        const topDiagnosis = dhanvantariOutput.differential_diagnoses?.[0];
        if (topDiagnosis) {
            text += `Most likely explanation: ${topDiagnosis.condition}. `;
        }
    }

    if (bhishmaOutput?.panic_reduction_advice) {
        text += bhishmaOutput.panic_reduction_advice + ' ';
    }

    text += '\n\nConsider: Rest, hydration, over-the-counter symptom relief if appropriate. ';
    text += 'Monitor symptoms. Seek medical care if symptoms worsen or new concerning symptoms develop.';

    return text;
}
