
import { Link } from "react-router-dom";

function EventHero({ event }) {
  return (
    <section className="event-hero">
      <div className="event-hero-content">
        <Link to="/events" className="back-events">
          <span>←</span> Back to Events
        </Link>

        <h1>{event?.title || "Event Details"}</h1>

        <div className="event-tags">
          <span>{event?.category || "Event"}</span>
          <span>{event?.city || event?.venue || "Location"}</span>
        </div>
      </div>

      <img
        src="/images/event-singer.webp"
        alt="Event"
        className="event-singer"
      />
    </section>
  );
}

export default EventHero;
