
function AboutEvent({ event }) {
  if (!event) return null;

  return (
    <section className="about-event">

      <div className="about-heading">
        <span className="about-heading-line"></span>
        <h2>About This Event</h2>
      </div>

      <p>
        {event.description ||
          `Join us for ${event.title}, an exciting ${event.category} event in ${event.city}.`}
      </p>

      <p>
        Get ready for an unforgettable experience. Book your tickets
        and be a part of this event!
      </p>

    </section>
  );
}

export default AboutEvent;

