// Case Routes
import express from 'express';
import { DebateOrchestrator } from '../debate/orchestrator.js';
import { db } from '../db/client.js';
import { getDemoCase } from '../demo/cases.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

// Active debate sessions (case_id → orchestrator)
const activeSessions = new Map<number, DebateOrchestrator>();

/**
 * POST /api/cases/submit
 * Submit new case for deliberation
 */
router.post('/submit', async (req, res) => {
    try {
        const caseInput = req.body;

        // Validate input
        if (!caseInput.symptoms || caseInput.symptoms.length === 0) {
            return res.status(400).json({ error: 'Symptoms are required' });
        }

        // Create case in database
        const caseId = await db.createCase(caseInput);

        logger.info('New case submitted', { caseId });

        // Start debate orchestration in background
        const orchestrator = new DebateOrchestrator();
        activeSessions.set(caseId, orchestrator);

        // Emit events via WebSocket (handled by server.ts)
        orchestrator.on('phase_change', (event) => {
            req.app.get('wss')?.broadcastToCase(caseId, 'phase_change', event);
        });

        orchestrator.on('agent_outputs', (event) => {
            req.app.get('wss')?.broadcastToCase(caseId, 'agent_outputs', event);
        });

        orchestrator.on('challenges', (event) => {
            req.app.get('wss')?.broadcastToCase(caseId, 'challenges', event);
        });

        orchestrator.on('rebuttals', (event) => {
            req.app.get('wss')?.broadcastToCase(caseId, 'rebuttals', event);
        });

        orchestrator.on('confidence_updated', (event) => {
            req.app.get('wss')?.broadcastToCase(caseId, 'confidence_updated', event);
        });

        orchestrator.on('votes', (event) => {
            req.app.get('wss')?.broadcastToCase(caseId, 'votes', event);
        });

        orchestrator.on('decision', (event) => {
            req.app.get('wss')?.broadcastToCase(caseId, 'decision', event);
        });

        orchestrator.on('veto_triggered', async (event) => {
            req.app.get('wss')?.broadcastToCase(caseId, 'veto_triggered', event);
            await db.saveVetoEvent(caseId, event.agent, event.reason, 'auto');
        });

        // Run orchestration async
        orchestrator.orchestrateDebate(caseId, caseInput)
            .then(async (decision) => {
                await db.updateCaseStatus(caseId, 'completed');

                // Save to database
                if (decision.outcome === 'REFUSE') {
                    await db.saveRefusal(caseId, decision.reason, 'low_confidence', 0, 0);
                }

                activeSessions.delete(caseId);
            })
            .catch(async (error) => {
                logger.error('Debate orchestration error', { caseId, error });
                await db.updateCaseStatus(caseId, 'error');
                activeSessions.delete(caseId);
            });

        res.json({ case_id: caseId, status: 'in_progress' });
    } catch (error) {
        logger.error('Case submission failed', { error });
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/cases/:id/status
 * Get case status
 */
router.get('/:id/status', async (req, res) => {
    try {
        const caseId = parseInt(req.params.id);
        const result = await db.query('SELECT status FROM cases WHERE id = $1', [caseId]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Case not found' });
        }

        res.json({ case_id: caseId, status: result.rows[0].status });
    } catch (error) {
        logger.error('Status check failed', { error });
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/cases/:id/debate
 * Get full debate transcript
 */
router.get('/:id/debate', async (req, res) => {
    try {
        const caseId = parseInt(req.params.id);

        const outputs = await db.query(
            'SELECT * FROM agent_outputs WHERE case_id = $1 ORDER BY round_number, created_at',
            [caseId]
        );

        const votes = await db.query(
            'SELECT * FROM votes WHERE case_id = $1',
            [caseId]
        );

        res.json({
            case_id: caseId,
            agent_outputs: outputs.rows,
            votes: votes.rows,
        });
    } catch (error) {
        logger.error('Debate transcript fetch failed', { error });
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * POST /api/cases/demo/:caseNumber
 * Run demo case
 */
router.post('/demo/:caseNumber', async (req, res) => {
    try {
        const caseNumber = req.params.caseNumber;
        const demoInput = getDemoCase(caseNumber);

        if (!demoInput) {
            return res.status(404).json({ error: 'Demo case not found' });
        }

        // Submit as regular case
        const caseId = await db.createCase(demoInput);

        logger.info('Demo case started', { caseId, caseNumber });

        const orchestrator = new DebateOrchestrator();
        activeSessions.set(caseId, orchestrator);

        // Set up event handlers for WebSocket broadcasting
        orchestrator.on('phase_change', (event) => {
            logger.info('Broadcasting phase_change', { caseId, phase: event.phase });
            req.app.get('wss')?.broadcastToCase(caseId, 'phase_change', event);
        });

        orchestrator.on('agent_outputs', (event) => {
            logger.info('Broadcasting agent_outputs', { caseId, round: event.round });
            req.app.get('wss')?.broadcastToCase(caseId, 'agent_outputs', event);
        });

        orchestrator.on('challenges', (event) => {
            logger.info('Broadcasting challenges', { caseId });
            req.app.get('wss')?.broadcastToCase(caseId, 'challenges', event);
        });

        orchestrator.on('rebuttals', (event) => {
            logger.info('Broadcasting rebuttals', { caseId });
            req.app.get('wss')?.broadcastToCase(caseId, 'rebuttals', event);
        });

        orchestrator.on('confidence_updated', (event) => {
            logger.info('Broadcasting confidence_updated', { caseId });
            req.app.get('wss')?.broadcastToCase(caseId, 'confidence_updated', event);
        });

        orchestrator.on('votes', (event) => {
            logger.info('Broadcasting votes', { caseId });
            req.app.get('wss')?.broadcastToCase(caseId, 'votes', event);
        });

        orchestrator.on('decision', (event) => {
            logger.info('Broadcasting decision', { caseId, outcome: event.decision.outcome });
            req.app.get('wss')?.broadcastToCase(caseId, 'decision', event);
        });

        orchestrator.on('veto_triggered', async (event) => {
            logger.info('Broadcasting veto_triggered', { caseId, agent: event.agent });
            req.app.get('wss')?.broadcastToCase(caseId, 'veto_triggered', event);
            await db.saveVetoEvent(caseId, event.agent, event.reason, 'auto');
        });

        orchestrator.orchestrateDebate(caseId, demoInput)
            .then(async (decision) => {
                await db.updateCaseStatus(caseId, 'completed');
                activeSessions.delete(caseId);
            })
            .catch(async (error) => {
                logger.error('Demo orchestration error', { caseId, error });
                await db.updateCaseStatus(caseId, 'error');
                activeSessions.delete(caseId);
            });

        res.json({ case_id: caseId, status: 'in_progress', demo: caseNumber });
    } catch (error) {
        logger.error('Demo case failed', { error });
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
