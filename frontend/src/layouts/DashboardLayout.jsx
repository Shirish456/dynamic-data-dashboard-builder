
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

function DashboardLayout({
  children,
  activePage,
  onNavigate,
  onLogout,
  currentUser,
}) {
  return (
    <div className="dashboard-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
      />

      <div className="dashboard-main">
        <Navbar
          onLogout={onLogout}
          currentUser={currentUser}
          onNavigate={onNavigate}
        />

        <main className="dashboard-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
