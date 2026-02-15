-- MediCouncil AI Database Schema
-- PostgreSQL 15+

-- Cases table: stores patient symptom input
CREATE TABLE IF NOT EXISTS cases (
    id SERIAL PRIMARY KEY,
    symptoms TEXT[] NOT NULL,
    age INTEGER,
    duration TEXT,
    severity INTEGER CHECK (severity BETWEEN 1 AND 10),
    medical_history TEXT,
    current_medications TEXT,
    allergies TEXT,
    query_text TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Agent outputs table: stores each agent's analysis per case
CREATE TABLE IF NOT EXISTS agent_outputs (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES cases(id) ON DELETE CASCADE,
    agent_name VARCHAR(50) NOT NULL,
    round_number INTEGER NOT NULL,
    phase VARCHAR(50) NOT NULL,
    analysis_json JSONB NOT NULL,
    confidence DECIMAL(5,2) CHECK (confidence BETWEEN 0 AND 100),
    risk_score DECIMAL(5,2) CHECK (risk_score BETWEEN 0 AND 100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Debate rounds table: tracks debate phases
CREATE TABLE IF NOT EXISTS debate_rounds (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES cases(id) ON DELETE CASCADE,
    round_number INTEGER NOT NULL,
    phase VARCHAR(50) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Votes table: vote decisions per agent
CREATE TABLE IF NOT EXISTS votes (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES cases(id) ON DELETE CASCADE,
    agent_name VARCHAR(50) NOT NULL,
    vote_type VARCHAR(20) CHECK (vote_type IN ('APPROVE', 'ESCALATE', 'REFUSE')),
    confidence DECIMAL(5,2) CHECK (confidence BETWEEN 0 AND 100),
    reasoning TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Confidence history table: tracks confidence changes over debate rounds
CREATE TABLE IF NOT EXISTS confidence_history (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES cases(id) ON DELETE CASCADE,
    agent_name VARCHAR(50) NOT NULL,
    round_number INTEGER NOT NULL,
    confidence_before DECIMAL(5,2),
    confidence_after DECIMAL(5,2),
    reason TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Veto events table: legal/safety veto tracking
CREATE TABLE IF NOT EXISTS veto_events (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES cases(id) ON DELETE CASCADE,
    vetoed_by VARCHAR(50) NOT NULL,
    veto_reason TEXT NOT NULL,
    trigger_type VARCHAR(100),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Refusals table: system refusal tracking
CREATE TABLE IF NOT EXISTS refusals (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES cases(id) ON DELETE CASCADE,
    refusal_reason TEXT NOT NULL,
    refusal_type VARCHAR(50),
    agent_agreement_pct DECIMAL(5,2),
    avg_confidence DECIMAL(5,2),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Anomaly flags table: rare disease pattern alerts
CREATE TABLE IF NOT EXISTS anomaly_flags (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES cases(id) ON DELETE CASCADE,
    anomaly_score DECIMAL(5,4),
    flagged_patterns TEXT[],
    ml_model_version VARCHAR(50),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_cases_created_at ON cases(created_at DESC);
CREATE INDEX idx_agent_outputs_case_id ON agent_outputs(case_id);
CREATE INDEX idx_agent_outputs_agent_name ON agent_outputs(agent_name);
CREATE INDEX idx_votes_case_id ON votes(case_id);
CREATE INDEX idx_veto_events_case_id ON veto_events(case_id);
CREATE INDEX idx_anomaly_flags_case_id ON anomaly_flags(case_id);

-- Updated timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_cases_updated_at BEFORE UPDATE ON cases
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
