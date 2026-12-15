import Dashboards from "./pages/Dashboards";
import Workspaces from "./pages/Workspaces";
import api from "./services/api";
import { useEffect, useState } from "react";
import Register from "./pages/Register";
import Login from "./pages/Login";
import DashboardLayout from "./layouts/DashboardLayout";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Overview");

  const [currentView, setCurrentView] = useState(
    localStorage.getItem("token") ? "checking" : "register"
  );

  const [workspaces, setWorkspaces] = useState([]);
  const [loadingWorkspaces, setLoadingWorkspaces] = useState(false);
  const [workspaceError, setWorkspaceError] = useState("");

  // Validate JWT before allowing dashboard access
  useEffect(() => {
    if (currentView !== "checking") return;

    const validateToken = async () => {
      try {
        await api.get("/api/workspaces/owner/8");
        setCurrentView("dashboard");
      } catch (error) {
        console.error("Token validation failed:", error);
        localStorage.removeItem("token");
        setCurrentView("login");
      }
    };

    validateToken();
  }, [currentView]);

  // Fetch workspace data when dashboard opens
  useEffect(() => {
    if (currentView !== "dashboard") return;

    const fetchWorkspaces = async () => {
      setLoadingWorkspaces(true);
      setWorkspaceError("");

      try {
        const response = await api.get("/api/workspaces/owner/8");
        setWorkspaces(response.data);
      } catch (error) {
        console.error("Workspace fetch error:", error);
        setWorkspaceError("Unable to load workspaces.");
      } finally {
        setLoadingWorkspaces(false);
      }
    };

    fetchWorkspaces();
  }, [currentView]);

  const renderPage = () => {
    switch (activePage) {
      case "Overview":
        return (
          <>
            <div className="welcome-section">
              <h2>Welcome to Dashboard</h2>
              <p>Manage your workspaces and dashboards here.</p>
            </div>

            <div className="dashboard-cards">
              <div className="dashboard-card">
                <h3>Total Workspaces</h3>
                <p>
                  {loadingWorkspaces
                    ? "Loading..."
                    : workspaceError
                    ? "--"
                    : workspaces.length}
                </p>

                {workspaceError && <p>{workspaceError}</p>}

                <button onClick={() => setActivePage("Workspaces")}>
                  View Workspaces
                </button>
              </div>

              <div className="dashboard-card">
                <h3>Total Dashboards</h3>
                <p>0</p>
                <button onClick={() => setActivePage("Dashboards")}>
                  View Dashboards
                </button>
              </div>

              <div className="dashboard-card">
                <h3>Total Widgets</h3>
                <p>0</p>
                <button onClick={() => setActivePage("Widgets")}>
                  View Widgets
                </button>
              </div>
            </div>
          </>
        );

      case "Workspaces":
  return <Workspaces />;

      case "Dashboards":
        return <Dashboards />;
      case "Widgets":
        return <h2>Widgets</h2>;

      case "Settings":
        return <h2>Settings</h2>;

      default:
        return <h2>Page Not Found</h2>;
    }
  };

  if (currentView === "register") {
    return (
      <Register onGoToLogin={() => setCurrentView("login")} />
    );
  }

  if (currentView === "login") {
    return (
      <Login
        onLoginSuccess={() => setCurrentView("dashboard")}
        onGoToRegister={() => setCurrentView("register")}
      />
    );
  }

  if (currentView === "checking") {
    return <p>Verifying your session...</p>;
  }

  return (
    <DashboardLayout
      activePage={activePage}
      onNavigate={setActivePage}
      onLogout={() => {
        localStorage.removeItem("token");
        setWorkspaces([]);
        setCurrentView("login");
      }}
    >
      {renderPage()}
    </DashboardLayout>
  );
}

export default App;
