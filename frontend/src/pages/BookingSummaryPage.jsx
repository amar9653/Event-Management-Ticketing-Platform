import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";

import {
  ArrowRight,
  ArrowLeft,
  Clock,
  MapPin,
  ShieldCheck,
  Ticket,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import "../styles/BookingSummaryPage.css";

function BookingSummaryPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [imageError, setImageError] = useState(false);

  const rawEvent = location.state?.event;

  // Backend Event Data
  const event = rawEvent
    ? {
        name: rawEvent.title || rawEvent.name || "Event",
        image: rawEvent.image || "/images/music-event.jpg",
        date: rawEvent.date || "",
        time: rawEvent.time || "",
        location:
          rawEvent.venue && rawEvent.city
            ? `${rawEvent.venue}, ${rawEvent.city}`
            : rawEvent.city || rawEvent.location || "",
        category: rawEvent.category || "",
        type: rawEvent.type || "",
      }
    : {
        name: "Event",
        image: "/images/music-event.jpg",
        date: "",
        time: "",
        location: "",
        category: "",
        type: "",
      };

  const tickets = location.state?.tickets || [];

  // Ticket Total
  const ticketTotal = tickets.reduce(
    (total, ticket) =>
      total + Number(ticket.price) * Number(ticket.quantity),
    0
  );

  // Additional Charges
  const convenienceFee = 49;

  const gst = Math.floor(
    (ticketTotal + convenienceFee) * 0.18
  );

  const totalAmount = ticketTotal + convenienceFee + gst;

  // Date Formatting
  const eventDate = new Date(event.date);

  const formattedDate = Number.isNaN(eventDate.getTime())
    ? "Date not available"
    : eventDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

  const month = Number.isNaN(eventDate.getTime())
    ? ""
    : eventDate.toLocaleString("en-US", {
        month: "short",
      }).toUpperCase();

  const day = Number.isNaN(eventDate.getTime())
    ? ""
    : eventDate.getDate();

  // Payment Button
  const handlePayment = () => {
    navigate("/login");
  };

  return (
    <div className="booking-summary-page">

      {/* Booking Banner */}
      <section className="booking-banner">

        <Navbar />

        <div className="booking-banner-content">

          <button
            className="back-events-btn"
            type="button"
            onClick={() => navigate("/events")}
          >
            <ArrowLeft size={15} />
            Back to Events
          </button>

          <h2>Booking Summary</h2>

        </div>
      </section>

      {/* Main Booking Content */}
      <main className="booking-container">

        {/* Event Information */}
        <section className="booking-event-card">

          <div className="booking-event-image">

            {!imageError ? (
              <img
                src={event.image}
                alt={event.name}
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="booking-image-placeholder">
                <Ticket size={40} />
              </div>
            )}

          </div>

          <div className="booking-event-info">

            <h3>{event.name}</h3>

            <p>
              <Clock size={14} />
              {formattedDate} · {event.time}
            </p>

            <p>
              <MapPin size={14} />
              {event.location}
            </p>

            <div className="event-tags">
              {event.category && <span>{event.category}</span>}
              {event.type && <span>{event.type}</span>}
            </div>

          </div>

          <div className="booking-date">
            <span>{month}</span>
            <strong>{day}</strong>
          </div>

        </section>

        {/* Price and Payment Layout */}
        <section className="booking-details-grid">

          {/* Left Column */}
          <div className="booking-left-column">

            <div className="price-breakdown-card">

              <h3>
                <Ticket size={20} />
                Price Breakdown
              </h3>

              {tickets.map((ticket) => (
                <div className="price-row" key={ticket.id}>

                  <span>
                    {ticket.name} × {ticket.quantity}
                  </span>

                  <strong>
                    ₹{(
                      ticket.price * ticket.quantity
                    ).toLocaleString("en-IN")}
                  </strong>

                </div>
              ))}

              <div className="price-row">
                <span>Convenience Fee</span>
                <strong>₹{convenienceFee}</strong>
              </div>

              <div className="price-row">
                <span>Taxes (18% GST)</span>
                <strong>₹{gst}</strong>
              </div>

              <div className="price-total-row">
                <strong>Total Amount</strong>

                <strong>
                  ₹{totalAmount.toLocaleString("en-IN")}
                </strong>
              </div>

            </div>

            {/* Security Card */}
            <div className="booking-security-card">

              <ShieldCheck size={27} />

              <div>
                <h4>Your Booking is secure</h4>

                <p>
                  Your information is safe and protected.
                </p>
              </div>

            </div>

          </div>

          {/* Payment Card */}
          <div className="booking-payment-card">

            <div className="payment-logo">
              <Ticket size={30} />
            </div>

            <h3>Total Amount</h3>

            <h1>
              ₹{totalAmount.toLocaleString("en-IN")}
            </h1>

            <button
              type="button"
              onClick={handlePayment}
            >
              Proceed to Payment
              <ArrowRight size={18} />
            </button>

            <p className="secure-payment-text">
              <ShieldCheck size={14} />
              Secure Payment
            </p>

          </div>

        </section>

      </main>

      <Footer />

    </div>
  );
}

export default BookingSummaryPage;
