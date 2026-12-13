
import { Link, NavLink } from "react-router-dom";
import { Ticket } from "lucide-react";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="eventora-navbar">

      {/* Logo */}
      <Link to="/" className="eventora-logo">
        <Ticket size={25} strokeWidth={2.5} />
        <span>Eventora.</span>
      </Link>

      {/* Navigation Links */}
      <div className="nav-links">
        <NavLink to="/" end>
          Home
        </NavLink>

        <NavLink to="/events">
          Event
        </NavLink>

        <Link to="/#about">
          About
        </Link>

        <Link to="/#contact">
          Contact
        </Link>
      </div>

      {/* Login and Signup */}
      <div className="nav-actions">
        <Link to="/login" className="login-btn">
          Login
        </Link>

        <Link to="/register" className="signup-btn">
          Sign Up
        </Link>
      </div>

    </nav>
  );
}

export default Navbar;
