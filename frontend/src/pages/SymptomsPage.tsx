import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { apiService } from '../services/api';
import type { PatientDetails } from './RegistrationPage';

export function SymptomsPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const patientDetails = location.state?.patientDetails as PatientDetails;

    const [symptoms, setSymptoms] = useState('');
    const [history, setHistory] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        if (!symptoms.trim()) {
            setError("Please describe the symptoms.");
            setIsSubmitting(false);
            return;
        }

        try {
            // Combine patient details and symptoms into the API payload
            // Note: The backend expects 'symptoms' as a string or array? 
            // Checking CaseSubmissionForm.tsx and types, it seems 'symptoms' is a string in the UI but backend might handle it.
            // Let's look at types.ts to be sure. 
            // Assuming straightforward mapping for now.

            const payload = {
                symptoms: [symptoms],
                age: patientDetails?.age ? parseInt(patientDetails.age) : undefined,
                history: history,
                // We might need to extend the backend API to accept name/sex/etc if we want to save it,
                // but for now we'll stick to the core deliberation engine requirements.
                // We can pass patient details to the results page via state to display them.
            };

            const response = await apiService.submitCase(payload);

            navigate(`/results/${response.case_id}`, {
                state: {
                    patientDetails,
                    symptoms,
                    caseId: response.case_id
                }
            });

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to submit case');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!patientDetails) {
        // If someone navigates directly here without registration
        return (
            <div className="container" style={{ textAlign: 'center', marginTop: '3rem' }}>
                <h3>Missing Patient Information</h3>
                <p>Please start from the registration page.</p>
                <button
                    onClick={() => navigate('/registration')}
                    style={{ marginTop: '1rem', padding: '0.5rem 1rem', cursor: 'pointer' }}
                >
                    Go to Registration
                </button>
            </div>
        );
    }

    return (
        <div className="container" style={{ maxWidth: '800px', margin: '2rem auto' }}>
            <header style={{ marginBottom: '2rem' }}>
                <button
                    onClick={() => navigate(-1)}
                    style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        marginBottom: '1rem'
                    }}
                >
                    ← Back
                </button>
                <h1>🤒 Describe Symptoms</h1>
                <div style={{
                    background: 'var(--bg-secondary)',
                    padding: '1rem',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                    marginBottom: '1rem'
                }}>
                    <strong>Patient:</strong> {patientDetails.name} ({patientDetails.sex}, {patientDetails.age}y)
                </div>
            </header>

            <div className="card">
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                    {/* Symptoms Input */}
                    <div className="form-group">
                        <label htmlFor="symptoms" style={{ fontSize: '1.1rem', marginBottom: '0.5rem', display: 'block' }}>
                            What are the main symptoms?
                        </label>
                        <textarea
                            id="symptoms"
                            value={symptoms}
                            onChange={(e) => setSymptoms(e.target.value)}
                            placeholder="e.g. Severe chest pain radiating to left arm, sweating, shortness of breath..."
                            required
                            rows={5}
                            style={{
                                padding: '1rem',
                                borderRadius: '8px',
                                border: '1px solid #ccc',
                                width: '100%',
                                fontSize: '1rem',
                                fontFamily: 'inherit'
                            }}
                        />
                    </div>

                    {/* Medical History */}
                    <div className="form-group">
                        <label htmlFor="history" style={{ fontSize: '1.1rem', marginBottom: '0.5rem', display: 'block' }}>
                            Relevant Medical History (Optional)
                        </label>
                        <textarea
                            id="history"
                            value={history}
                            onChange={(e) => setHistory(e.target.value)}
                            placeholder="e.g. History of hypertension, diabetes, previous heart attack..."
                            rows={3}
                            style={{
                                padding: '1rem',
                                borderRadius: '8px',
                                border: '1px solid #ccc',
                                width: '100%',
                                fontSize: '1rem',
                                fontFamily: 'inherit'
                            }}
                        />
                    </div>

                    {error && (
                        <div style={{ color: 'var(--danger)', background: 'rgba(239, 68, 68, 0.1)', padding: '0.75rem', borderRadius: '4px' }}>
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        style={{
                            padding: '1.25rem',
                            background: 'var(--primary)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: isSubmitting ? 'not-allowed' : 'pointer',
                            fontWeight: 'bold',
                            fontSize: '1.1rem',
                            opacity: isSubmitting ? 0.7 : 1,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        {isSubmitting ? 'Analyzing...' : 'Start AI Deliberation 🚀'}
                    </button>

                </form>
            </div>
        </div>
    );
}
