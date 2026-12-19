import { useState } from 'react';
import API from '../services/api';

import {
  GraduationCap,
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';

function Login({ onLogin }) {
    const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
  e.preventDefault();

  setMessage('');

  if (!username.trim() || !password) {
    setMessage('Please enter your username and password.');
    return;
  }

  try {
    setLoading(true);

    const response = await API.post('/auth/login', {
      username: username.trim(),
      password
    });

    setMessage('');

    // Notify App.jsx about successful authentication
    onLogin(response.data.admin);

  } catch (error) {
    setMessage(
      error.response?.data?.message ||
      'Unable to connect to the server. Please try again.'
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <main className="login-page">

      <div className="login-card">

        {/* Branding */}

        <div className="login-brand">
         <div className="login-logo">
  <img src="/studenthub-icon.svg" alt="StudentHub" />
</div>

          <div>
            <h1>StudentHub</h1>
            <span>Management Portal</span>
          </div>
        </div>

        {/* Welcome */}

        <div className="login-heading">
          <div className="login-shield">
            <ShieldCheck size={24} />
          </div>

          <h2>Welcome Back!</h2>

          <p>
            Sign in to access your administrator dashboard.
          </p>
        </div>

        {/* Login Form */}

        <form onSubmit={handleSubmit}>

          <div className="login-form-group">
            <label>Administrator Username</label>

            <div className="login-input-wrapper">
              <UserRound size={19} />

              <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />
            </div>
          </div>

          <div className="login-form-group">
            <label>Password</label>

            <div className="login-input-wrapper">
              <LockKeyhole size={19} />

              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          {/* Remember Me */}

          <div className="login-options">
            <label className="remember-option">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />

              <span>Remember Me</span>
            </label>
          </div>

          {/* Error / Status Message */}

          {message && (
            <div className="login-message">
              {message}
            </div>
          )}

          {/* Login Button */}

          <button
  type="submit"
  className="login-submit-btn"
  disabled={loading}
>
  {loading ? 'Signing In...' : 'Sign In'}
  {!loading && <ArrowRight size={18} />}
</button>

        </form>

        {/* Footer */}

        <div className="login-footer">
          <ShieldCheck size={16} />
          <span>Authorized Administrator Access Only</span>
        </div>

      </div>

      <p className="login-copyright">
        © 2026 StudentHub. All rights reserved.
      </p>

    </main>
  );
}

export default Login;