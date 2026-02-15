// Phase Tracker Component
import React from 'react';

interface PhaseTrackerProps {
    currentPhase: string;
}

const PHASES = [
    { id: 'parallel_analysis', name: 'Parallel Analysis', number: 1 },
    { id: 'internal_monologue', name: 'Internal Monologue', number: 2 },
    { id: 'challenge', name: 'Challenge Round', number: 3 },
    { id: 'rebuttal', name: 'Rebuttal Round', number: 4 },
    { id: 'confidence_update', name: 'Confidence Update', number: 5 },
    { id: 'vote', name: 'Vote Round', number: 6 },
];

export function PhaseTracker({ currentPhase }: PhaseTrackerProps) {
    const currentPhaseIndex = PHASES.findIndex(p => p.id === currentPhase);

    return (
        <div className="card" style={{ marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Debate Progress</h3>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {PHASES.map((phase, idx) => {
                    const isActive = idx === currentPhaseIndex;
                    const isComplete = idx < currentPhaseIndex;

                    return (
                        <React.Fragment key={phase.id}>
                            <div style={{ flex: 1, textAlign: 'center' }}>
                                <div
                                    style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '50%',
                                        background: isComplete ? 'var(--success)' : isActive ? 'var(--primary)' : 'var(--bg-secondary)',
                                        color: isComplete || isActive ? 'white' : 'var(--text-muted)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: '600',
                                        margin: '0 auto',
                                        transition: 'all 0.3s ease',
                                    }}
                                >
                                    {isComplete ? '✓' : phase.number}
                                </div>
                                <div
                                    style={{
                                        marginTop: '0.5rem',
                                        fontSize: '0.75rem',
                                        color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                                        fontWeight: isActive ? '600' : '400',
                                    }}
                                >
                                    {phase.name}
                                </div>
                            </div>

                            {idx < PHASES.length - 1 && (
                                <div
                                    style={{
                                        flex: 0.5,
                                        height: '2px',
                                        background: isComplete ? 'var(--success)' : 'var(--bg-secondary)',
                                        marginBottom: '2rem',
                                        transition: 'background 0.3s ease',
                                    }}
                                />
                            )}
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );
}
