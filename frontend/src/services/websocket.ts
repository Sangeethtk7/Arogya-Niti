// WebSocket Service for Real-time Debate Updates
import type { DebateEvent } from '../types';

const WS_URL = 'ws://localhost:4000/ws';

export type WebSocketEventHandler = (event: DebateEvent) => void;

export class WebSocketService {
    private ws: WebSocket | null = null;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;
    private reconnectDelay = 2000;
    private eventHandlers: WebSocketEventHandler[] = [];
    private currentCaseId: number | null = null;

    /**
     * Connect to WebSocket server
     */
    connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            try {
                this.ws = new WebSocket(WS_URL);

                this.ws.onopen = () => {
                    console.log('WebSocket connected');
                    this.reconnectAttempts = 0;

                    // Subscribe to current case if set
                    if (this.currentCaseId !== null) {
                        this.subscribeToCase(this.currentCaseId);
                    }

                    resolve();
                };

                this.ws.onmessage = (event) => {
                    try {
                        const data: DebateEvent = JSON.parse(event.data);

                        // Ignore heartbeat pings
                        if (data.type === 'PING') {
                            return;
                        }

                        this.eventHandlers.forEach(handler => handler(data));
                    } catch (error) {
                        console.error('Failed to parse WebSocket message:', error);
                    }
                };

                this.ws.onerror = (error) => {
                    console.error('WebSocket error:', error);
                    reject(error);
                };

                this.ws.onclose = () => {
                    console.log('WebSocket disconnected');
                    this.attemptReconnect();
                };
            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Subscribe to updates for a specific case
     */
    subscribeToCase(caseId: number): void {
        this.currentCaseId = caseId;

        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({
                type: 'subscribe',
                case_id: caseId,
            }));
            console.log(`Subscribed to case ${caseId}`);
        }
    }

    /**
     * Add event handler for debate updates
     */
    onEvent(handler: WebSocketEventHandler): () => void {
        this.eventHandlers.push(handler);

        // Return unsubscribe function
        return () => {
            this.eventHandlers = this.eventHandlers.filter(h => h !== handler);
        };
    }

    /**
     * Disconnect from WebSocket
     */
    disconnect(): void {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        this.currentCaseId = null;
        this.eventHandlers = [];
    }

    /**
     * Get connection status
     */
    isConnected(): boolean {
        return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
    }

    /**
     * Attempt to reconnect after disconnection
     */
    private attemptReconnect(): void {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error('Max reconnection attempts reached');
            return;
        }

        this.reconnectAttempts++;
        console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

        setTimeout(() => {
            this.connect().catch(error => {
                console.error('Reconnection failed:', error);
            });
        }, this.reconnectDelay * this.reconnectAttempts);
    }
}

export const wsService = new WebSocketService();
