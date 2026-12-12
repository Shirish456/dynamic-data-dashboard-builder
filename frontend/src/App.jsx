
import { useState } from "react";
import DashboardLayout from "./layouts/DashboardLayout";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Overview");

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
                <p>0</p>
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
        return <h2>Workspaces</h2>;

      case "Dashboards":
        return <h2>Dashboards</h2>;

      case "Widgets":
        return <h2>Widgets</h2>;

      case "Settings":
        return <h2>Settings</h2>;

      default:
        return <h2>Page Not Found</h2>;
    }
  };

  return (
    <DashboardLayout
      activePage={activePage}
      onNavigate={setActivePage}
    >
      {renderPage()}
    </DashboardLayout>
  );
}

export default App;
