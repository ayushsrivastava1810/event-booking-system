import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="container">
        {/* Brand */}
        <Link to="/" className="navbar-brand">
          <div className="logo-icon">🎟</div>
          EventHub
        </Link>

        {/* Links */}
        <div className="navbar-links">
          <Link to="/">Events</Link>

          {isAdmin ? (
            <>
              <Link to="/admin">Dashboard</Link>
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <Link to="/admin/login" className="btn-nav-primary">
              Admin Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
