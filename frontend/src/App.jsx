
import ChartPreview from "./pages/ChartPreview";
import DatasetUpload from "./pages/DatasetUpload";
import Widgets from "./pages/Widgets";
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

  const [currentUser, setCurrentUser] = useState(null);

  const [workspaces, setWorkspaces] = useState([]);
  const [dashboardCount, setDashboardCount] = useState(0);
  const [widgetCount, setWidgetCount] = useState(0);
  const [dataset, setDataset] = useState(null);

  const [loadingWorkspaces, setLoadingWorkspaces] = useState(false);
  const [workspaceError, setWorkspaceError] = useState("");
  const [overviewError, setOverviewError] = useState("");

  // Restore the latest dataset when the dashboard opens
  useEffect(() => {
    if (currentView !== "dashboard") return;

    const restoreDataset = async () => {
      try {
        const response = await api.get("/api/datasets");
        const datasets = response.data;

        if (datasets && datasets.length > 0) {
          const latestDataset = datasets[datasets.length - 1];

          const restoredDataset = {
            id: latestDataset.id,
            fileName: latestDataset.fileName,
            fileType: latestDataset.fileType,
            columns: JSON.parse(latestDataset.columnsJson),
            rows: JSON.parse(latestDataset.dataJson),
          };

          setDataset(restoredDataset);
        } else {
          setDataset(null);
        }
      } catch (error) {
        console.error("Dataset restoration failed:", error);
      }
    };

    restoreDataset();
  }, [currentView]);

  // Validate JWT and fetch authenticated user
  useEffect(() => {
    if (currentView !== "checking") return;

    const validateToken = async () => {
      try {
        const response = await api.get("/api/users/me");

        setCurrentUser(response.data);
        setCurrentView("dashboard");
      } catch (error) {
        console.error("Token validation failed:", error);

        localStorage.removeItem("token");
        setCurrentUser(null);
        setCurrentView("login");
      }
    };

    validateToken();
  }, [currentView]);

  // Fetch workspaces, dashboards and widgets
  useEffect(() => {
    if (currentView !== "dashboard" || !currentUser) return;

    const fetchOverviewData = async () => {
      setLoadingWorkspaces(true);
      setWorkspaceError("");
      setOverviewError("");

      try {
        // Fetch workspaces for the authenticated user
        const workspaceResponse = await api.get(
          `/api/workspaces/owner`
        );

        const workspaceData = workspaceResponse.data;
        setWorkspaces(workspaceData);

        // Fetch dashboards belonging to all workspaces
        const dashboardResponses = await Promise.all(
          workspaceData.map((workspace) =>
            api.get(
              `/api/dashboards/workspace/${workspace.id}`
            )
          )
        );

        const allDashboards = dashboardResponses.flatMap(
          (response) => response.data
        );

        setDashboardCount(allDashboards.length);

        // Fetch widgets belonging to all dashboards
        const widgetResponses = await Promise.all(
          allDashboards.map((dashboard) =>
            api.get(
              `/api/widgets/dashboard/${dashboard.id}`
            )
          )
        );

        const allWidgets = widgetResponses.flatMap(
          (response) => response.data
        );

        setWidgetCount(allWidgets.length);
      } catch (error) {
        console.error("Overview data fetch error:", error);

        setOverviewError(
          "Unable to load dashboard or widget counts."
        );
      } finally {
        setLoadingWorkspaces(false);
      }
    };

    fetchOverviewData();
  }, [currentView, currentUser]);

  const renderPage = () => {
    switch (activePage) {
      case "Overview":
        return (
          <>
            <div className="welcome-section">
              <h2>
                Welcome, {currentUser?.name || "User"}!
              </h2>
              <p>
                Manage your workspaces and dashboards here.
              </p>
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
                <p>
                  {loadingWorkspaces
                    ? "Loading..."
                    : overviewError
                    ? "--"
                    : dashboardCount}
                </p>

                <button onClick={() => setActivePage("Dashboards")}>
                  View Dashboards
                </button>
              </div>

              <div className="dashboard-card">
                <h3>Total Widgets</h3>
                <p>
                  {loadingWorkspaces
                    ? "Loading..."
                    : overviewError
                    ? "--"
                    : widgetCount}
                </p>

                <button onClick={() => setActivePage("Widgets")}>
                  View Widgets
                </button>
              </div>
            </div>

            {overviewError && <p>{overviewError}</p>}
          </>
        );

      case "Workspaces":
        return <Workspaces currentUser={currentUser} />;

      case "Dashboards":
        return <Dashboards />;

      case "Widgets":
        return <Widgets dataset={dataset} />;

      case "Dataset Upload":
        return (
          <DatasetUpload
            dataset={dataset}
            onDatasetLoaded={setDataset}
          />
        );

      case "Chart Preview":
        return <ChartPreview />;

      case "Settings":
        return <h2>Settings</h2>;

      default:
        return <h2>Page Not Found</h2>;
    }
  };

  if (currentView === "register") {
    return (
      <Register
        onGoToLogin={() => setCurrentView("login")}
      />
    );
  }

  if (currentView === "login") {
    return (
      <Login
        onLoginSuccess={() => setCurrentView("checking")}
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
      currentUser={currentUser}
      onLogout={() => {
        localStorage.removeItem("token");
        setCurrentUser(null);
        setWorkspaces([]);
        setDashboardCount(0);
        setWidgetCount(0);
        setDataset(null);
        setCurrentView("login");
      }}
    >
      {renderPage()}
    </DashboardLayout>
  );
}

export default App;
