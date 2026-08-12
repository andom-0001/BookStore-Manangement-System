import { Link, NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();

  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">

        <Link to="/" className="brand">
          <span className="brand-icon">
            📚
          </span>

          <span>
            Book<span>Store</span>
          </span>
        </Link>

        <nav className="nav-links">

          <NavLink to="/">
            Home
          </NavLink>

          <NavLink to="/books">
            Books
          </NavLink>

          {user && (
            <NavLink to="/orders">
              My Orders
            </NavLink>
          )}

          {user?.role === "admin" && (
            <NavLink to="/admin">
              Admin
            </NavLink>
          )}

        </nav>

        <div className="nav-actions">

          <Link
            to="/cart"
            className="cart-link"
          >
            🛒

            {totalItems > 0 && (
              <span className="cart-count">
                {totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <div className="user-menu">

              <span className="user-name">
                {user.name}
              </span>

              <button
                onClick={handleLogout}
                className="logout-btn"
              >
                Logout
              </button>

            </div>
          ) : (
            <div className="auth-links">

              <Link
                to="/login"
                className="login-link"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="signup-btn"
              >
                Sign Up
              </Link>

            </div>
          )}

        </div>

      </div>
    </header>
  );
}

export default Navbar;