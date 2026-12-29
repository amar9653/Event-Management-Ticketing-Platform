
import { CalendarDays, MapPin, Clock } from "lucide-react";

function EventInfo({ event }) {
  if (!event) return null;

  const formattedDate = event.date
    ? new Date(event.date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
      })
    : "Date not available";

  return (
    <section className="event-info">

      <div className="info-item">
        <span className="info-icon">
          <CalendarDays size={19} />
        </span>

        <div className="info-text">
          <h4>Event Date</h4>
          <p>{formattedDate}</p>
        </div>
      </div>

      <div className="info-item">
        <span className="info-icon">
          <MapPin size={19} />
        </span>

        <div className="info-text">
          <h4>Location</h4>
          <p>{event.venue}, {event.city}</p>
        </div>
      </div>

      <div className="info-item">
        <span className="info-icon">
          <Clock size={19} />
        </span>

        <div className="info-text">
          <h4>Time</h4>
          <p>{event.time}</p>
        </div>
      </div>

    </section>
  );
}

export default EventInfo;

