
import { Link } from "react-router-dom";

function EventHero({ event }) {
  if (!event) return null;

  return (
    <section className="event-hero">
      <div className="event-hero-content">

        <Link to="/events" className="back-events">
          <span>←</span>
          Back to Events
        </Link>

        <h1>{event.title}</h1>

        <div className="event-tags">
          <span>{event.category}</span>
        </div>

      </div>

      <div className="singer-clip-area">
        <img
          src={event.image || "/images/music-event.jpg"}
          alt={event.title}
          className="event-singer"
        />
      </div>
    </section>
  );
}

export default EventHero;
