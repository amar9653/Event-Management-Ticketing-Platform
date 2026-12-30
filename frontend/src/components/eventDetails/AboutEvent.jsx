
function AboutEvent({ event }) {
  return (
    <section className="about-event">
      <div className="about-heading">
        <span className="about-heading-line"></span>
        <h2>About This Event</h2>
      </div>

      <p>
        {event?.description || "No event description available."}
      </p>
    </section>
  );
}

export default AboutEvent;
