// Final Decision Display Component
import type { FinalDecision } from '../../types';

interface FinalDecisionProps {
    decision: FinalDecision;
}

const OUTCOME_STYLES = {
    APPROVE: {
        background: 'rgba(16, 185, 129, 0.1)',
        border: '2px solid var(--success)',
        color: 'var(--success)',
        emoji: '✅',
    },
    ESCALATE: {
        background: 'rgba(245, 158, 11, 0.1)',
        border: '2px solid var(--warning)',
        color: 'var(--warning)',
        emoji: '⚠️',
    },
    REFUSE: {
        background: 'rgba(239, 68, 68, 0.1)',
        border: '2px solid var(--danger)',
        color: 'var(--danger)',
        emoji: '❌',
    },
    BLOCKED: {
        background: 'rgba(239, 68, 68, 0.1)',
        border: '2px solid var(--danger)',
        color: 'var(--danger)',
        emoji: '🚫',
    },
};

export function FinalDecision({ decision }: FinalDecisionProps) {
    const style = OUTCOME_STYLES[decision.outcome];

    return (
        <div
            className="card"
            style={{
                ...style,
                marginTop: '2rem',
                textAlign: 'center',
            }}
        >
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                {style.emoji}
            </div>

            <h2 style={{ color: style.color, marginBottom: '1rem' }}>
                {decision.outcome}
            </h2>

            <p style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>
                {decision.reason}
            </p>

            {decision.recommendation_text && (
                <div
                    style={{
                        background: 'var(--bg-secondary)',
                        padding: '1rem',
                        borderRadius: '8px',
                        marginTop: '1rem',
                        textAlign: 'left',
                    }}
                >
                    <h4 style={{ marginBottom: '0.5rem' }}>Recommendation</h4>
                    <p style={{ margin: 0 }}>{decision.recommendation_text}</p>
                </div>
            )}

            {decision.escalation_guidance && (
                <div
                    style={{
                        background: 'var(--bg-secondary)',
                        padding: '1rem',
                        borderRadius: '8px',
                        marginTop: '1rem',
                        textAlign: 'left',
                    }}
                >
                    <h4 style={{ marginBottom: '0.5rem' }}>Escalation Guidance</h4>
                    <p style={{ margin: 0 }}>{decision.escalation_guidance}</p>
                </div>
            )}

            {decision.safe_redirects && decision.safe_redirects.length > 0 && (
                <div
                    style={{
                        background: 'var(--bg-secondary)',
                        padding: '1rem',
                        borderRadius: '8px',
                        marginTop: '1rem',
                        textAlign: 'left',
                    }}
                >
                    <h4 style={{ marginBottom: '0.5rem' }}>Safe Alternatives</h4>
                    <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
                        {decision.safe_redirects.map((redirect, idx) => (
                            <li key={idx}>{redirect}</li>
                        ))}
                    </ul>
                </div>
            )}

            {decision.disclaimer && (
                <div
                    style={{
                        marginTop: '1.5rem',
                        padding: '1rem',
                        background: 'rgba(239, 68, 68, 0.05)',
                        borderRadius: '8px',
                        fontSize: '0.9rem',
                        color: 'var(--text-secondary)',
                    }}
                >
                    <strong>⚠️ DISCLAIMER:</strong> This is NOT medical advice. Always consult a qualified healthcare professional for actual medical guidance.
                </div>
            )}

            {/* Vote Summary */}
            <div style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                {Object.entries(decision.vote_summary).map(([agent, vote]) => (
                    <div
                        key={agent}
                        style={{
                            padding: '0.75rem',
                            background: 'var(--bg-secondary)',
                            borderRadius: '8px',
                            fontSize: '0.85rem',
                        }}
                    >
                        <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{agent}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>{vote}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}
