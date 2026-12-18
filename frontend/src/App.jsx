import { useState, useEffect } from 'react';

import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Students from './components/Students';
import Courses from './components/Courses';
import Settings from './components/Settings';
import Login from './components/Login';

import API from './services/api';

import './App.css';

function App() {
  const [activePage, setActivePage] = useState('Dashboard');
  const [darkMode, setDarkMode] = useState(false);

  const [admin, setAdmin] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Check existing administrator session
  useEffect(() => {
    const checkAuthentication = async () => {
      try {
        const response = await API.get('/auth/me');

        if (response.data.authenticated) {
          setAdmin(response.data.admin);
        }
      } catch (error) {
        setAdmin(null);
      } finally {
        setCheckingAuth(false);
      }
    };

    checkAuthentication();
  }, []);

  // Handle successful login
  const handleLogin = (adminData) => {
    setAdmin(adminData);
    setActivePage('Dashboard');
  };
  // Handle administrator logout
const handleLogout = async () => {
  try {
    await API.post('/auth/logout');

    setAdmin(null);
    setActivePage('Dashboard');

  } catch (error) {
    console.error('Logout failed:', error);
    throw error;
  }
};
  // Render application pages
  const renderPage = () => {
    switch (activePage) {
      case 'Dashboard':
        return <Dashboard onNavigate={setActivePage} />;

      case 'Students':
        return <Students onNavigate={setActivePage} />;

      case 'Courses':
        return <Courses onNavigate={setActivePage} />;

      case 'Settings':
  return (
    <Settings
      darkMode={darkMode}
      setDarkMode={setDarkMode}
      onNavigate={setActivePage}
      onLogout={handleLogout}
    />
  );

      default:
        return <Dashboard onNavigate={setActivePage} />;
    }
  };

  // Check authentication before rendering application
  if (checkingAuth) {
    return (
      <div className="auth-loading">
        <h2>StudentHub</h2>
        <p>Checking administrator session...</p>
      </div>
    );
  }

  // Display Login Page if administrator is not authenticated
  if (!admin) {
    return <Login onLogin={handleLogin} />;
  }

  // Display StudentHub after successful authentication
  return (
    <div className={`app-container ${darkMode ? 'dark-mode' : ''}`}>

      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      {renderPage()}

    </div>
  );
}

export default App;