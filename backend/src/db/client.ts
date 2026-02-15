// Database Client
import pg from 'pg';
import { config } from '../utils/config.js';
import { logger } from '../utils/logger.js';

const { Pool } = pg;

export const pool = new Pool({
    connectionString: config.DATABASE_URL,
});

let isConnected = false;

// In-memory store for fallback
const memoryStore = {
    cases: new Map<number, any>(),
    agentOutputs: [] as any[],
    votes: [] as any[],
    vetos: [] as any[],
    refusals: [] as any[],
    anomalies: [] as any[],
    currentId: 1,
};

pool.on('error', (err) => {
    logger.error('Unexpected database error', { error: err });
    isConnected = false;
});

// Test connection
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        logger.warn('Database connection failed - running with IN-MEMORY fallback', { error: err.message });
        isConnected = false;
    } else {
        logger.info('Database connected successfully');
        isConnected = true;
    }
});

export const db = {
    query: (text: string, params?: any[]) => {
        if (!isConnected) {
            logger.warn('Query ignored (using in-memory store)', { text });
            return Promise.resolve({ rows: [] });
        }
        return pool.query(text, params);
    },

    // Cases
    async createCase(caseData: any) {
        if (!isConnected) {
            const id = memoryStore.currentId++;
            const newCase = {
                id,
                ...caseData,
                status: 'in_progress',
                created_at: new Date(),
            };
            memoryStore.cases.set(id, newCase);
            return id;
        }

        const { symptoms, age, duration, severity, medical_history, current_medications, allergies, query_text } = caseData;
        const result = await pool.query(
            `INSERT INTO cases (symptoms, age, duration, severity, medical_history, current_medications, allergies, query_text, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'in_progress')
       RETURNING id`,
            [symptoms, age, duration, severity, medical_history, current_medications, allergies, query_text]
        );
        return result.rows[0].id;
    },

    async updateCaseStatus(caseId: number, status: string) {
        if (!isConnected) {
            const existingCase = memoryStore.cases.get(caseId);
            if (existingCase) {
                existingCase.status = status;
                memoryStore.cases.set(caseId, existingCase);
            }
            return;
        }
        await pool.query('UPDATE cases SET status = $1 WHERE id = $2', [status, caseId]);
    },

    // Agent outputs
    async saveAgentOutput(caseId: number, agentName: string, roundNumber: number, phase: string, analysisJson: any, confidence: number, riskScore: number) {
        if (!isConnected) {
            memoryStore.agentOutputs.push({
                case_id: caseId,
                agent_name: agentName,
                round_number: roundNumber,
                phase,
                analysis_json: analysisJson,
                confidence,
                risk_score: riskScore,
                created_at: new Date(),
            });
            return;
        }
        await pool.query(
            `INSERT INTO agent_outputs (case_id, agent_name, round_number, phase, analysis_json, confidence, risk_score)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [caseId, agentName, roundNumber, phase, analysisJson, confidence, riskScore]
        );
    },

    // Debate rounds
    async saveDebateRound(caseId: number, roundNumber: number, phase: string) {
        if (!isConnected) return; // No specific store needed for rounds in memory for this demo
        await pool.query(
            `INSERT INTO debate_rounds (case_id, round_number, phase)
       VALUES ($1, $2, $3)`,
            [caseId, roundNumber, phase]
        );
    },

    // Votes
    async saveVote(caseId: number, agentName: string, voteType: string, confidence: number, reasoning: string) {
        if (!isConnected) {
            memoryStore.votes.push({
                case_id: caseId,
                agent_name: agentName,
                vote_type: voteType,
                confidence,
                reasoning,
                created_at: new Date(),
            });
            return;
        }
        await pool.query(
            `INSERT INTO votes (case_id, agent_name, vote_type, confidence, reasoning)
       VALUES ($1, $2, $3, $4, $5)`,
            [caseId, agentName, voteType, confidence, reasoning]
        );
    },

    // Veto events
    async saveVetoEvent(caseId: number, vetoedBy: string, reason: string, triggerType: string) {
        if (!isConnected) {
            memoryStore.vetos.push({
                case_id: caseId,
                vetoed_by: vetoedBy,
                veto_reason: reason,
                trigger_type: triggerType,
                timestamp: new Date(),
            });
            return;
        }
        await pool.query(
            `INSERT INTO veto_events (case_id, vetoed_by, veto_reason, trigger_type)
       VALUES ($1, $2, $3, $4)`,
            [caseId, vetoedBy, reason, triggerType]
        );
    },

    // Refusals
    async saveRefusal(caseId: number, reason: string, refusalType: string, agreementPct: number, avgConfidence: number) {
        if (!isConnected) {
            memoryStore.refusals.push({
                case_id: caseId,
                refusal_reason: reason,
                refusal_type: refusalType,
                agent_agreement_pct: agreementPct,
                avg_confidence: avgConfidence,
                timestamp: new Date(),
            });
            return;
        }
        await pool.query(
            `INSERT INTO refusals (case_id, refusal_reason, refusal_type, agent_agreement_pct, avg_confidence)
       VALUES ($1, $2, $3, $4, $5)`,
            [caseId, reason, refusalType, agreementPct, avgConfidence]
        );
    },

    // Anomaly flags
    async saveAnomalyFlag(caseId: number, anomalyScore: number, flaggedPatterns: string[], mlVersion: string) {
        if (!isConnected) {
            memoryStore.anomalies.push({
                case_id: caseId,
                anomaly_score: anomalyScore,
                flagged_patterns: flaggedPatterns,
                ml_model_version: mlVersion,
            });
            return;
        }
        await pool.query(
            `INSERT INTO anomaly_flags (case_id, anomaly_score, flagged_patterns, ml_model_version)
       VALUES ($1, $2, $3, $4)`,
            [caseId, anomalyScore, flaggedPatterns, mlVersion]
        );
    },

    // Analytics
    async getMetrics(timeRange: string = '7d') {
        if (!isConnected) {
            const voteDist = memoryStore.votes.reduce((acc, vote) => {
                acc[vote.vote_type] = (acc[vote.vote_type] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

            return {
                total_cases: memoryStore.cases.size,
                refusal_count: memoryStore.refusals.length,
                veto_count: memoryStore.vetos.length,
                vote_distribution: Object.entries(voteDist).map(([type, count]) => ({ vote_type: type, count })),
            };
        }

        // Total cases
        const totalCases = await pool.query(
            `SELECT COUNT(*) as count FROM cases WHERE created_at > NOW() - INTERVAL '${timeRange}'`
        );

        // Refusal rate
        const refusals = await pool.query(
            `SELECT COUNT(*) as count FROM refusals WHERE timestamp > NOW() - INTERVAL '${timeRange}'`
        );

        // Veto frequency
        const vetos = await pool.query(
            `SELECT COUNT(*) as count FROM veto_events WHERE timestamp > NOW() - INTERVAL '${timeRange}'`
        );

        // Vote distribution
        const voteDistribution = await pool.query(
            `SELECT vote_type, COUNT(*) as count 
       FROM votes 
       WHERE created_at > NOW() - INTERVAL '${timeRange}'
       GROUP BY vote_type`
        );

        return {
            total_cases: parseInt(totalCases.rows[0].count),
            refusal_count: parseInt(refusals.rows[0].count),
            veto_count: parseInt(vetos.rows[0].count),
            vote_distribution: voteDistribution.rows,
        };
    },
};
