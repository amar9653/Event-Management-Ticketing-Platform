
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "../styles/UpcomingEvents.css";

function formatEvent(event) {
  const eventDate = new Date(event.date);

  const date = !isNaN(eventDate.getTime())
    ? eventDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        timeZone: "Asia/Kolkata",
      })
    : "TBA";

  const month = !isNaN(eventDate.getTime())
    ? eventDate
        .toLocaleDateString("en-IN", {
          month: "short",
          timeZone: "Asia/Kolkata",
        })
        .toUpperCase()
    : "TBA";

  let time = event.time || "Time TBA";

  if (/^\d{2}:\d{2}$/.test(time)) {
    const [hours, minutes] = time.split(":");
    const formattedDate = new Date();
    formattedDate.setHours(Number(hours), Number(minutes));

    time = formattedDate.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  return {
    id: event._id,
    title: event.title,
    category: event.category || "Event",
    date,
    month,
    city: event.city || event.venue || "Location TBA",
    time,
    image:
      event.image ||
      event.imageUrl ||
      event.bannerImage ||
      event.poster ||
      "/images/music-event.jpg",
  };
}

function UpcomingEvents() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/events");

        if (!response.ok) {
          throw new Error("Failed to fetch events");
        }

        const result = await response.json();

        const eventList = Array.isArray(result)
          ? result
          : result.events || result.data || [];

        const approvedEvents = eventList
          .filter((event) => event.status === "approved")
          .map(formatEvent)
          .filter((event) => event.id);

        setEvents(approvedEvents);
        setError(false);
      } catch (err) {
        console.error("Upcoming events error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  return (
    <section className="upcoming-section">
      <div className="upcoming-container">
        <div className="upcoming-heading">
          <div className="heading-left">
            <span className="heading-line"></span>
            <h2>Upcoming Events</h2>
          </div>

          <button
            className="view-all-btn"
            onClick={() => navigate("/events")}
          >
            View All
          </button>
        </div>

        {loading ? (
          <p>Loading upcoming events...</p>
        ) : error ? (
          <p>Unable to load events. Please try again later.</p>
        ) : events.length === 0 ? (
          <p>No approved events available currently.</p>
        ) : (
          <div className="upcoming-grid">
            {events.map((event) => (
              <div className="upcoming-card" key={event.id}>
                <div className="event-image">
                  <img
                    src={event.image}
                    alt={event.title}
                    onError={(e) => {
                      e.currentTarget.src = "/images/music-event.jpg";
                    }}
                  />

                  <button
                    className="favorite-btn"
                    aria-label={`Add ${event.title} to favourites`}
                  >
                    <Heart size={21} />
                  </button>
                </div>

                <div className="event-info">
                  <div className="event-date">
                    <span>{event.month}</span>
                    <strong>{event.date}</strong>
                  </div>

                  <div className="event-details">
                    <h3>{event.title}</h3>
                    <p>
                      {event.city}
                      <span className="event-dot">•</span>
                      {event.time}
                    </p>
                  </div>

                  <button
                    className="details-btn"
                    onClick={() => navigate(`/events/${event.id}`)}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default UpcomingEvents;
