
function Sidebar({ activePage, onNavigate }) {
  const menuItems = [
  "Overview",
  "Workspaces",
  "Dashboards",
  "Widgets",
  "Dataset Upload",
  "Chart Preview",
  "Settings"
];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>DataBoard</h2>
      </div>

      <nav className="sidebar-nav">
        <ul>
          {menuItems.map((item) => (
            <li
              key={item}
              className={activePage === item ? "active" : ""}
              onClick={() => onNavigate(item)}
              style={{ cursor: "pointer" }}
            >
              {item}
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <p>Dashboard Builder</p>
      </div>
    </aside>
  );
}

export default Sidebar;
