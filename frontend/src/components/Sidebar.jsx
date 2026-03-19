import React, { useState } from "react";
import "../styles/Sidebar.css";

const NAV = [
  { icon: "◈", label: "Dashboard",    id: "dashboard" },
  { icon: "◎", label: "Progress",     id: "progress" },
  { icon: "✦", label: "Achievements", id: "achievements" },
  { icon: "◉", label: "Certificates", id: "certificates" },
];

const Sidebar = ({ activePage, onNavigate, profile }) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`sidebar-wrap ${collapsed ? "collapsed" : ""}`}>
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <img src="/kronoverse.png" alt="KronoVerse logo" className="logo-img" />
          {!collapsed && (
            <div className="logo-text">
              <span className="logo-main">KronoVerse</span>
              <span className="logo-sub">Learning Platform</span>
            </div>
          )}
        </div>

        {/* Profile */}
        {!collapsed && profile && (
          <div className="sidebar-profile">
            <div className="profile-avatar">
              {profile.avatar_url
                ? <img src={profile.avatar_url} alt={profile.full_name} />
                : <span>{(profile.full_name || "?")[0].toUpperCase()}</span>
              }
            </div>
            <div className="profile-info">
              <span className="profile-name">{profile.full_name || "Loading..."}</span>
              <span className="profile-role">{profile.role || "student"}</span>
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="sidebar-nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => onNavigate(item.id)}
              title={collapsed ? item.label : ""}
            >
              <span className="nav-icon">{item.icon}</span>
              {!collapsed && <span className="nav-label">{item.label}</span>}
              {!collapsed && activePage === item.id && <span className="nav-dot" />}
            </button>
          ))}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="sidebar-footer">
            <span className="sidebar-version">v2.0 · KronoVerse</span>
          </div>
        )}
      </aside>

      {/* Toggle button — sits OUTSIDE sidebar so overflow never clips it */}
      <button
        className="sidebar-toggle"
        onClick={() => setCollapsed(!collapsed)}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? "›" : "‹"}
      </button>
    </div>
  );
};

export default Sidebar;