
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Ticket } from "lucide-react";
import "./Navbar.css";

function getStoredUser() {
  try {
    const userData =
      localStorage.getItem("eventoraUser") ||
      sessionStorage.getItem("eventoraUser");

    const token =
      localStorage.getItem("eventoraToken") ||
      sessionStorage.getItem("eventoraToken");

    if (!userData || !token) return null;

    return JSON.parse(userData);
  } catch (error) {
    return null;
  }
}

function Navbar() {
  const [user, setUser] = useState(getStoredUser);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setUser(getStoredUser());
  }, [location.pathname, location.key]);

  useEffect(() => {
    const handleStorageChange = () => {
      setUser(getStoredUser());
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("eventoraToken");
    localStorage.removeItem("eventoraUser");
    sessionStorage.removeItem("eventoraToken");
    sessionStorage.removeItem("eventoraUser");

    setUser(null);
    navigate("/");
  };

  return (
    <nav className="eventora-navbar">
      <Link to="/" className="eventora-logo">
        <Ticket size={25} strokeWidth={2.5} />
        <span>Eventora.</span>
      </Link>

      <div className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/events">Event</NavLink>
        <Link to="/#about">About</Link>
        <Link to="/#contact">Contact</Link>

        {user && (
          <NavLink to="/my-tickets">
            My Tickets
          </NavLink>
        )}
      </div>

      <div className="nav-actions">
        {user ? (
          <>
            <span className="welcome-user">
              Hi, {user.name || user.email || "Attendee"}
            </span>

            <button
              type="button"
              className="login-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-btn">
              Login
            </Link>

            <Link to="/register" className="signup-btn">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
