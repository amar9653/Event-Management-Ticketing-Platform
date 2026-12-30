
import { CalendarDays, MapPin, Clock } from "lucide-react";

function EventInfo() {
  return (
    <section className="event-info">

      <div className="info-item">
        <span className="info-icon">
          <CalendarDays size={19} />
        </span>
        <div className="info-text">
          <h4>Event Date</h4>
          <p>20 December 2026</p>
        </div>
      </div>

      <div className="info-item">
        <span className="info-icon">
          <MapPin size={19} />
        </span>
        <div className="info-text">
          <h4>Location</h4>
          <p>Marine Drive, Kochi</p>
        </div>
      </div>

      <div className="info-item">
        <span className="info-icon">
          <Clock size={19} />
        </span>
        <div className="info-text">
          <h4>Time</h4>
          <p>07:00 PM – 11:00 PM</p>
        </div>
      </div>

    </section>
  );
}

export default EventInfo;
