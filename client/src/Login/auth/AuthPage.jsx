import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import '../auth.css';

export default function AuthPage({ mode = 'login', userType }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', type: 'error' });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { currentUser, profileCompleted, signUpWithEmail, logInWithEmail } = useAuth();
  const isLogin = mode === 'login';
  const isSignup = mode === 'signup';
  const isReset = mode === 'reset';

  const showToast = (message, type = 'error') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 4000);
  };

  useEffect(() => {
    if (currentUser) {
      if (!profileCompleted) {
        // Force profile completion for both new signups AND existing users with incomplete profiles
        navigate('/profile-info');
      } else {
        navigate('/');
      }
    }
  }, [currentUser, profileCompleted, navigate]);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await logInWithEmail(email, password);
        showToast('Successfully logged in! Welcome back.', 'success');
      }
      if (isSignup) {
        await signUpWithEmail(email, password);
        showToast('Account created successfully! Redirecting...', 'success');
      }
      if (isReset) {
        showToast('Password reset instructions sent to your email.', 'success');
      }
    } catch (err) {
      showToast(err.message || 'An error occurred.', 'error');
    }
    setLoading(false);
  };

  return (
    <div className="auth-page-container">
      {toast.show && (
        <div className={`auth-toast auth-toast-${toast.type}`}>
          <span>{toast.type === 'success' ? <FaCheckCircle /> : <FaExclamationCircle />}</span>
          <span>{toast.message}</span>
        </div>
      )}
      <div className={`auth-container ${loading ? 'auth-loading' : ''}`}>
        <h2 className="auth-title">
          {isLogin ? 'Login' : isSignup ? 'Sign Up' : 'Reset Password'}
        </h2>
        <form onSubmit={handleEmailSubmit}>
          <input
            type="email"
            value={email}
            placeholder="Email"
            onChange={e => setEmail(e.target.value)}
            className="auth-input"
            required
          />
          {(isLogin || isSignup) && (
            <input
              type="password"
              value={password}
              placeholder="Password"
              onChange={e => setPassword(e.target.value)}
              className="auth-input"
              required
            />
          )}
          <button type="submit" className="auth-btn-primary" disabled={loading}>
            {loading ? 'Processing...' : isLogin ? 'Login' : isSignup ? 'Sign Up' : 'Reset Password'}
          </button>
        </form>
        <div className="auth-links">
          {isLogin ? (
            <>
              <Link to="/reset-password" className="auth-link">Forgot Password?</Link>
              <Link to="/signup" className="auth-link">Need account? Sign Up</Link>
            </>
          ) : isSignup ? (
            <Link to="/login" className="auth-link">Already have an account? Login</Link>
          ) : (
            <Link to="/login" className="auth-link">Back to Login</Link>
          )}
        </div>
      </div>
    </div>
  );
}