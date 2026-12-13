
import { useState } from "react";

function Navbar({ onLogout }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setShowProfile(false);
    onLogout();
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <h3>Dashboard</h3>
      </div>

      <div className="navbar-right">
        {/* Notifications */}
        <div className="navbar-dropdown">
          <button
            className="notification-btn"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
          >
            <span>Notifications</span>
            <span className="notification-dot"></span>
          </button>

          {showNotifications && (
            <div className="dropdown-menu notification-menu">
              <h4>Notifications</h4>
              <div className="dropdown-divider"></div>
              <p className="empty-notification">
                You don't have any new notifications.
              </p>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="navbar-dropdown">
          <button
            className="user-profile"
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
          >
            <span className="avatar">I</span>
            <span>Induja</span>
            <span className="dropdown-arrow">▾</span>
          </button>

          {showProfile && (
            <div className="dropdown-menu profile-menu">
              <div className="profile-info">
                <span className="avatar">I</span>
                <div>
                  <strong>Induja</strong>
                  <p>Dashboard User</p>
                </div>
              </div>

              <div className="dropdown-divider"></div>

              <button
                onClick={() => alert("Profile page will be added soon.")}
              >
                My Profile
              </button>

              <button
                onClick={() => alert("Account settings will be added soon.")}
              >
                Account Settings
              </button>

              <button onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
