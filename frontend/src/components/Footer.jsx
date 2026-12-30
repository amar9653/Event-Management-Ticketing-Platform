
import { Link } from "react-router-dom";
import "../styles/Footer.css";

function Footer() {
  return (
    <footer className="eventora-footer">
      <div className="footer-container">

        <div className="footer-brand">
          <div className="footer-logo">
            <span className="footer-ticket">◇</span>
            <h2>Eventora<span>.</span></h2>
          </div>
          <p>Events. Tickets. Memories.</p>
        </div>

        <div className="footer-column">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/events">Events</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div className="footer-column">
          <h3>Support</h3>
          <Link to="/faqs">FAQs</Link>
          <Link to="/terms">Terms of Service</Link>
          <Link to="/privacy">Privacy Policy</Link>
        </div>

        <div className="footer-column">
          <h3>Follow Us</h3>

          <div className="social-icons">
            <a href="https://instagram.com" target="_blank" rel="noreferrer">◎</a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer">▶</a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer">f</a>
            <a href="https://x.com" target="_blank" rel="noreferrer">𝕏</a>
          </div>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 Eventora. All rights reserved.</p>

        <div className="footer-bottom-links">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms &amp; Conditions</Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
