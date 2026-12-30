
import { useState } from "react";

function Navbar({ onLogout, currentUser }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const userName = currentUser?.name || "User";
  const userEmail = currentUser?.email || "";
  const avatarInitial = userName.trim().charAt(0).toUpperCase() || "U";

  const handleLogout = () => {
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
            <span className="avatar">{avatarInitial}</span>
            <span>{userName}</span>
            <span className="dropdown-arrow">▾</span>
          </button>

          {showProfile && (
            <div className="dropdown-menu profile-menu">
              <div className="profile-info">
                <span className="avatar">{avatarInitial}</span>
                <div>
                  <strong>{userName}</strong>
                  <p>{userEmail}</p>
                </div>
              </div>

              <div className="dropdown-divider"></div>

              <button
                onClick={() => {
                  setShowProfile(false);
                  alert("Profile page will be added soon.");
                }}
              >
                My Profile
              </button>

              <button
                onClick={() => {
                  setShowProfile(false);
                  alert("Account settings will be added soon.");
                }}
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
