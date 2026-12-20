
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/BookingSuccess.css";

function BookingSuccess() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    event,
    seats = [],
    tickets = [],
    grandTotal = 0,
    paymentMethod = "upi",
  } = location.state || {};

  const bookingId =
  location.state?.bookingId || `EVT${Date.now().toString().slice(-8)}`;

  const isTicketBooking = tickets.length > 0;

  const handleHome = () => {
    navigate("/");
  };

  const handleExplore = () => {
    navigate("/events");
  };

  return (
    <div className="booking-success-page">
      <div className="success-card">

        <div className="success-icon">✓</div>

        <span className="success-label">BOOKING CONFIRMATION</span>

        <h1>Booking Successful!</h1>

        <p className="success-message">
          Your demo booking has been completed successfully.
          We hope you have an amazing experience!
        </p>

        <div className="success-booking-id">
          <span>Booking Reference</span>
          <strong>{bookingId}</strong>
        </div>

        <div className="success-divider"></div>

        <div className="success-event-details">
          <h2>{event?.name || "Live Music Festival 2026"}</h2>

          <p>{event?.date || "Dec 20, 2026"}</p>
          <p>{event?.time || "07:00 PM"}</p>
          <p>{event?.location || "Marine Drive, Kochi"}</p>
        </div>

        <div className="success-divider"></div>

        <div className="success-ticket-details">
          <h3>Booking Details</h3>

          {isTicketBooking ? (
            tickets.map((ticket) => (
              <div className="success-detail-row" key={ticket.id}>
                <span>{ticket.name} × {ticket.quantity}</span>
                <strong>
                  ₹{(ticket.price * ticket.quantity).toLocaleString("en-IN")}
                </strong>
              </div>
            ))
          ) : (
            seats.map((seat) => (
              <div className="success-detail-row" key={seat.id}>
                <span>{seat.id} ({seat.sectionName})</span>
                <strong>
                  ₹{seat.price.toLocaleString("en-IN")}
                </strong>
              </div>
            ))
          )}

          <div className="success-detail-row">
            <span>Selected Seats</span>
            <strong>
              {seats.length > 0
                ? seats.map((seat) => seat.id).join(", ")
                : "Not available"}
            </strong>
          </div>

          <div className="success-detail-row">
            <span>Payment Method</span>
            <strong>
              {paymentMethod === "upi" ? "UPI" : "Card"}
            </strong>
          </div>
        </div>

        <div className="success-total">
          <span>Total Amount</span>
          <strong>
            ₹{grandTotal.toLocaleString("en-IN")}
          </strong>
        </div>

        <div className="success-demo-note">
          This is a demo confirmation. No real payment or ticket has been
          issued.
        </div>

        <div className="success-buttons">
          <button
            type="button"
            className="success-home-btn"
            onClick={handleHome}
          >
            Back to Home
          </button>

          <button
            type="button"
            className="success-explore-btn"
            onClick={handleExplore}
          >
            Explore More Events
          </button>
        </div>

      </div>
    </div>
  );
}

export default BookingSuccess;
