// Custom React Hooks for State Management
import { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { wsService } from '../services/websocket';
import type { DebateEvent, AgentOutput, Vote, FinalDecision } from '../types';

/**
 * Hook to check backend health status
 */
export function useBackendHealth() {
    const [isHealthy, setIsHealthy] = useState(false);
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const checkHealth = async () => {
            try {
                await apiService.checkHealth();
                setIsHealthy(true);
            } catch (error) {
                console.error('Backend health check failed:', error);
                setIsHealthy(false);
            } finally {
                setIsChecking(false);
            }
        };

        checkHealth();

        // Poll every 30 seconds
        const interval = setInterval(checkHealth, 30000);
        return () => clearInterval(interval);
    }, []);

    return { isHealthy, isChecking };
}

/**
 * Hook to manage WebSocket connection
 */
export function useWebSocket(caseId: number | null) {
    const [isConnected, setIsConnected] = useState(false);
    const [events, setEvents] = useState<DebateEvent[]>([]);

    useEffect(() => {
        if (caseId === null) return;

        const connect = async () => {
            try {
                await wsService.connect();
                wsService.subscribeToCase(caseId);
                setIsConnected(true);
            } catch (error) {
                console.error('WebSocket connection failed:', error);
                setIsConnected(false);
            }
        };

        connect();

        const unsubscribe = wsService.onEvent((event: DebateEvent) => {
            setEvents(prev => [...prev, event]);
        });

        return () => {
            unsubscribe();
            wsService.disconnect();
            setIsConnected(false);
        };
    }, [caseId]);

    return { isConnected, events };
}

/**
 * Hook to track debate state from WebSocket events
 */
export function useDebateState(caseId: number | null) {
    const { isConnected, events } = useWebSocket(caseId);
    const [currentPhase, setCurrentPhase] = useState<string>('');
    const [agentOutputs, setAgentOutputs] = useState<AgentOutput[]>([]);
    const [votes, setVotes] = useState<Vote[]>([]);
    const [finalDecision, setFinalDecision] = useState<FinalDecision | null>(null);
    const [challenges, setChallenges] = useState<any[]>([]);

    useEffect(() => {
        events.forEach(event => {
            console.log('Processing WebSocket event:', event.type, event);

            switch (event.type) {
                case 'phase_change':
                    console.log('Setting phase to:', event.data.phase);
                    setCurrentPhase(event.data.phase);
                    break;

                case 'agent_outputs':
                    console.log('Received agent outputs:', event.data);
                    // Backend sends all outputs at once, extract them
                    const outputs = event.data.outputs || {};
                    const outputArray = Object.entries(outputs).flatMap(([agentName, agentOutputs]: [string, any]) =>
                        (agentOutputs as any[]).map(output => ({
                            ...output,
                            agent_name: agentName
                        }))
                    );
                    setAgentOutputs(outputArray);
                    break;

                case 'challenges':
                    console.log('Received challenges:', event.data);
                    setChallenges(event.data.challenges || []);
                    break;

                case 'votes':
                    console.log('Received votes:', event.data);
                    setVotes(event.data.votes || []);
                    break;

                case 'decision':
                    console.log('Received final decision:', event.data);
                    setFinalDecision(event.data.decision);
                    break;

                case 'veto_triggered':
                    console.log('Veto triggered:', event.data);
                    // Create a decision object for veto
                    setFinalDecision({
                        outcome: 'BLOCKED',
                        reason: event.data.reason,
                        disclaimer: true,
                        safe_redirects: [],
                        confidence_summary: {},
                        vote_summary: {}
                    });
                    break;
            }
        });
    }, [events]);

    return {
        isConnected,
        currentPhase,
        agentOutputs,
        votes,
        finalDecision,
        challenges,
        allEvents: events,
    };
}
