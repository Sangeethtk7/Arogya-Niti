// Express Server
import express from 'express';
import cors from 'cors';
import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import { config } from './utils/config.js';
import { logger } from './utils/logger.js';
import caseRoutes from './routes/case.routes.js';
import adminRoutes from './routes/admin.routes.js';

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Middleware
app.use(cors({ origin: config.CORS_ORIGIN }));
app.use(express.json());

// Request logging
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path}`);
    next();
});

// Routes
app.use('/api/cases', caseRoutes);
app.use('/api/admin', adminRoutes);

// Root route for verification
app.get('/', (req, res) => {
    res.send('MediCouncil AI Backend is Running 🚀');
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// WebSocket connection handling
const caseSubscriptions = new Map<number, Set<WebSocket>>();

wss.on('connection', (ws: WebSocket, req) => {
    logger.info('WebSocket client connected');

    // Setup heartbeat: Send a ping every 10 seconds to keep connection alive
    const heartbeatInterval = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'PING' }));
        }
    }, 10000);

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message.toString());

            if (data.type === 'subscribe' && data.case_id) {
                const caseId = parseInt(data.case_id);
                if (!caseSubscriptions.has(caseId)) {
                    caseSubscriptions.set(caseId, new Set());
                }
                caseSubscriptions.get(caseId)!.add(ws);
                logger.info('Client subscribed to case', { caseId });
            }
        } catch (error) {
            logger.error('WebSocket message error', { error });
        }
    });

    ws.on('close', () => {
        // Clear heartbeat interval
        clearInterval(heartbeatInterval);

        // Remove from all subscriptions
        for (const [caseId, subscribers] of caseSubscriptions.entries()) {
            subscribers.delete(ws);
            if (subscribers.size === 0) {
                caseSubscriptions.delete(caseId);
            }
        }
        logger.info('WebSocket client disconnected');
    });
});

// Broadcast helper
const broadcastToCase = (caseId: number, eventType: string, data: any) => {
    const subscribers = caseSubscriptions.get(caseId);
    logger.info('broadcastToCase called', { caseId, eventType, subscriberCount: subscribers?.size || 0 });

    if (!subscribers) {
        logger.warn('No subscribers for case', { caseId });
        return;
    }

    const message = JSON.stringify({
        type: eventType,
        case_id: caseId,
        data,
        timestamp: new Date().toISOString(),
    });

    let sentCount = 0;
    for (const client of subscribers) {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
            sentCount++;
        }
    }
    logger.info('Broadcast sent', { caseId, eventType, sentCount });
};

// Make broadcastToCase available to routes
app.set('wss', { broadcastToCase });

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    logger.error('Unhandled error', { error: err });
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
server.listen(config.PORT, () => {
    logger.info(`🚀 MediCouncil AI backend running on port ${config.PORT}`);
    logger.info(`📡 WebSocket server available at ws://localhost:${config.PORT}/ws`);
    logger.info(`🏥 API documentation available at http://localhost:${config.PORT}/api/health`);
});

export default app;
