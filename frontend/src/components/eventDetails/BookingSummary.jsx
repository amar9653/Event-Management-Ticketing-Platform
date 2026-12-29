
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

function BookingSummary({ event }) {
  const [isWishlisted, setIsWishlisted] = useState(false);

  if (!event) return null;

  const copyEventLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert("Event link copied!");
    } catch (error) {
      alert("Unable to copy link.");
    }
  };

  const shareEvent = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: event.title,
          text: `Check out ${event.title}!`,
          url: window.location.href
        });
      } catch (error) {
        // User cancelled sharing
      }
    } else {
      copyEventLink();
    }
  };

  return (
    <section className="booking-summary">

      {/* Ticket Price */}
      <div className="booking-price">
        <h2>₹{Number(event.ticketPrice || 0).toLocaleString("en-IN")}</h2>
        <span>onwards</span>
      </div>

      {/* Available Seats */}
      <div className="booked-count">
        <Users size={15} />
        <span>
          {event.availableSeats ?? event.totalSeats ?? "N/A"} Seats Available
        </span>
      </div>

      {/* Booking Button */}
      <Link to="/booking-summary" className="book-now-btn">
        <span>Book Tickets</span>
        <ArrowRight size={20} />
      </Link>

      <div className="booking-divider"></div>

      {/* Wishlist */}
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

      <div className="booking-divider"></div>

      {/* Share Event */}
      <div className="share-section">
        <h4>Share Event</h4>

        <div className="share-icons">

          <button
            type="button"
            aria-label="Copy event link"
            onClick={copyEventLink}
          >
            <LinkIcon size={17} />
          </button>

          <button
            type="button"
            aria-label="Share event"
            onClick={shareEvent}
          >
            <Share2 size={17} />
          </button>

          <button
            type="button"
            aria-label="WhatsApp"
            onClick={() => {
              const url = `https://wa.me/?text=${encodeURIComponent(
                event.title + " " + window.location.href
              )}`;
              window.open(url, "_blank");
            }}
          >
            <MessageCircle size={17} />
          </button>

          <button
            type="button"
            aria-label="Share on X"
            onClick={() => {
              const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
                event.title
              )}&url=${encodeURIComponent(window.location.href)}`;

              window.open(url, "_blank");
            }}
          >
            <span className="x-icon">𝕏</span>
          </button>

        </div>
      </div>

    </section>
  );
}

export default BookingSummary;

