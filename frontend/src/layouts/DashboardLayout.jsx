
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

function DashboardLayout({ children, activePage, onNavigate }) {
  return (
    <div className="dashboard-layout">

      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
      />

      <div className="dashboard-main">

        <Navbar />

        <main className="dashboard-content">
          {children}
        </main>

      </div>

    </div>
  );
}

export default DashboardLayout;
