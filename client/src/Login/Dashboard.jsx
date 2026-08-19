import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './auth/AuthProvider';

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      setMessage('Successfully logged out.');
      setTimeout(() => navigate('/login'), 1500); // redirect after message
    } catch (error) {
      setMessage('Logout failed.');
      console.error(error);
    }
  };

  return (
    <div className="dashboard-container">
      <h1>Welcome to Your Dashboard</h1>
      <p>Hello, {currentUser?.name || currentUser?.email.split('@')[0] || 'User'}!</p>

      <button onClick={handleLogout} className="btn-primary">Logout</button>

      {message && (
        <div className={`message ${message.includes('Successfully') ? 'success' : 'error'}`} style={{ marginTop: '1rem' }}>
          {message}
        </div>
      )}

      {/* Back to Login button for manual navigation */}
      <div style={{ marginTop: '1.5rem' }}>
        <button onClick={() => navigate('/login')} className="btn-secondary">
          Back to Login
        </button>
      </div>
    </div>
  );
}
