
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

  const prices = event?.ticketTypes?.map((ticket) => ticket.price) || [];

  const minimumPrice = prices.length > 0
    ? Math.min(...prices)
    : event?.ticketPrice || 0;

  const availableSeats = event?.availableSeats ?? 0;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert("Event link copied!");
    } catch {
      alert("Unable to copy event link.");
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: event?.title || "Event",
          url: window.location.href
        });
      } catch (error) {
        if (error.name !== "AbortError") {
          alert("Unable to share event.");
        }
      }
    } else {
      handleCopyLink();
    }
  };

  const handleWhatsApp = () => {
    const message = encodeURIComponent(
      `${event?.title || "Event"} - ${window.location.href}`
    );

    window.open(`https://wa.me/?text=${message}`, "_blank");
  };

  const handleXShare = () => {
    const message = encodeURIComponent(
      `${event?.title || "Event"} ${window.location.href}`
    );

    window.open(
      `https://twitter.com/intent/tweet?text=${message}`,
      "_blank"
    );
  };

  return (
    <section className="booking-summary">

      <div className="booking-price">
        <h2>₹{minimumPrice.toLocaleString("en-IN")}</h2>
        <span>onwards</span>
      </div>

      <div className="booked-count">
        <Users size={15} />
        <span>{availableSeats} Seats Available</span>
      </div>

      <Link
        to="/booking-summary"
        state={{ event }}
        className="book-now-btn"
      >
        <span>Book Tickets</span>
        <ArrowRight size={20} />
      </Link>

      <div className="booking-divider"></div>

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

      <div className="share-section">
        <h4>Share Event</h4>

        <div className="share-icons">
          <button
            type="button"
            aria-label="Copy event link"
            onClick={handleCopyLink}
          >
            <LinkIcon size={17} />
          </button>

          <button
            type="button"
            aria-label="Share event"
            onClick={handleShare}
          >
            <Share2 size={17} />
          </button>

          <button
            type="button"
            aria-label="WhatsApp"
            onClick={handleWhatsApp}
          >
            <MessageCircle size={17} />
          </button>

          <button
            type="button"
            aria-label="X"
            onClick={handleXShare}
          >
            <span className="x-icon">𝕏</span>
          </button>
        </div>
      </div>

    </section>
  );
}

export default BookingSummary;
