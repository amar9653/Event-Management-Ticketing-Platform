
import { CalendarDays, MapPin, Clock } from "lucide-react";

function EventInfo({ event }) {
  const formattedDate = event?.date
    ? new Date(event.date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "Date not available";

  const formattedTime = event?.time || "Time not available";

  const location = [event?.venue, event?.city]
    .filter(Boolean)
    .join(", ") || "Location not available";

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
          <p>{location}</p>
        </div>
      </div>

      <div className="info-item">
        <span className="info-icon">
          <Clock size={19} />
        </span>
        <div className="info-text">
          <h4>Time</h4>
          <p>{formattedTime}</p>
        </div>
      </div>

    </section>
  );
}

export default EventInfo;
