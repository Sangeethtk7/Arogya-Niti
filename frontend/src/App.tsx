import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { RegistrationPage } from './pages/RegistrationPage';
import { SymptomsPage } from './pages/SymptomsPage';
import { OutputPage } from './pages/OutputPage';

import { useBackendHealth } from './utils/hooks';
import './index.css';

function App() {
  const { isHealthy, isChecking } = useBackendHealth();
  const location = useLocation();

  // Show loading state while checking backend
  if (isChecking) {
    return (
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div className="card" style={{ textAlign: 'center', maxWidth: '500px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏳</div>
          <h2>Checking Backend Status...</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Verifying connection to MediCouncil AI backend
          </p>
        </div>
      </div>
    );
  }

  // Show error if backend is not healthy
  if (!isHealthy) {
    return (
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div className="card" style={{ textAlign: 'center', maxWidth: '600px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>❌</div>
          <h2>Backend Not Available</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Unable to connect to the MediCouncil AI backend at <code>http://localhost:4000</code>
          </p>
          <div style={{ textAlign: 'left', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px' }}>
            <h4 style={{ marginBottom: '0.5rem' }}>Troubleshooting:</h4>
            <ol style={{ marginLeft: '1.5rem', lineHeight: '1.8' }}>
              <li>Ensure the backend server is running: <code>cd backend && npm run dev</code></li>
              <li>Check that port 4000 is not blocked</li>
              <li>Verify the API key is configured in <code>backend/.env</code></li>
              <li>Check backend logs for errors</li>
            </ol>
          </div>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '1.5rem',
              padding: '0.75rem 1.5rem',
              background: 'var(--primary)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
            }}
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Navigate to="/registration" replace />} />
        <Route path="/registration" element={<RegistrationPage />} />
        <Route path="/symptoms" element={<SymptomsPage />} />
        <Route path="/results/:caseId" element={<OutputPage />} />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/registration" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default App;
