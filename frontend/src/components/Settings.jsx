import { User, Info, Moon, Sun } from 'lucide-react';

function Settings({ darkMode, setDarkMode }) {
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

      </section>

    </main>
  );
}

export default Settings;