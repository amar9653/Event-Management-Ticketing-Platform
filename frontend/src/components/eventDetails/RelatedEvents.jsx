import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function RelatedEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favourites, setFavourites] = useState([]);

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    const fetchRelatedEvents = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/events");
        const data = await response.json();

        if (response.ok && data.success) {
          const related = (data.events || [])
            .filter((event) => event._id !== id)
            .slice(0, 3);

          setEvents(related);
        }
      } catch (error) {
        console.error("Related Events Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRelatedEvents();
  }, [id]);

  const toggleFavourite = (eventId) => {
    setFavourites((previous) =>
      previous.includes(eventId)
        ? previous.filter((item) => item !== eventId)
        : [...previous, eventId]
    );
  };

  const formatDate = (date) => {
    if (!date) return "DATE TBA";

    return new Date(date)
      .toLocaleDateString("en-IN", {
        month: "short",
        day: "2-digit"
      })
      .toUpperCase();
  };

  if (loading) {
    return (
      <section className="related-events">
        <h2>More Events You Might Like</h2>
        <p>Loading events...</p>
      </section>
    );
  }

  return (
    <section className="related-events">
      <h2>More Events You Might Like</h2>

      {events.length === 0 ? (
        <p>No other events available right now.</p>
      ) : (
        <div className="related-events-grid">
          {events.map((event) => (
            <div className="related-event-card" key={event._id}>
              <div className="related-event-image">
                <img
                  src={event.image || "/images/music-event.jpg"}
                  alt={event.title}
                  onError={(e) => {
                    e.currentTarget.src = "/images/music-event.jpg";
                  }}
                />

                <button
                  className="event-favourite"
                  aria-label="Add to favourites"
                  onClick={() => toggleFavourite(event._id)}
                  style={{
                    color: favourites.includes(event._id)
                      ? "#ff4f91"
                      : "inherit"
                  }}
                >
                  {favourites.includes(event._id) ? "♥" : "♡"}
                </button>
              </div>

              <div className="related-event-info">
                <span className="event-date">
                  {formatDate(event.date)}
                </span>

                <div>
                  <h3>{event.title}</h3>
                  <p>
                    {event.city || "Location TBA"} • {event.time || "Time TBA"}
                  </p>
                  <strong>
                    ₹{Number(event.ticketPrice || 0).toLocaleString("en-IN")} onwards
                  </strong>
                </div>

                <button
                  className="view-details-btn"
                  onClick={() => navigate(`/events/${event._id}`)}
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default RelatedEvents;
