import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { DeliberationView } from '../components/DeliberationView';
import type { PatientDetails } from './RegistrationPage';

export function OutputPage() {
    const { caseId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const patientDetails = location.state?.patientDetails as PatientDetails | undefined;

    const parsedCaseId = caseId ? parseInt(caseId) : null;

    if (!parsedCaseId) {
        return (
            <div className="container" style={{ textAlign: 'center', marginTop: '3rem' }}>
                <h3>Invalid Case ID</h3>
                <button onClick={() => navigate('/registration')}>Go Home</button>
            </div>
        );
    }

    const handleNewCase = () => {
        navigate('/registration');
    };

    return (
        <div className="container">
            {patientDetails && (
                <header style={{
                    marginBottom: '1rem',
                    padding: '1rem',
                    background: 'var(--bg-secondary)',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <div>
                        <strong>Patient:</strong> {patientDetails.name} ({patientDetails.sex}, {patientDetails.age}y)
                        <span style={{ margin: '0 0.5rem', color: '#ccc' }}>|</span>
                        <span style={{ color: 'var(--text-secondary)' }}>Bystander: {patientDetails.bystanderName}</span>
                    </div>
                    <button
                        onClick={handleNewCase}
                        style={{
                            padding: '0.5rem 1rem',
                            fontSize: '0.9rem',
                            background: 'none',
                            border: '1px solid var(--border)',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        New Assessment
                    </button>
                </header>
            )}

            {/* Reuse existing component for debate visualization */}
            <DeliberationView caseId={parsedCaseId} onNewCase={handleNewCase} />
        </div>
    );
}
