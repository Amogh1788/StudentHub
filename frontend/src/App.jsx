import { useState } from 'react';

import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Students from './components/Students';
import Courses from './components/Courses';
import Settings from './components/Settings';

import './App.css';

function App() {
  const [activePage, setActivePage] = useState('Dashboard');
 const [darkMode, setDarkMode] = useState(false);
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
    />
  );

      default:
        return <Dashboard />;
    }
  };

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