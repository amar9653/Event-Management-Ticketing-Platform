
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Heart,
  Share2,
  MessageCircle,
  ArrowRight,
  Users,
  Link as LinkIcon
} from "lucide-react";

function BookingSummary() {
  const [isWishlisted, setIsWishlisted] = useState(false);

  return (
    <section className="booking-summary">

      {/* Ticket Price */}
      <div className="booking-price">
        <h2>₹499</h2>
        <span>onwards</span>
      </div>

      {/* Booking Count */}
      <div className="booked-count">
        <Users size={15} />
        <span>2.5K+ Booked</span>
      </div>

      {/* Book Tickets Button */}
      <Link to="/login" className="book-now-btn">
        <span>Book Tickets</span>
        <ArrowRight size={20} />
      </Link>

      {/* Divider */}
      <div className="booking-divider"></div>

      {/* Wishlist Button */}
      <button
        className={`wishlist-btn ${isWishlisted ? "active" : ""}`}
        type="button"
        onClick={() => setIsWishlisted(!isWishlisted)}
      >
        <Heart
          size={19}
          fill={isWishlisted ? "currentColor" : "none"}
        />
        <span>
          {isWishlisted ? "Added to Wishlist" : "Add to Wishlist"}
        </span>
      </button>

      {/* Divider */}
      <div className="booking-divider"></div>

      {/* Share Event */}
      <div className="share-section">
        <h4>Share Event</h4>

        <div className="share-icons">

          <button type="button" aria-label="Copy event link">
            <LinkIcon size={17} />
          </button>

          <button type="button" aria-label="Share event">
            <Share2 size={17} />
          </button>

          <button type="button" aria-label="WhatsApp">
            <MessageCircle size={17} />
          </button>

          <button type="button" aria-label="X">
            <span className="x-icon">𝕏</span>
          </button>

        </div>
      </div>

    </section>
  );
}

export default BookingSummary;
