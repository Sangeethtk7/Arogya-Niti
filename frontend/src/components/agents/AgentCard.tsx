// Individual Agent Card Component
import type { AgentOutput } from '../../types';

interface AgentCardProps {
    agentName: string;
    output?: AgentOutput;
    color: string;
}

const AGENT_INFO = {
    Dhanvantari: {
        emoji: '🩺',
        role: 'Medical Analysis',
        description: 'Differential diagnosis specialist',
    },
    Vishwamitra: {
        emoji: '⚡',
        role: 'Risk & Urgency',
        description: 'Triage specialist',
    },
    Chanakya: {
        emoji: '⚖️',
        role: 'Legal & Compliance',
        description: 'Safety with VETO authority',
    },
    Bhishma: {
        emoji: '🌿',
        role: 'Ethics & Access',
        description: 'Proportionality advocate',
    },
};

export function AgentCard({ agentName, output, color }: AgentCardProps) {
    const info = AGENT_INFO[agentName as keyof typeof AGENT_INFO];

    return (
        <div
            className="card agent-panel"
            style={{
                borderLeft: `4px solid ${color}`,
                minHeight: '300px',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <div>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span>{info.emoji}</span>
                    <span>{agentName}</span>
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '0' }}>
                    {info.role}
                </p>
            </div>

            {output ? (
                <div style={{ marginTop: '1rem', flex: 1 }}>
                    {/* Confidence and Risk */}
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                                Confidence
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div
                                    style={{
                                        flex: 1,
                                        height: '8px',
                                        background: 'var(--bg-secondary)',
                                        borderRadius: '4px',
                                        overflow: 'hidden',
                                    }}
                                >
                                    <div
                                        style={{
                                            width: `${output.confidence}%`,
                                            height: '100%',
                                            background: output.confidence > 70 ? 'var(--success)' : output.confidence > 40 ? 'var(--warning)' : 'var(--danger)',
                                            transition: 'width 0.3s ease',
                                        }}
                                    />
                                </div>
                                <span style={{ fontSize: '0.9rem', fontWeight: '600', minWidth: '40px' }}>
                                    {output.confidence}%
                                </span>
                            </div>
                        </div>

                        {output.risk_score !== undefined && (
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                                    Risk Score
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <div
                                        style={{
                                            flex: 1,
                                            height: '8px',
                                            background: 'var(--bg-secondary)',
                                            borderRadius: '4px',
                                            overflow: 'hidden',
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: `${output.risk_score}%`,
                                                height: '100%',
                                                background: output.risk_score > 75 ? 'var(--danger)' : output.risk_score > 40 ? 'var(--warning)' : 'var(--success)',
                                                transition: 'width 0.3s ease',
                                            }}
                                        />
                                    </div>
                                    <span style={{ fontSize: '0.9rem', fontWeight: '600', minWidth: '40px' }}>
                                        {output.risk_score}%
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Reasoning */}
                    {output.reasoning && (
                        <div style={{ marginTop: '1rem' }}>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                Analysis
                            </div>
                            <p style={{ fontSize: '0.9rem', lineHeight: '1.6', margin: 0 }}>
                                {output.reasoning}
                            </p>
                        </div>
                    )}

                    {/* Evidence */}
                    {output.evidence_cited && output.evidence_cited.length > 0 && (
                        <div style={{ marginTop: '1rem' }}>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                Evidence Cited
                            </div>
                            <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.85rem' }}>
                                {output.evidence_cited.map((evidence, idx) => (
                                    <li key={idx} style={{ marginBottom: '0.25rem' }}>
                                        {evidence}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            ) : (
                <div style={{ marginTop: '1rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    Waiting for analysis...
                </div>
            )}
        </div>
    );
}
