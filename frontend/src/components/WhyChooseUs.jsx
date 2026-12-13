
import {
  ShieldCheck,
  Zap,
  Ticket,
  Headset,
  ArrowRight,
} from "lucide-react";
import "../styles/WhyChooseUs.css";

function WhyChooseUs() {
  return (
    <section className="why-section">
      <div className="why-container">

        <div className="why-content">
          <div className="why-label">
            <span></span>
            Why Choose Eventora?
          </div>

          <h2>
            Your Perfect Event
            <br />
            Companion
          </h2>

          <p>
            From trending events to exclusive passes,
            we make ticket booking simple, secure,
            and seamless.
          </p>

          <button className="learn-more-btn">
            Learn More <ArrowRight size={17} />
          </button>
        </div>

        <div className="why-features">

          <div className="why-card">
            <ShieldCheck />
            <h3>Instant<br />Booking</h3>
          </div>

          <div className="why-card">
            <Zap />
            <h3>100% Secure<br />Payments</h3>
          </div>

          <div className="why-card">
            <Ticket />
            <h3>Easy Ticket<br />Delivery</h3>
          </div>

          <div className="why-card support-card">
            <Headset />
            <h3>24/7 Support</h3>
          </div>

        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
