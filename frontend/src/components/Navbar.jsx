import { Link, useLocation } from 'react-router-dom';

function Navbar() {
  const location = useLocation();

  return (
    <header className="navbar-shell">
      <nav className="navbar">
        <div className="logo-container">
          <div className="logo-icon">TJ</div>
          <div className="logo-text">TEAMJARVIS</div>
        </div>

        <div className="nav-links">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
          <Link to="/add-member" className={`nav-link ${location.pathname === '/add-member' ? 'active' : ''}`}>Add Member</Link>
          <Link to="/view-members" className={`nav-link ${location.pathname.includes('/view-members') || location.pathname.includes('/member/') ? 'active' : ''}`}>View Members</Link>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
