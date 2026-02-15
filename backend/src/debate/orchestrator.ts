// Debate Orchestration Engine
import { DhanvantariAgent } from '../agents/dhanvantari.js';
import { VishwamitraAgent } from '../agents/vishwamitra.js';
import { ChanakyaAgent } from '../agents/chanakya.js';
import { BhishmaAgent } from '../agents/bhishma.js';
import { CaseInput, DebateState, AGENTS, FinalDecision, AnomalyDetectionResult } from '../types/index.js';
import { computeFinalDecision } from './decision-engine.js';
import { logger } from '../utils/logger.js';
import { detectAnomaly } from '../utils/ml-client.js';
import { executeSequentially } from '../utils/rate-limiter.js';
import { EventEmitter } from 'events';

export class DebateOrchestrator extends EventEmitter {
    private dhanvantari: DhanvantariAgent;
    private vishwamitra: VishwamitraAgent;
    private chanakya: ChanakyaAgent;
    private bhishma: BhishmaAgent;

    constructor() {
        super();
        this.dhanvantari = new DhanvantariAgent();
        this.vishwamitra = new VishwamitraAgent();
        this.chanakya = new ChanakyaAgent();
        this.bhishma = new BhishmaAgent();
    }

    /**
     * Run full multi-agent deliberation workflow
     */
    async orchestrateDebate(
        caseId: number,
        caseInput: CaseInput
    ): Promise<FinalDecision> {
        try {
            logger.info('Starting debate orchestration', { caseId });

            const state: DebateState = {
                case_id: caseId,
                current_phase: 'parallel_analysis',
                round_number: 0,
                agent_outputs: {},
                challenges: [],
                rebuttals: [],
                votes: [],
                veto_triggered: false,
                anomaly_detected: false,
            };

            // ML Anomaly Detection (if available)
            let anomalyResult: AnomalyDetectionResult | undefined;
            try {
                anomalyResult = await detectAnomaly(caseInput);
                state.anomaly_detected = anomalyResult.is_anomalous;
                this.emit('anomaly_detected', { caseId, anomalyResult });
            } catch (error) {
                logger.warn('ML service unavailable, continuing without anomaly detection');
            }

            // Phase 1: Parallel Analysis
            logger.info('Phase 1: Parallel Analysis');
            state.current_phase = 'parallel_analysis';
            this.emit('phase_change', { caseId, phase: 'parallel_analysis' });

            // Execute sequentially with delays to avoid rate limits
            const [dhanvantariOutput, vishwamitraOutput, chanakyaOutput, bhishmaOutput] =
                await executeSequentially([
                    () => this.dhanvantari.analyze(caseInput, anomalyResult),
                    () => this.vishwamitra.analyze(caseInput),
                    () => this.chanakya.analyze(caseInput),
                    () => this.bhishma.analyze(caseInput),
                ], 1000); // 1 second delay between each agent

            state.agent_outputs[AGENTS.DHANVANTARI] = [{
                agent_name: AGENTS.DHANVANTARI,
                round_number: 0,
                phase: 'parallel_analysis',
                analysis: dhanvantariOutput,
                confidence: dhanvantariOutput.confidence,
                risk_score: dhanvantariOutput.risk_score,
                reasoning: dhanvantariOutput.reasoning,
                evidence_cited: [], // Extracted from analysis
            }];

            state.agent_outputs[AGENTS.VISHWAMITRA] = [{
                agent_name: AGENTS.VISHWAMITRA,
                round_number: 0,
                phase: 'parallel_analysis',
                analysis: vishwamitraOutput,
                confidence: vishwamitraOutput.confidence,
                risk_score: vishwamitraOutput.risk_score,
                reasoning: vishwamitraOutput.reasoning,
                evidence_cited: vishwamitraOutput.rule_references,
            }];

            state.agent_outputs[AGENTS.CHANAKYA] = [{
                agent_name: AGENTS.CHANAKYA,
                round_number: 0,
                phase: 'parallel_analysis',
                analysis: chanakyaOutput,
                confidence: chanakyaOutput.confidence,
                risk_score: chanakyaOutput.legal_risk_score,
                reasoning: chanakyaOutput.reasoning,
                evidence_cited: chanakyaOutput.compliance_notes,
            }];

            state.agent_outputs[AGENTS.BHISHMA] = [{
                agent_name: AGENTS.BHISHMA,
                round_number: 0,
                phase: 'parallel_analysis',
                analysis: bhishmaOutput,
                confidence: bhishmaOutput.confidence,
                risk_score: 0,
                reasoning: bhishmaOutput.reasoning,
                evidence_cited: [],
            }];

            this.emit('agent_outputs', { caseId, outputs: state.agent_outputs, round: 0 });

            // Check for immediate veto
            if (chanakyaOutput.veto) {
                logger.info('Chanakya veto triggered, blocking case');
                state.veto_triggered = true;
                this.emit('veto_triggered', { caseId, agent: AGENTS.CHANAKYA, reason: chanakyaOutput.reasoning });

                const decision: FinalDecision = {
                    outcome: 'BLOCKED',
                    reason: chanakyaOutput.reasoning,
                    disclaimer: true,
                    safe_redirects: [chanakyaOutput.safe_alternative || 'Consult a healthcare professional'],
                    confidence_summary: this.extractConfidences(state),
                    vote_summary: {},
                };

                state.final_decision = decision;
                return decision;
            }

            // Phase 2: Internal Monologue Display (handled by frontend via events)
            state.current_phase = 'internal_monologue';
            this.emit('phase_change', { caseId, phase: 'internal_monologue' });

            // Phase 3: Challenge Round
            logger.info('Phase 3: Challenge Round');
            state.current_phase = 'challenge';
            state.round_number = 1;
            this.emit('phase_change', { caseId, phase: 'challenge' });

            const allOutputsForChallenge = this.extractAnalysesForChallenge(state);

            // Execute sequentially with delays to avoid rate limits
            const [dhanChallenge, vishChallenge, chanChallenge, bhishChallenge] =
                await executeSequentially([
                    () => this.dhanvantari.challenge(caseInput, allOutputsForChallenge),
                    () => this.vishwamitra.challenge(caseInput, allOutputsForChallenge),
                    () => this.chanakya.challenge(caseInput, allOutputsForChallenge),
                    () => this.bhishma.challenge(caseInput, allOutputsForChallenge),
                ], 1000); // 1 second delay between each agent

            state.challenges = [
                { challenger: AGENTS.DHANVANTARI, ...dhanChallenge },
                { challenger: AGENTS.VISHWAMITRA, ...vishChallenge },
                { challenger: AGENTS.CHANAKYA, ...chanChallenge },
                { challenger: AGENTS.BHISHMA, ...bhishChallenge },
            ];

            this.emit('challenges', { caseId, challenges: state.challenges });

            // Phase 4: Rebuttal Round
            logger.info('Phase 4: Rebuttal Round');
            state.current_phase = 'rebuttal';
            state.round_number = 2;
            this.emit('phase_change', { caseId, phase: 'rebuttal' });

            // Find rebuttals for each agent
            const rebuttals = await this.processRebuttals(state, caseInput);
            state.rebuttals = rebuttals;
            this.emit('rebuttals', { caseId, rebuttals });

            // Phase 5: Confidence Update
            logger.info('Phase 5: Confidence Update');
            state.current_phase = 'confidence_update';
            this.emit('phase_change', { caseId, phase: 'confidence_update' });

            // Update confidences based on rebuttals
            this.updateConfidences(state);
            this.emit('confidence_updated', { caseId, confidences: this.extractConfidences(state) });

            // Phase 6: Vote Round
            logger.info('Phase 6: Vote Round');
            state.current_phase = 'vote';
            state.round_number = 3;
            this.emit('phase_change', { caseId, phase: 'vote' });

            const debateHistory = this.compileDebateHistory(state);

            // Execute sequentially with delays to avoid rate limits
            const [dhanVote, vishVote, chanVote, bhishVote] = await executeSequentially([
                () => this.dhanvantari.vote(caseInput, debateHistory),
                () => this.vishwamitra.vote(caseInput, debateHistory),
                () => this.chanakya.vote(caseInput, debateHistory),
                () => this.bhishma.vote(caseInput, debateHistory),
            ], 1000); // 1 second delay between each agent

            state.votes = [
                { agent_name: AGENTS.DHANVANTARI, ...dhanVote },
                { agent_name: AGENTS.VISHWAMITRA, ...vishVote },
                { agent_name: AGENTS.CHANAKYA, ...chanVote },
                { agent_name: AGENTS.BHISHMA, ...bhishVote },
            ];

            this.emit('votes', { caseId, votes: state.votes });

            // Final Decision
            logger.info('Computing final decision');
            state.current_phase = 'decision';
            this.emit('phase_change', { caseId, phase: 'decision' });

            const decision = computeFinalDecision(
                state.votes,
                this.extractConfidences(state),
                chanakyaOutput.veto,
                state
            );

            state.final_decision = decision;
            this.emit('decision', { caseId, decision });

            logger.info('Debate orchestration completed', {
                caseId,
                outcome: decision.outcome
            });

            return decision;
        } catch (error) {
            logger.error('Debate orchestration failed', { caseId, error });
            throw error;
        }
    }

    private extractAnalysesForChallenge(state: DebateState): { [agent: string]: any } {
        const result: any = {};

        // Dhanvantari Summary
        const dhanOutput = state.agent_outputs[AGENTS.DHANVANTARI]?.[0]?.analysis;
        if (dhanOutput) {
            result[AGENTS.DHANVANTARI] = {
                diagnoses: dhanOutput.differential_diagnoses?.map((d: any) => ({
                    condition: d.condition,
                    probability: d.probability
                })),
                red_flags: dhanOutput.red_flags,
                confidence: dhanOutput.confidence,
                risk_score: dhanOutput.risk_score
            };
        }

        // Vishwamitra Summary
        const vishOutput = state.agent_outputs[AGENTS.VISHWAMITRA]?.[0]?.analysis;
        if (vishOutput) {
            result[AGENTS.VISHWAMITRA] = {
                urgency_level: vishOutput.urgency_level,
                escalation: vishOutput.escalation_recommendation,
                risk_score: vishOutput.risk_score,
                confidence: vishOutput.confidence,
                time_sensitivity: vishOutput.time_sensitivity
            };
        }

        // Chanakya Summary
        const chanOutput = state.agent_outputs[AGENTS.CHANAKYA]?.[0]?.analysis;
        if (chanOutput) {
            result[AGENTS.CHANAKYA] = {
                legal_risk_score: chanOutput.legal_risk_score,
                veto: chanOutput.veto,
                confidence: chanOutput.confidence,
                compliance_issue: chanOutput.compliance_notes?.length > 0
            };
        }

        // Bhishma Summary
        const bhishOutput = state.agent_outputs[AGENTS.BHISHMA]?.[0]?.analysis;
        if (bhishOutput) {
            result[AGENTS.BHISHMA] = {
                confidence: bhishOutput.confidence,
                ethical_concerns: bhishOutput.reasoning?.substring(0, 100) + '...' // Truncate reasoning
            };
        }

        return result;
    }

    private async processRebuttals(state: DebateState, caseInput: CaseInput): Promise<any[]> {
        const rebuttals: any[] = [];

        for (const challenge of state.challenges) {
            const challengedAgent = challenge.challenged;
            const originalAnalysis = state.agent_outputs[challengedAgent]?.[0]?.analysis;

            if (!originalAnalysis) continue;

            let rebuttal;
            switch (challengedAgent) {
                case AGENTS.DHANVANTARI:
                    rebuttal = await this.dhanvantari.rebuttal(challenge, originalAnalysis);
                    break;
                case AGENTS.VISHWAMITRA:
                    rebuttal = await this.vishwamitra.rebuttal(challenge, originalAnalysis);
                    break;
                case AGENTS.CHANAKYA:
                    rebuttal = await this.chanakya.rebuttal(challenge, originalAnalysis);
                    break;
                case AGENTS.BHISHMA:
                    rebuttal = await this.bhishma.rebuttal(challenge, originalAnalysis);
                    break;
            }

            if (rebuttal) {
                rebuttals.push({
                    agent_name: challengedAgent,
                    rebuttal_to: challenge.challenger,
                    ...rebuttal,
                });
            }
        }

        return rebuttals;
    }

    private updateConfidences(state: DebateState): void {
        for (const rebuttal of state.rebuttals) {
            const agentOutputs = state.agent_outputs[rebuttal.agent_name];
            if (agentOutputs && agentOutputs[0]) {
                const change = rebuttal.confidence_change || 0;
                agentOutputs[0].confidence = Math.max(0, Math.min(100, agentOutputs[0].confidence + change));
            }
        }
    }

    private extractConfidences(state: DebateState): { [agent: string]: number } {
        const result: { [agent: string]: number } = {};
        for (const [agent, outputs] of Object.entries(state.agent_outputs)) {
            result[agent] = outputs[0]?.confidence || 0;
        }
        return result;
    }

    private compileDebateHistory(state: DebateState): any {
        return {
            agent_outputs: state.agent_outputs,
            challenges: state.challenges,
            rebuttals: state.rebuttals,
            anomaly_detected: state.anomaly_detected,
        };
    }
}
