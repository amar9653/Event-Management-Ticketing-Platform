
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/MyBookings.css";

function MyBookings() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const savedBookings = JSON.parse(
      localStorage.getItem("eventBookings") || "[]"
    );
    setBookings(savedBookings);
  }, []);

  const formatDate = (date) => {
    if (!date) return "Date not available";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="my-bookings-page">
      <div className="my-bookings-header">
        <div>
          <p className="booking-subtitle">YOUR ACTIVITY</p>
          <h1>My Bookings</h1>
          <p>Keep track of all your event bookings in one place.</p>
        </div>

        <button onClick={() => navigate("/events")}>
          Explore Events
        </button>
      </div>

      {bookings.length === 0 ? (
        <div className="empty-bookings">
          <div className="empty-bookings-icon">🎟️</div>
          <h2>No bookings yet!</h2>
          <p>
            You haven't booked any events. Explore exciting events
            and book your tickets.
          </p>
          <button onClick={() => navigate("/events")}>
            Browse Events
          </button>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map((booking) => (
            <div className="booking-card" key={booking.bookingId}>
              <div className="booking-card-top">
                <div>
                  <span className="booking-status">Confirmed</span>
                  <h2>{booking.event?.name || "Event Booking"}</h2>
                  <p>{booking.event?.location || "Location not available"}</p>
                </div>
                <div className="booking-reference">
                  <span>Booking ID</span>
                  <strong>{booking.bookingId}</strong>
                </div>
              </div>

              <div className="booking-card-details">
                <div>
                  <span>Event Date</span>
                  <strong>{formatDate(booking.event?.date)}</strong>
                </div>
                <div>
                  <span>Tickets</span>
                  <strong>{booking.seats?.length || 0}</strong>
                </div>
                <div>
                  <span>Payment Method</span>
                  <strong>
                    {booking.paymentMethod === "upi" ? "UPI" : "Card"}
                  </strong>
                </div>
                <div>
                  <span>Amount Paid</span>
                  <strong>
                    ₹{Number(booking.grandTotal || 0).toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>

              <div className="booking-card-bottom">
                <span>
                  Seats:{" "}
                  {booking.seats?.map((seat) => seat.id).join(", ") ||
                    "Not available"}
                </span>
                <span className="booking-confirmed-text">
                  Booking Confirmed ✓
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;
