// Agent Grid Layout Component
import { AgentCard } from './AgentCard';
import type { AgentOutput } from '../../types';
import { AGENT_NAMES } from '../../types';

interface AgentGridProps {
    agentOutputs: AgentOutput[];
}

const AGENT_COLORS = {
    [AGENT_NAMES.DHANVANTARI]: 'var(--agent-dhanvantari)',
    [AGENT_NAMES.VISHWAMITRA]: 'var(--agent-vishwamitra)',
    [AGENT_NAMES.CHANAKYA]: 'var(--agent-chanakya)',
    [AGENT_NAMES.BHISHMA]: 'var(--agent-bhishma)',
};

export function AgentGrid({ agentOutputs }: AgentGridProps) {
    // Get latest output for each agent
    const latestOutputs = Object.values(AGENT_NAMES).map(agentName => {
        const outputs = agentOutputs.filter(o => o.agent_name === agentName);
        return outputs[outputs.length - 1]; // Get most recent
    });

    return (
        <div
            className="grid"
            style={{
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.5rem',
            }}
        >
            {Object.values(AGENT_NAMES).map((agentName, idx) => (
                <AgentCard
                    key={agentName}
                    agentName={agentName}
                    output={latestOutputs[idx]}
                    color={AGENT_COLORS[agentName]}
                />
            ))}
        </div>
    );
}
