// Deliberation View - Live debate visualization
import { PhaseTracker } from './debate/PhaseTracker';
import { AgentGrid } from './agents/AgentGrid';
import { FinalDecision } from './debate/FinalDecision';
import { useDebateState } from '../utils/hooks';

interface DeliberationViewProps {
    caseId: number;
    onNewCase: () => void;
}

export function DeliberationView({ caseId, onNewCase }: DeliberationViewProps) {
    const { isConnected, currentPhase, agentOutputs, finalDecision } = useDebateState(caseId);

    return (
        <div>
            <header style={{ textAlign: 'center', padding: '2rem 0', borderBottom: '1px solid var(--border)' }}>
                <h1>🏥 AROGYA NITI</h1>
                <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
                    Case #{caseId} - Live Deliberation
                </p>
                <div style={{ marginTop: '1rem' }}>
                    <span
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.5rem 1rem',
                            background: isConnected ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            color: isConnected ? 'var(--success)' : 'var(--danger)',
                            borderRadius: '20px',
                            fontSize: '0.9rem',
                        }}
                    >
                        <span
                            style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: isConnected ? 'var(--success)' : 'var(--danger)',
                            }}
                        />
                        {isConnected ? 'Connected' : 'Disconnected'}
                    </span>
                </div>
            </header>

            <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem 1rem' }}>
                {currentPhase && <PhaseTracker currentPhase={currentPhase} />}

                <AgentGrid agentOutputs={agentOutputs} />

                {finalDecision && <FinalDecision decision={finalDecision} />}

                {finalDecision && (
                    <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                        <button
                            onClick={onNewCase}
                            style={{
                                padding: '1rem 2rem',
                                background: 'var(--primary)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '1.1rem',
                                cursor: 'pointer',
                            }}
                        >
                            Submit New Case
                        </button>
                    </div>
                )}

                {!currentPhase && !finalDecision && (
                    <div className="card" style={{ textAlign: 'center', marginTop: '2rem' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
                        <h3>Initializing AI Deliberation...</h3>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            The 4 AI agents are analyzing your case. This may take a moment.
                        </p>
                    </div>
                )}
            </main>

            <footer style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)', borderTop: '1px solid var(--border)', marginTop: '3rem' }}>
                <p>AROGYA NITI © 2026 | For Educational/Demo Purposes Only</p>
            </footer>
        </div>
    );
}
