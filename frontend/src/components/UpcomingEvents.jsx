import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "../styles/UpcomingEvents.css";

function UpcomingEvents() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Events From Backend
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/events");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load events");
        }

        setEvents(data.events || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Loading
  if (loading) {
    return (
      <section className="upcoming-section">
        <div className="upcoming-container">
          <h2>Loading Upcoming Events...</h2>
        </div>
      </section>
    );
  }

  // Error
  if (error) {
    return (
      <section className="upcoming-section">
        <div className="upcoming-container">
          <h2>Unable to Load Events</h2>
          <p>{error}</p>
        </div>
      </section>
    );
  }

  // Format Date
  const formatDate = (date) => {
    const eventDate = new Date(date);

    return {
      date: eventDate.getDate(),
      month: eventDate
        .toLocaleString("en-US", { month: "short" })
        .toUpperCase(),
    };
  };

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

        {events.length === 0 ? (
          <p>No upcoming events available.</p>
        ) : (
          <div className="upcoming-grid">

            {events.map((event) => {
              const formattedDate = formatDate(event.date);

              return (
                <div className="upcoming-card" key={event._id}>

                  <div className="event-image">

                    <img
                      src={event.image || "/images/music-event.jpg"}
                      alt={event.title}
                      onError={(e) => {
                        e.target.src = "/images/music-event.jpg";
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
                      <span>{formattedDate.month}</span>
                      <strong>{formattedDate.date}</strong>
                    </div>

                    <div className="event-details">
                      <h3>{event.title}</h3>

                      <p>
                        {event.city}
                        <span className="event-dot">●</span>
                        {event.time}
                      </p>
                    </div>

                    <button
                      className="details-btn"
                      onClick={() => navigate(`/events/${event._id}`)}
                    >
                      View Details
                    </button>

                  </div>
                </div>
              );
            })}

          </div>
        )}

      </div>
    </section>
  );
}

export default UpcomingEvents;
