import React, { Suspense, Component } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Spinner } from './components/UI';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Critical Render Failure Caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '3rem', textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
          <h2 style={{ color: '#ef4444', marginBottom: '1rem' }}>Application Error</h2>
          <p style={{ color: '#64748b', marginBottom: '2rem' }}>A critical component failed to load or render.</p>
          <pre style={{ background: '#f8fafc', padding: '1rem', borderRadius: '6px', display: 'inline-block', color: '#0f172a', textAlign: 'left', overflowX: 'auto', maxWidth: '100%', border: '1px solid #e2e8f0' }}>
            {this.state.error?.message || String(this.state.error)}
          </pre>
          <br />
          <button 
            onClick={() => window.location.reload()} 
            style={{ marginTop: '2rem', padding: '0.5rem 1rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}
          >
            Reload Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const AdminDashboard = React.lazy(() => import('./features/admin/AdminDashboard'));
const ResultsPage = React.lazy(() => import('./features/results/ResultsPage'));
const AttemptFlow = React.lazy(() => import('./features/attempt/AttemptFlow'));

const App = () => {
  return (
    <Router>
      <nav style={{ background: 'var(--card-bg, #ffffff)', borderBottom: '1px solid var(--border, #e2e8f0)', padding: '1rem 2rem', marginBottom: '2rem' }}>
        <div className="container" style={{ padding: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--primary, #2563eb)' }}>SaaSAssess</span>
        </div>
      </nav>

      <ErrorBoundary>
        <Suspense fallback={<Spinner />}>
          <Routes>
            <Route path="/" element={<Navigate to="/admin" replace />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/results/:assessmentId" element={<ResultsPage />} />
            <Route path="/attempt/:assessmentId" element={<AttemptFlow />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Router>
  );
};

export default App;