
import {
  LayoutDashboard,
  FolderKanban,
  PanelsTopLeft,
  BarChart3,
  Database,
  LineChart,
  Settings,
} from "lucide-react";

function Sidebar({ activePage, onNavigate }) {
  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Workspaces", icon: FolderKanban },
    { name: "Dashboards", icon: PanelsTopLeft },
    { name: "Widgets", icon: BarChart3 },
    { name: "Dataset Upload", icon: Database },
    { name: "Chart Preview", icon: LineChart },
    { name: "Settings", icon: Settings },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>DataBoard</h2>
      </div>

      <nav className="sidebar-nav">
        <ul>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.name;

            return (
              <li
                key={item.name}
                className={isActive ? "active" : ""}
                onClick={() => onNavigate(item.name)}
                role="button"
                tabIndex={0}
                aria-current={isActive ? "page" : undefined}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onNavigate(item.name);
                  }
                }}
              >
                <Icon size={19} strokeWidth={2} />
                <span>{item.name}</span>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <p>Dashboard Builder</p>
      </div>
    </aside>
  );
}

export default Sidebar;
