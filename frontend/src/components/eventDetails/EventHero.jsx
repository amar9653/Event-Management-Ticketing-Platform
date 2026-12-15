
import { Link } from "react-router-dom";

function EventHero() {
  return (
    <section className="event-hero">
      <div className="event-hero-content">
        <Link to="/events" className="back-events">
          <span>←</span>
          Back to Events
        </Link>

        <h1>
          Live Music
          <br />
          Festival 2026
        </h1>

        <div className="event-tags">
          <span>Music</span>
          <span>Festival</span>
        </div>
      </div>

      <div className="singer-clip-area">
        <img
          src="/images/event-singer.webp"
          alt="Singer performing at a live music festival"
          className="event-singer"
        />
      </div>
    </section>
  );
}

export default EventHero;
