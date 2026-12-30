
import { lazy, Suspense, useEffect, useState } from "react";
import api from "./services/api";
import DashboardLayout from "./layouts/DashboardLayout";
import "./App.css";

// Lazy-loaded pages
const ChartPreview = lazy(() => import("./pages/ChartPreview"));
const DatasetUpload = lazy(() => import("./pages/DatasetUpload"));
const Widgets = lazy(() => import("./pages/Widgets"));
const Dashboards = lazy(() => import("./pages/Dashboards"));
const Workspaces = lazy(() => import("./pages/Workspaces"));
const Register = lazy(() => import("./pages/Register"));
const Login = lazy(() => import("./pages/Login"));
const Settings = lazy(() => import("./pages/Settings"));
function App() {
  const [activePage, setActivePage] = useState("Overview");

  const [currentView, setCurrentView] = useState(
    localStorage.getItem("token") ? "checking" : "register"
  );

  const [currentUser, setCurrentUser] = useState(null);

  const [workspaces, setWorkspaces] = useState([]);
  const [dashboardCount, setDashboardCount] = useState(0);
  const [widgetCount, setWidgetCount] = useState(0);
  const [datasetCount, setDatasetCount] = useState(0);
  const [dataset, setDataset] = useState(null);

  const [loadingWorkspaces, setLoadingWorkspaces] = useState(false);
  const [workspaceError, setWorkspaceError] = useState("");
  const [overviewError, setOverviewError] = useState("");
  const [theme, setTheme] = useState(
  localStorage.getItem("theme") || "light"
);
useEffect(() => {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
}, [theme]);
  // Restore datasets belonging to the authenticated user
  useEffect(() => {
    if (currentView !== "dashboard") return;

    const restoreDataset = async () => {
      try {
        const response = await api.get("/api/datasets");
        const datasets = response.data;

        setDatasetCount(datasets.length);

        if (datasets.length > 0) {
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
        setDatasetCount(0);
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
        const workspaceResponse = await api.get(
          "/api/workspaces/owner"
        );

        const workspaceData = workspaceResponse.data;
        setWorkspaces(workspaceData);

        const dashboardResponses = await Promise.all(
          workspaceData.map((workspace) =>
            api.get(`/api/dashboards/workspace/${workspace.id}`)
          )
        );

        const allDashboards = dashboardResponses.flatMap(
          (response) => response.data
        );

        setDashboardCount(allDashboards.length);

        const widgetResponses = await Promise.all(
          allDashboards.map((dashboard) =>
            api.get(`/api/widgets/dashboard/${dashboard.id}`)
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
              <div>
                <h2>
                  Welcome, {currentUser?.name || "User"}!
                </h2>
                <p>
                  Here's an overview of your DataBoard workspace.
                </p>
              </div>
            </div>

            <div className="dashboard-cards">

              <div className="dashboard-card workspace-card">
                <div className="card-top">
                  <div className="card-icon">📁</div>
                  <span className="card-label">WORKSPACES</span>
                </div>

                <h3>Total Workspaces</h3>

                <p>
                  {loadingWorkspaces
                    ? "..."
                    : workspaceError
                    ? "--"
                    : workspaces.length}
                </p>

                <small>Your available workspaces</small>

                <button onClick={() => setActivePage("Workspaces")}>
                  View Workspaces →
                </button>
              </div>

              <div className="dashboard-card dashboard-overview-card">
                <div className="card-top">
                  <div className="card-icon">📊</div>
                  <span className="card-label">DASHBOARDS</span>
                </div>

                <h3>Total Dashboards</h3>

                <p>
                  {loadingWorkspaces
                    ? "..."
                    : overviewError
                    ? "--"
                    : dashboardCount}
                </p>

                <small>Your created dashboards</small>

                <button onClick={() => setActivePage("Dashboards")}>
                  View Dashboards →
                </button>
              </div>

              <div className="dashboard-card widget-overview-card">
                <div className="card-top">
                  <div className="card-icon">📈</div>
                  <span className="card-label">WIDGETS</span>
                </div>

                <h3>Total Widgets</h3>

                <p>
                  {loadingWorkspaces
                    ? "..."
                    : overviewError
                    ? "--"
                    : widgetCount}
                </p>

                <small>Your chart visualizations</small>

                <button onClick={() => setActivePage("Widgets")}>
                  View Widgets →
                </button>
              </div>

              <div className="dashboard-card dataset-overview-card">
                <div className="card-top">
                  <div className="card-icon">🗄️</div>
                  <span className="card-label">DATASETS</span>
                </div>

                <h3>Total Datasets</h3>

                <p>{datasetCount}</p>

                <small>Your uploaded datasets</small>

                <button onClick={() => setActivePage("Dataset Upload")}>
                  View Datasets →
                </button>
              </div>

            </div>

            {(workspaceError || overviewError) && (
              <p className="overview-error">
                {workspaceError || overviewError}
              </p>
            )}

            <div className="quick-actions-section">
              <div className="section-heading">
                <h3>Quick Actions</h3>
                <p>Quickly access your frequently used features.</p>
              </div>

              <div className="quick-actions-grid">

                <button
                  className="quick-action-card"
                  onClick={() => setActivePage("Workspaces")}
                >
                  <span>📁</span>
                  <div>
                    <strong>Manage Workspaces</strong>
                    <small>Create and organize workspaces</small>
                  </div>
                  <b>→</b>
                </button>

                <button
                  className="quick-action-card"
                  onClick={() => setActivePage("Dashboards")}
                >
                  <span>📊</span>
                  <div>
                    <strong>Create Dashboard</strong>
                    <small>Build a new dashboard</small>
                  </div>
                  <b>→</b>
                </button>

                <button
                  className="quick-action-card"
                  onClick={() => setActivePage("Widgets")}
                >
                  <span>📈</span>
                  <div>
                    <strong>Manage Widgets</strong>
                    <small>Add charts and metrics</small>
                  </div>
                  <b>→</b>
                </button>

                <button
                  className="quick-action-card"
                  onClick={() => setActivePage("Dataset Upload")}
                >
                  <span>🗄️</span>
                  <div>
                    <strong>Upload Dataset</strong>
                    <small>Import your data files</small>
                  </div>
                  <b>→</b>
                </button>

              </div>
            </div>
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
        return (
    <Settings
      currentUser={currentUser}
      onUserUpdated={setCurrentUser}
      theme={theme}
      onThemeChange={setTheme}
    />
  );

      default:
        return <h2>Page Not Found</h2>;
    }
  };

  if (currentView === "register") {
  return (
    <Suspense fallback={<div className="page-loading">Loading...</div>}>
      <Register
        onGoToLogin={() => setCurrentView("login")}
      />
    </Suspense>
  );
}

  if (currentView === "login") {
  return (
    <Suspense fallback={<div className="page-loading">Loading...</div>}>
      <Login
        onLoginSuccess={() => setCurrentView("checking")}
        onGoToRegister={() => setCurrentView("register")}
      />
    </Suspense>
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
        setDatasetCount(0);
        setDataset(null);
        setCurrentView("login");
      }}
    >
      <Suspense
  fallback={<div className="page-loading">Loading page...</div>}
>
  {renderPage()}
</Suspense>
    </DashboardLayout>
  );
}

export default App;
