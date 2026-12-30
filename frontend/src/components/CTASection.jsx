
import { Ticket, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import "../styles/CTASection.css";

function CTASection() {
  return (
    <section className="cta-section">
      <div className="cta-background">

        <div className="cta-content">
          <div className="cta-logo">
            <Ticket size={35} />
          </div>

          <div className="cta-text">
            <h2>Ready to Experience More?</h2>
            <p>
              Join Eventora and never miss your favourite events again.
            </p>
          </div>
        </div>

        <Link to="/register" className="cta-button">
          Sign Up Now
          <ArrowRight size={20} />
        </Link>

      </div>
    </section>
  );
}

export default CTASection;
