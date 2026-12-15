
import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "../styles/UpcomingEvents.css";

const events = [
  {
    id: 1,
    title: "Live Music Festival",
    category: "Music",
    date: "20",
    month: "DEC",
    city: "Kochi",
    time: "07:00 PM",
    image: "/images/music-event.jpg",
  },
  {
    id: 2,
    title: "Comedy Night",
    category: "Comedy",
    date: "22",
    month: "DEC",
    city: "Kochi",
    time: "08:00 PM",
    image: "/images/comedy-event.jpg",
  },
  {
    id: 3,
    title: "Art Exhibition 2026",
    category: "Arts",
    date: "24",
    month: "DEC",
    city: "Kochi",
    time: "10:00 AM",
    image: "/images/art-event.jpg",
  },
  {
    id: 4,
    title: "Football Championship",
    category: "Sports",
    date: "28",
    month: "DEC",
    city: "Kochi",
    time: "06:00 PM",
    image: "/images/sports-event.jpg",
  },
];

function UpcomingEvents() {
  const navigate = useNavigate();

  return (
    <section className="upcoming-section">
      <div className="upcoming-container">

        <div className="upcoming-heading">
          <div className="heading-left">
            <span className="heading-line"></span>
            <h2>Upcoming Events</h2>
          </div>

          <button className="view-all-btn">View All</button>
        </div>

        <div className="upcoming-grid">
          {events.map((event) => (
            <div className="upcoming-card" key={event.id}>

              <div className="event-image">
                <img src={event.image} alt={event.title} />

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
                    <span className="event-dot">●</span>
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

      </div>
    </section>
  );
}

export default UpcomingEvents;
