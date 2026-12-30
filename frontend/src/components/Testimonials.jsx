
import "../styles/Testimonials.css";

const reviews = [
  {
    name: "Ananya S",
    initials: "AS",
    review: "Eventora made booking tickets so easy! The experience was seamless.",
  },
  {
    name: "Rohan M",
    initials: "RM",
    review: "Amazing platform with the best events and great support!",
  },
  {
    name: "Sneha",
    initials: "SN",
    review: "Finally, a reliable app for all events. Highly recommended!",
  },
];

function Testimonials() {
  return (
    <section className="testimonial-section">
      <div className="testimonial-container">
        <div className="testimonial-heading">
          <span></span>
          <h2>What Our Users Say</h2>
        </div>

        <div className="testimonial-grid">
          {reviews.map((review) => (
            <div className="review-card" key={review.name}>
              <div className="review-avatar">
                {review.initials}
              </div>

              <div className="review-content">
                <p>"{review.review}"</p>
                <h4>{review.name}</h4>
                <div className="review-stars">★★★★★</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
