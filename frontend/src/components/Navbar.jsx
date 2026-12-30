
import { useState, useEffect } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
  LayoutDashboard,
  Folder,
  ChartNoAxesCombined,
  Database,
  ChartLine,
  Loader2,
} from "lucide-react";

import api from "../services/api";

function getArray(response) {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.data)) return data.data;

  return [];
}

function Navbar({ onLogout, currentUser, onNavigate }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);

  const [searchData, setSearchData] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchLoaded, setSearchLoaded] = useState(false);
  const [searchError, setSearchError] = useState(false);

  const userName = currentUser?.name || "User";
  const userEmail = currentUser?.email || "";
  const avatarInitial = userName.trim().charAt(0).toUpperCase() || "U";

  // Load the authenticated user's data for global search.
  useEffect(() => {
    if (!showSearchResults || searchLoaded || searchLoading) {
      return;
    }

    let cancelled = false;

    const loadSearchData = async () => {
      setSearchLoading(true);
      setSearchError(false);

      try {
        const [workspaceResult, datasetResult] =
          await Promise.allSettled([
            api.get("/api/workspaces/owner"),
            api.get("/api/datasets"),
          ]);

        const workspaces =
          workspaceResult.status === "fulfilled"
            ? getArray(workspaceResult.value)
            : [];

        const datasets =
          datasetResult.status === "fulfilled"
            ? getArray(datasetResult.value)
            : [];

        const dashboardResults = await Promise.allSettled(
          workspaces.map((workspace) =>
            api.get(`/api/dashboards/workspace/${workspace.id}`)
          )
        );

        const dashboards = dashboardResults.flatMap((result) =>
          result.status === "fulfilled"
            ? getArray(result.value)
            : []
        );

        const widgetResults = await Promise.allSettled(
          dashboards.map((dashboard) =>
            api.get(`/api/widgets/dashboard/${dashboard.id}`)
          )
        );

        const widgets = widgetResults.flatMap((result) =>
          result.status === "fulfilled"
            ? getArray(result.value)
            : []
        );

        const results = [
          ...workspaces.map((workspace) => ({
            id: workspace.id,
            name: workspace.name || "Untitled Workspace",
            category: "Workspace",
            page: "Workspaces",
            detail: "Workspace",
            searchText: workspace.name || "",
            icon: Folder,
          })),

          ...dashboards.map((dashboard) => ({
            id: dashboard.id,
            name: dashboard.title || "Untitled Dashboard",
            category: "Dashboard",
            page: "Dashboards",
            detail: dashboard.description || "Dashboard",
            searchText: `${dashboard.title || ""} ${
              dashboard.description || ""
            }`,
            icon: LayoutDashboard,
          })),

          ...widgets.map((widget) => ({
            id: widget.id,
            name: widget.title || "Untitled Widget",
            category: "Widget",
            page: "Widgets",
            detail: widget.chartType || "Widget",
            searchText: `${widget.title || ""} ${
              widget.chartType || ""
            }`,
            icon: ChartLine,
          })),

          ...datasets.map((dataset) => ({
            id: dataset.id,
            name: dataset.fileName || "Untitled Dataset",
            category: "Dataset",
            page: "Dataset Upload",
            detail: dataset.fileType || "Dataset",
            searchText: `${dataset.fileName || ""} ${
              dataset.fileType || ""
            }`,
            icon: Database,
          })),
        ];

        if (!cancelled) {
          setSearchData(results);

          // Show an error only if both initial data sources failed.
          setSearchError(
            workspaceResult.status === "rejected" &&
            datasetResult.status === "rejected"
          );

          setSearchLoaded(true);
        }
      } catch (error) {
        console.error("Global search loading failed:", error);

        if (!cancelled) {
          setSearchError(true);
        }
      } finally {
        if (!cancelled) {
          setSearchLoading(false);
        }
      }
    };

    loadSearchData();

    return () => {
      cancelled = true;
    };
  }, [showSearchResults, searchLoaded]);

  const filteredResults = searchData
    .filter((item) =>
      item.searchText
        .toLowerCase()
        .includes(searchTerm.trim().toLowerCase())
    )
    .slice(0, 10);

  const handleNavigation = (page) => {
    onNavigate(page);
    setSearchTerm("");
    setShowSearchResults(false);
    setShowProfile(false);
  };

  const handleSearchResult = (page) => {
    handleNavigation(page);
  };

  const handleLogout = () => {
    setShowProfile(false);
    setShowSearchResults(false);
    onLogout();
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <h3>Dashboard</h3>
      </div>

      {/* Global Search */}
      <div className="navbar-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search workspaces, dashboards, widgets, datasets..."
          value={searchTerm}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            setShowSearchResults(true);
          }}
          onFocus={() => setShowSearchResults(true)}
          onBlur={() =>
            setTimeout(() => setShowSearchResults(false), 150)
          }
          aria-label="Search workspaces, dashboards, widgets and datasets"
        />

        {searchLoading && (
          <Loader2 className="search-loading-icon" size={17} />
        )}

        {showSearchResults && searchTerm.trim() && (
          <div className="search-results">
            {searchLoading ? (
              <p className="search-message">
                Loading your data...
              </p>
            ) : searchError ? (
              <p className="search-message">
                Unable to load search data. Please try again.
              </p>
            ) : filteredResults.length > 0 ? (
              filteredResults.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    type="button"
                    key={`${item.category}-${item.id}`}
                    className="global-search-result"
                    onMouseDown={(event) => {
                      event.preventDefault();
                      handleSearchResult(item.page);
                    }}
                  >
                    <span className="global-search-icon">
                      <Icon size={18} />
                    </span>

                    <span className="global-search-info">
                      <strong>{item.name}</strong>
                      <small>{item.category} · {item.detail}</small>
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="search-message">
                No matching records found.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="navbar-right">
        {/* Notifications */}
        <div className="navbar-dropdown">
          <button
            className="notification-btn"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
              setShowSearchResults(false);
            }}
          >
            <Bell size={19} />
            <span>Notifications</span>
          </button>

          {showNotifications && (
            <div className="dropdown-menu notification-menu">
              <h4>Notifications</h4>
              <div className="dropdown-divider" />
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
              setShowSearchResults(false);
            }}
          >
            <span className="avatar">{avatarInitial}</span>
            <span className="navbar-user-name">{userName}</span>
            <ChevronDown size={16} />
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

              <div className="dropdown-divider" />

              <button
                onClick={() => handleNavigation("Settings")}
              >
                <User size={17} />
                My Profile
              </button>

              <button
                onClick={() => handleNavigation("Settings")}
              >
                <Settings size={17} />
                Account Settings
              </button>

              <div className="dropdown-divider" />

              <button
                className="logout-btn"
                onClick={handleLogout}
              >
                <LogOut size={17} />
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
