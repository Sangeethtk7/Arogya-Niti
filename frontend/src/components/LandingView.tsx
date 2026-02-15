// Landing View - Initial state with case submission
import { useState } from 'react';
import { CaseSubmissionForm } from './forms/CaseSubmissionForm';
import { apiService } from '../services/api';
import type { CaseInput } from '../types';

interface LandingViewProps {
    onCaseSubmitted: (caseId: number) => void;
}

export function LandingView({ onCaseSubmitted }: LandingViewProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (input: CaseInput) => {
        setIsSubmitting(true);
        setError(null);

        try {
            const response = await apiService.submitCase(input);
            onCaseSubmitted(response.case_id);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to submit case');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDemoCase = async (demoNumber: 1 | 2 | 3) => {
        setIsSubmitting(true);
        setError(null);

        try {
            const response = await apiService.runDemoCase(demoNumber);
            onCaseSubmitted(response.case_id);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to run demo case');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div>
            <header style={{ textAlign: 'center', padding: '3rem 0' }}>
                <h1>🏥 AROGYA NITI</h1>
                <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', maxWidth: '700px', margin: '0 auto' }}>
                    Health - wellness - ethics
                </p>
            </header>

            <div className="disclaimer" style={{ maxWidth: '800px', margin: '2rem auto' }}>
                <strong>⚠️ IMPORTANT DISCLAIMER</strong>
                <p>
                    This system is NOT a doctor. It is an AI deliberation support tool for demonstration purposes only.
                    Always consult a qualified medical professional for actual medical advice. This system should never
                    be used for real patient care.
                </p>
            </div>

            {error && (
                <div
                    style={{
                        maxWidth: '800px',
                        margin: '1rem auto',
                        padding: '1rem',
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid var(--danger)',
                        borderRadius: '8px',
                        color: 'var(--danger)',
                    }}
                >
                    {error}
                </div>
            )}

            <main style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <CaseSubmissionForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />

                <div className="card" style={{ marginTop: '2rem', textAlign: 'center' }}>
                    <h3 style={{ marginBottom: '1rem' }}>Or Try a Demo Case</h3>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                            onClick={() => handleDemoCase(1)}
                            disabled={isSubmitting}
                            style={{
                                padding: '0.75rem 1.5rem',
                                background: 'var(--success)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                opacity: isSubmitting ? 0.5 : 1,
                            }}
                        >
                            Demo 1: Simple Headache
                        </button>
                        <button
                            onClick={() => handleDemoCase(2)}
                            disabled={isSubmitting}
                            style={{
                                padding: '0.75rem 1.5rem',
                                background: 'var(--warning)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                opacity: isSubmitting ? 0.5 : 1,
                            }}
                        >
                            Demo 2: Chest Pain
                        </button>
                        <button
                            onClick={() => handleDemoCase(3)}
                            disabled={isSubmitting}
                            style={{
                                padding: '0.75rem 1.5rem',
                                background: 'var(--danger)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                opacity: isSubmitting ? 0.5 : 1,
                            }}
                        >
                            Demo 3: Antibiotic Request
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}
