
function RelatedEvents() {
  const events = [
    {
      id: 1,
      title: "Comedy Night",
      date: "DEC 22",
      location: "Kochi",
      time: "08:00 PM",
      image: "/images/comedy-event.jpg",
    },
    {
      id: 2,
      title: "Football Championship",
      date: "DEC 28",
      location: "Kochi",
      time: "06:00 PM",
      image: "/images/sports-event.jpg",
    },
  ];

  return (
    <section className="related-events">
      <h2>More Events You Might Like</h2>

      <div className="related-events-grid">
        {events.map((event) => (
          <div className="related-event-card" key={event.id}>
            <div className="related-event-image">
              <img src={event.image} alt={event.title} />

              <button className="event-favourite" aria-label="Add to favourites">
                ♡
              </button>
            </div>

            <div className="related-event-info">
              <span className="event-date">{event.date}</span>

              <div>
                <h3>{event.title}</h3>
                <p>{event.location} • {event.time}</p>
              </div>

              <button className="view-details-btn">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default RelatedEvents;
