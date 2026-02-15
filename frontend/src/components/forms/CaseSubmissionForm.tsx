// Case Submission Form Component
import React, { useState } from 'react';
import type { CaseInput } from '../../types';

interface CaseSubmissionFormProps {
    onSubmit: (input: CaseInput) => void;
    isSubmitting: boolean;
}

export function CaseSubmissionForm({ onSubmit, isSubmitting }: CaseSubmissionFormProps) {
    const [symptoms, setSymptoms] = useState<string[]>([]);
    const [symptomInput, setSymptomInput] = useState('');
    const [age, setAge] = useState('');
    const [duration, setDuration] = useState('');
    const [severity, setSeverity] = useState('5');
    const [medicalHistory, setMedicalHistory] = useState('');
    const [queryText, setQueryText] = useState('');

    const handleAddSymptom = () => {
        if (symptomInput.trim() && !symptoms.includes(symptomInput.trim())) {
            setSymptoms([...symptoms, symptomInput.trim()]);
            setSymptomInput('');
        }
    };

    const handleRemoveSymptom = (symptom: string) => {
        setSymptoms(symptoms.filter(s => s !== symptom));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (symptoms.length === 0 && !queryText.trim()) {
            alert('Please add at least one symptom or enter a query');
            return;
        }

        const input: CaseInput = {
            symptoms,
            age: age ? parseInt(age) : undefined,
            duration: duration || undefined,
            severity: parseInt(severity),
            medical_history: medicalHistory || undefined,
            query_text: queryText || undefined,
        };

        onSubmit(input);
    };

    return (
        <form onSubmit={handleSubmit} className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2>Submit Medical Case</h2>

            <div style={{ marginTop: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    Symptoms *
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <input
                        type="text"
                        value={symptomInput}
                        onChange={(e) => setSymptomInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSymptom())}
                        placeholder="Enter a symptom and press Enter"
                        style={{
                            flex: 1,
                            padding: '0.75rem',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            background: 'var(--bg-secondary)',
                            color: 'var(--text-primary)',
                        }}
                    />
                    <button
                        type="button"
                        onClick={handleAddSymptom}
                        style={{
                            padding: '0.75rem 1.5rem',
                            background: 'var(--primary)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                        }}
                    >
                        Add
                    </button>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {symptoms.map(symptom => (
                        <span
                            key={symptom}
                            style={{
                                padding: '0.5rem 1rem',
                                background: 'rgba(99, 102, 241, 0.1)',
                                borderRadius: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                            }}
                        >
                            {symptom}
                            <button
                                type="button"
                                onClick={() => handleRemoveSymptom(symptom)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'var(--danger)',
                                    cursor: 'pointer',
                                    fontSize: '1.2rem',
                                    lineHeight: 1,
                                }}
                            >
                                ×
                            </button>
                        </span>
                    ))}
                </div>
            </div>

            <div style={{ marginTop: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    Or describe your query
                </label>
                <textarea
                    value={queryText}
                    onChange={(e) => setQueryText(e.target.value)}
                    placeholder="E.g., 'I have a headache and feel dizzy'"
                    rows={3}
                    style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        background: 'var(--bg-secondary)',
                        color: 'var(--text-primary)',
                        resize: 'vertical',
                    }}
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1.5rem' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        Age
                    </label>
                    <input
                        type="number"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder="Optional"
                        min="0"
                        max="120"
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            background: 'var(--bg-secondary)',
                            color: 'var(--text-primary)',
                        }}
                    />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        Duration
                    </label>
                    <input
                        type="text"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        placeholder="E.g., '2 days'"
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            background: 'var(--bg-secondary)',
                            color: 'var(--text-primary)',
                        }}
                    />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        Severity (1-10)
                    </label>
                    <input
                        type="range"
                        value={severity}
                        onChange={(e) => setSeverity(e.target.value)}
                        min="1"
                        max="10"
                        style={{ width: '100%' }}
                    />
                    <div style={{ textAlign: 'center', marginTop: '0.25rem', color: 'var(--text-secondary)' }}>
                        {severity}
                    </div>
                </div>
            </div>

            <div style={{ marginTop: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    Medical History
                </label>
                <textarea
                    value={medicalHistory}
                    onChange={(e) => setMedicalHistory(e.target.value)}
                    placeholder="Any relevant medical history, medications, allergies..."
                    rows={3}
                    style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        background: 'var(--bg-secondary)',
                        color: 'var(--text-primary)',
                        resize: 'vertical',
                    }}
                />
            </div>

            <button
                type="submit"
                disabled={isSubmitting}
                style={{
                    marginTop: '2rem',
                    width: '100%',
                    padding: '1rem',
                    background: isSubmitting ? 'var(--text-muted)' : 'var(--primary)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1.1rem',
                    fontWeight: '600',
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                }}
            >
                {isSubmitting ? 'Submitting...' : 'Submit for AI Deliberation'}
            </button>
        </form>
    );
}
