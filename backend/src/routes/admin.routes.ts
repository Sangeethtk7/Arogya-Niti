// Admin Routes
import express from 'express';
import { db } from '../db/client.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

/**
 * GET /api/admin/metrics
 * Dashboard metrics
 */
router.get('/metrics', async (req, res) => {
    try {
        const timeRange = (req.query.range as string) || '7d';
        const metrics = await db.getMetrics(timeRange);

        res.json(metrics);
    } catch (error) {
        logger.error('Metrics fetch failed', { error });
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/admin/cases
 * List cases with filters
 */
router.get('/cases', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit as string) || 50;
        const offset = parseInt(req.query.offset as string) || 0;

        const result = await db.query(
            `SELECT id, symptoms, age, status, created_at 
       FROM cases 
       ORDER BY created_at DESC 
       LIMIT $1 OFFSET $2`,
            [limit, offset]
        );

        res.json({ cases: result.rows });
    } catch (error) {
        logger.error('Cases list fetch failed', { error });
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/admin/vetos
 * Veto events
 */
router.get('/vetos', async (req, res) => {
    try {
        const result = await db.query(
            `SELECT v.*, c.symptoms 
       FROM veto_events v 
       JOIN cases c ON v.case_id = c.id 
       ORDER BY v.timestamp DESC 
       LIMIT 100`
        );

        res.json({ veto_events: result.rows });
    } catch (error) {
        logger.error('Veto events fetch failed', { error });
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
