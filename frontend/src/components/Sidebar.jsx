import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  Settings,
  Users,
  ChevronRight
} from 'lucide-react';

function Sidebar({ activePage, onNavigate }) {
  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Students', icon: Users },
    { name: 'Courses', icon: BookOpen }
  ];

  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        <div className="logo-icon">
  <img src="/studenthub-icon.svg" alt="StudentHub" />
</div>
        <div>
          <h2>StudentHub</h2>
          <span>Management Portal</span>
        </div>
      </div>

      <div className="sidebar-menu">
        <p className="menu-label">MAIN MENU</p>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <a
                href="#"
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? 'active' : ''
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.name);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </a>
            );
          })}
        </nav>

        <p className="menu-label settings-label">PREFERENCES</p>

        <nav>
          <a
            href="#"
            className={`nav-item ${
              activePage === 'Settings' ? 'active' : ''
            }`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('Settings');
            }}
          >
            <Settings size={19} />
            <span>Settings</span>
          </a>
        </nav>
      </div>

      <div className="sidebar-footer">
  <button
    className="admin-profile-button"
    type="button"
    onClick={() => onNavigate('Settings')}
    title="Open Administrator Settings"
    aria-label="Open Administrator Settings"
  >
    <div className="admin-avatar">A</div>

    <div className="admin-info">
      <h4>Administrator</h4>
      <span>System Admin</span>
    </div>

    <ChevronRight size={18} />
  </button>
</div>

    </aside>
  );
}

export default Sidebar;