
function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-left">
        <h3>Dashboard</h3>
      </div>

      <div className="navbar-right">
        <span className="notification">Notifications</span>
        <div className="user-profile">
          <span className="avatar">I</span>
          <span>Induja</span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
