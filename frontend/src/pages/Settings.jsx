
import { useState, useEffect } from "react";
import {
  UserRoundPen,
  Save,
  X,
  LockKeyhole,
  Eye,
  EyeOff,
} from "lucide-react";
import api from "../services/api";
import "./Settings.css";

function Settings({
  currentUser,
  onUserUpdated,
  theme,
  onThemeChange,
}) {
  // Profile state
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentUser?.name || "");
  const [email, setEmail] = useState(currentUser?.email || "");

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // Password state
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordMessageType, setPasswordMessageType] = useState("");

  const [visiblePasswords, setVisiblePasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  useEffect(() => {
    setName(currentUser?.name || "");
    setEmail(currentUser?.email || "");
  }, [currentUser]);

  const userName = currentUser?.name || "User";
  const userEmail = currentUser?.email || "";
  const avatarInitial = userName.trim().charAt(0).toUpperCase() || "U";

  // Profile editing
  const handleEdit = () => {
    setName(userName);
    setEmail(userEmail);
    setMessage("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setName(userName);
    setEmail(userEmail);
    setMessage("");
    setIsEditing(false);
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!name.trim() || !email.trim()) {
      setMessage("Name and email are required.");
      setMessageType("error");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const response = await api.put("/api/users/me", {
        name: name.trim(),
        email: email.trim(),
      });

      const updatedUser = response.data.user;
      const newToken = response.data.token;

      if (!updatedUser || !newToken) {
        throw new Error("Invalid profile update response.");
      }

      localStorage.setItem("token", newToken);
      onUserUpdated(updatedUser);

      setMessage("Profile updated successfully!");
      setMessageType("success");
      setIsEditing(false);

    } catch (error) {
      console.error("Profile update failed:", error);

      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Unable to update profile. Please try again.";

      setMessage(errorMessage);
      setMessageType("error");

    } finally {
      setSaving(false);
    }
  };

  // Password editing
  const resetPasswordForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setVisiblePasswords({
      current: false,
      new: false,
      confirm: false,
    });
  };

  const handlePasswordCancel = () => {
    resetPasswordForm();
    setPasswordMessage("");
    setShowPasswordForm(false);
  };

  const togglePasswordVisibility = (field) => {
    setVisiblePasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();

    setPasswordMessage("");

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      setPasswordMessage("Please fill in all password fields.");
      setPasswordMessageType("error");
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 72) {
      setPasswordMessage(
        "New password must contain between 8 and 72 characters."
      );
      setPasswordMessageType("error");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage(
        "New password and confirmation do not match."
      );
      setPasswordMessageType("error");
      return;
    }

    setPasswordSaving(true);

    try {
      const response = await api.put("/api/users/me/password", {
        currentPassword,
        newPassword,
        confirmPassword,
      });

      setPasswordMessage(
        response.data.message || "Password changed successfully!"
      );
      setPasswordMessageType("success");

      resetPasswordForm();
      setShowPasswordForm(false);

    } catch (error) {
      console.error("Password change failed:", error);

      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "Unable to change password. Please try again.";

      setPasswordMessage(errorMessage);
      setPasswordMessageType("error");

    } finally {
      setPasswordSaving(false);
    }
  };

  const renderPasswordInput = (
    label,
    field,
    value,
    setter,
    placeholder
  ) => (
    <>
      <label htmlFor={`password-${field}`}>{label}</label>

      <div className="settings-password-input">
        <input
          id={`password-${field}`}
          type={visiblePasswords[field] ? "text" : "password"}
          value={value}
          onChange={(event) => setter(event.target.value)}
          placeholder={placeholder}
          autoComplete="new-password"
          required
          minLength={field === "current" ? undefined : 8}
          maxLength={72}
        />

        <button
          type="button"
          className="password-visibility-btn"
          onClick={() => togglePasswordVisibility(field)}
          aria-label={
            visiblePasswords[field]
              ? "Hide password"
              : "Show password"
          }
        >
          {visiblePasswords[field] ? (
            <EyeOff size={17} />
          ) : (
            <Eye size={17} />
          )}
        </button>
      </div>
    </>
  );

  return (
    <div className="settings-page">

      <div className="settings-header">
        <div>
          <h2>Settings</h2>
          <p>Manage your account and application information.</p>
        </div>
        <div className="settings-header-icon">⚙️</div>
      </div>

      {/* Profile Overview */}
      <div className="settings-profile-card">
        <div className="settings-avatar">
          {avatarInitial}
        </div>

        <div className="settings-profile-details">
          <h3>{userName}</h3>
          <p>{userEmail}</p>
          <span className="settings-account-badge">
            ● Active Account
          </span>
        </div>
      </div>

      <div className="settings-grid">

        {/* Profile Information */}
        <div className="settings-card">
          <div className="settings-card-heading">
            <span className="settings-icon profile-icon">👤</span>
            <div>
              <h3>Profile Information</h3>
              <p>Your registered account details</p>
            </div>
          </div>

          {isEditing ? (
            <form onSubmit={handleSave} className="settings-edit-form">

              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                required
              />

              <label htmlFor="profile-email">Email Address</label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={150}
                required
              />

              <div className="settings-edit-actions">
                <button
                  type="submit"
                  className="settings-save-btn"
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  className="settings-cancel-btn"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  <X size={16} />
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="settings-info-row">
                <span>Full Name</span>
                <strong>{userName}</strong>
              </div>

              <div className="settings-info-row">
                <span>Email Address</span>
                <strong>{userEmail || "Not available"}</strong>
              </div>

              <div className="settings-info-row">
                <span>Account Status</span>
                <strong className="settings-status">Active</strong>
              </div>

              <button
                type="button"
                className="settings-edit-btn"
                onClick={handleEdit}
              >
                <UserRoundPen size={17} />
                Edit Profile
              </button>
            </>
          )}

          {message && (
            <p
              className={`settings-message ${
                messageType === "success"
                  ? "settings-message-success"
                  : "settings-message-error"
              }`}
            >
              {message}
            </p>
          )}
        </div>

        {/* Security */}
        <div className="settings-card">
          <div className="settings-card-heading">
            <span className="settings-icon security-icon">🔒</span>
            <div>
              <h3>Security</h3>
              <p>Account access and protection</p>
            </div>
          </div>

          <div className="settings-info-row">
            <span>Authentication</span>
            <strong>JWT Authentication</strong>
          </div>

          <div className="settings-info-row">
            <span>Session</span>
            <strong className="settings-status">Authenticated</strong>
          </div>

          <div className="settings-info-row">
            <span>Password</span>
            <strong>••••••••</strong>
          </div>

          {!showPasswordForm ? (
            <button
              type="button"
              className="settings-edit-btn"
              onClick={() => {
                setPasswordMessage("");
                setShowPasswordForm(true);
              }}
            >
              <LockKeyhole size={17} />
              Change Password
            </button>
          ) : (
            <form
              onSubmit={handleChangePassword}
              className="settings-edit-form settings-password-form"
            >
              {renderPasswordInput(
                "Current Password",
                "current",
                currentPassword,
                setCurrentPassword,
                "Enter current password"
              )}

              {renderPasswordInput(
                "New Password",
                "new",
                newPassword,
                setNewPassword,
                "Enter new password"
              )}

              {renderPasswordInput(
                "Confirm New Password",
                "confirm",
                confirmPassword,
                setConfirmPassword,
                "Confirm new password"
              )}

              <div className="settings-edit-actions">
                <button
                  type="submit"
                  className="settings-save-btn"
                  disabled={passwordSaving}
                >
                  <Save size={16} />
                  {passwordSaving ? "Updating..." : "Update Password"}
                </button>

                <button
                  type="button"
                  className="settings-cancel-btn"
                  onClick={handlePasswordCancel}
                  disabled={passwordSaving}
                >
                  <X size={16} />
                  Cancel
                </button>
              </div>
            </form>
          )}

          {passwordMessage && (
            <p
              className={`settings-message ${
                passwordMessageType === "success"
                  ? "settings-message-success"
                  : "settings-message-error"
              }`}
            >
              {passwordMessage}
            </p>
          )}

          <p className="settings-note">
            Your account is protected by secure authentication.
          </p>
        </div>
{/* Appearance */}
<div className="settings-card">
  <div className="settings-card-heading">
    <span className="settings-icon preference-icon">🎨</span>
    <div>
      <h3>Appearance</h3>
      <p>Customize your dashboard experience</p>
    </div>
  </div>

  <div className="settings-info-row">
    <span>Interface Theme</span>
    <strong>
      {theme === "dark" ? "Dark Mode" : "Light Mode"}
    </strong>
  </div>

  <div className="settings-theme-control">
    <button
      type="button"
      className={`theme-option ${theme === "light" ? "selected" : ""}`}
      onClick={() => onThemeChange("light")}
    >
      ☀️ Light
    </button>

    <button
      type="button"
      className={`theme-option ${theme === "dark" ? "selected" : ""}`}
      onClick={() => onThemeChange("dark")}
    >
      🌙 Dark
    </button>
  </div>

  <div className="settings-info-row">
    <span>Layout</span>
    <strong>Sidebar Navigation</strong>
  </div>

  <div className="settings-info-row">
    <span>Application</span>
    <strong>DataBoard</strong>
  </div>
</div>


        {/* About */}
        <div className="settings-card">
          <div className="settings-card-heading">
            <span className="settings-icon about-icon">ℹ️</span>
            <div>
              <h3>About DataBoard</h3>
              <p>Application information</p>
            </div>
          </div>

          <div className="settings-info-row">
            <span>Application Name</span>
            <strong>DataBoard</strong>
          </div>

          <div className="settings-info-row">
            <span>Platform</span>
            <strong>Dynamic Dashboard Builder</strong>
          </div>

          <div className="settings-info-row">
            <span>Version</span>
            <strong>1.0.0</strong>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Settings;
