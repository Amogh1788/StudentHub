import { User, Info, Moon, Sun, LogOut, X, AlertTriangle } from 'lucide-react';
import { useState } from 'react';

function Settings({ darkMode, setDarkMode, onNavigate, onLogout }) {
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
const [logoutError, setLogoutError] = useState('');
  return (
    <main className="dashboard">

      <header className="topbar">
        <div>
          
          <h2>Settings</h2>
        </div>

        <div className="topbar-right">
          <button
  className="profile-avatar"
  onClick={() => onNavigate('Settings')}
  title="Go to Settings"
  aria-label="Go to Settings"
>
  A
</button>
        </div>
      </header>

      <section className="welcome-section">
        <div>
          <p className="welcome-label">PREFERENCES</p>
          <h1>Application Settings</h1>
          <p>Manage your application preferences.</p>
        </div>
      </section>

      <section className="students-section settings-section">

        <div className="settings-item">
          <div className="settings-icon">
            <User size={21} />
          </div>

          <div className="settings-info">
            <h3>Profile Information</h3>
            <p>Administrator</p>
            <span>System Admin</span>
          </div>
        </div>

        <div className="settings-item">
          <div className="settings-icon">
            <Moon size={21} />
          </div>

          <div className="settings-info">
            <h3>Appearance</h3>
            <p>Choose your preferred application theme.</p>
          </div>

          <button
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>

        <div className="settings-item">
          <div className="settings-icon">
            <Info size={21} />
          </div>

          <div className="settings-info">
            <h3>Application Information</h3>
            <p>StudentHub - Student Management Portal</p>
            <span>Version 1.0.0</span>
          </div>
        </div>
        <div className="settings-item">
  <div className="settings-icon">
    <LogOut size={21} />
  </div>

  <div className="settings-info">
    <h3>Log Out</h3>
    <p>Securely log out of your administrator account.</p>
    <span>End your current session.</span>
  </div>

  <button
  className="theme-toggle logout-button"
  type="button"
  onClick={() => setShowLogoutModal(true)}
>
  <LogOut size={18} />
  Log Out
</button>
</div>
      </section>
    
    {showLogoutModal && (
  <div
    className="logout-modal-overlay"
    onClick={() => setShowLogoutModal(false)}
  >
    <div
      className="logout-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
      onClick={(e) => e.stopPropagation()}
    >

      {/* Close Button */}
      <button
        className="logout-modal-close"
        onClick={() => setShowLogoutModal(false)}
        aria-label="Close"
      >
        <X size={21} />
      </button>

      {/* Warning Icon */}
      <div className="logout-warning-icon">
        <AlertTriangle size={30} />
      </div>

      {/* Modal Content */}
      <h2 id="logout-modal-title">
        Are you sure?
      </h2>

      <p>
        Are you sure you want to log out of your StudentHub
        administrator account?
      </p>
      {logoutError && (
  <div className="login-message">
    {logoutError}
  </div>
)}
      {/* Modal Actions */}
      <div className="logout-modal-actions">

        <button
          className="logout-no-btn"
          onClick={() => setShowLogoutModal(false)}
        >
          No
        </button>

        <button
  className="logout-yes-btn"
  disabled={isLoggingOut}
  onClick={async () => {
    try {
      setIsLoggingOut(true);
      setLogoutError('');

      await onLogout();

    } catch (error) {
      setLogoutError(
        error.response?.data?.message ||
        'Unable to log out. Please try again.'
      );
    } finally {
      setIsLoggingOut(false);
    }
  }}
>
  {isLoggingOut ? 'Logging Out...' : 'Yes, Log Out'}
</button>

      </div>

    </div>
  </div>
)}
    </main>
  );
}

export default Settings;