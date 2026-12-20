
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/Checkout.css";

function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    event,
    seats = [],
    tickets = [],
    totalAmount = 0,
  } = location.state || {};

  const [paymentMethod, setPaymentMethod] = useState("upi");

  const isTicketBooking = tickets.length > 0;

  // Calculate the number of booked tickets
  const bookingCount = isTicketBooking
    ? tickets.reduce((total, ticket) => total + ticket.quantity, 0)
    : seats.length;

  // Calculate the actual seat amount
  const seatTotal = seats.reduce(
    (total, seat) => total + Number(seat.price || 0),
    0
  );

  // Use selected seat prices for ticket bookings too
  const ticketTotal = tickets.reduce(
    (total, ticket) =>
      total + Number(ticket.price || 0) * Number(ticket.quantity || 0),
    0
  );

  // Validate that the selected seats match ticket quantities
  const seatsMatchTickets =
    !isTicketBooking ||
    (seats.length === bookingCount &&
      tickets.every((ticket) => {
        const matchingSeats = seats.filter(
          (seat) => seat.section === ticket.id
        );
        return matchingSeats.length === ticket.quantity;
      }));

  // Seat prices are the actual payable amount
  const baseAmount = isTicketBooking ? seatTotal : seatTotal || totalAmount;

  const platformFee = seats.length * 20;
  const grandTotal = baseAmount + platformFee;

  const handlePayment = () => {
    if (bookingCount === 0 || seats.length === 0) {
      alert("Please select your tickets and seats first.");
      navigate("/events");
      return;
    }

    if (!seatsMatchTickets) {
      alert("Your selected seats do not match your ticket quantities.");
      return;
    }

    navigate("/payment", {
      state: {
        event,
        seats,
        tickets,
        totalAmount: baseAmount,
        platformFee,
        grandTotal,
        paymentMethod,
      },
    });
  };

  return (
    <div className="checkout-page">
      <div className="checkout-container">

        <div className="checkout-heading">
          <span>SECURE CHECKOUT</span>
          <h1>Complete Your Booking</h1>
          <p>
            Review your booking details and choose your payment method.
          </p>
        </div>

        <div className="checkout-layout">

          <section className="checkout-details">

            {/* Event Details */}
            <div className="checkout-card">
              <h2>Event Details</h2>

              <div className="checkout-event-info">
                <div>
                  <h3>{event?.name || "Live Music Festival 2026"}</h3>
                  <p>{event?.date || "Dec 20, 2026"}</p>
                  <p>{event?.time || "07:00 PM"}</p>
                  <p>{event?.location || "Marine Drive, Kochi"}</p>
                </div>
              </div>
            </div>

            {/* Ticket and Seat Details */}
            <div className="checkout-card">
              <h2>Booking Details</h2>

              {isTicketBooking ? (
                tickets.map((ticket) => {
                  const matchingSeats = seats.filter(
                    (seat) => seat.section === ticket.id
                  );

                  return (
                    <div
                      className="checkout-seat-item"
                      key={ticket.id}
                    >
                      <div>
                        <strong>{ticket.name}</strong>
                        <span>
                          Quantity: {ticket.quantity}
                        </span>
                        <span>
                          Seats: {matchingSeats.length > 0
                            ? matchingSeats.map((seat) => seat.id).join(", ")
                            : "Not selected"}
                        </span>
                      </div>

                      <strong>
                        ₹{matchingSeats
                          .reduce((sum, seat) => sum + seat.price, 0)
                          .toLocaleString("en-IN")}
                      </strong>
                    </div>
                  );
                })
              ) : (
                seats.map((seat) => (
                  <div
                    className="checkout-seat-item"
                    key={seat.id}
                  >
                    <div>
                      <strong>Seat {seat.id}</strong>
                      <span>{seat.sectionName}</span>
                    </div>

                    <strong>
                      ₹{seat.price.toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))
              )}

              <p>
                Total Seats Selected: <strong>{seats.length}</strong>
              </p>
            </div>

            {/* Payment Method */}
            <div className="checkout-card">
              <h2>Choose Payment Method</h2>

              <div className="payment-options">

                <button
                  type="button"
                  className={`payment-option ${
                    paymentMethod === "upi" ? "active" : ""
                  }`}
                  onClick={() => setPaymentMethod("upi")}
                >
                  <span className="payment-option-icon">₹</span>

                  <span>
                    <strong>UPI Payment</strong>
                    <small>Pay using UPI apps</small>
                  </span>

                  <span className="payment-radio">
                    {paymentMethod === "upi" ? "●" : "○"}
                  </span>
                </button>

                <button
                  type="button"
                  className={`payment-option ${
                    paymentMethod === "card" ? "active" : ""
                  }`}
                  onClick={() => setPaymentMethod("card")}
                >
                  <span className="payment-option-icon">▣</span>

                  <span>
                    <strong>Credit / Debit Card</strong>
                    <small>Visa, Mastercard and more</small>
                  </span>

                  <span className="payment-radio">
                    {paymentMethod === "card" ? "●" : "○"}
                  </span>
                </button>

              </div>
            </div>

          </section>

          {/* Price Summary */}
          <aside className="checkout-summary">
            <h2>Price Summary</h2>

            <div className="checkout-summary-line">
              <span>Tickets / Seats ({seats.length})</span>
              <strong>
                ₹{baseAmount.toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="checkout-summary-line">
              <span>Platform Fee</span>
              <strong>
                ₹{platformFee.toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-grand-total">
              <span>Total Payable</span>
              <strong>
                ₹{grandTotal.toLocaleString("en-IN")}
              </strong>
            </div>

            <button
              type="button"
              className="checkout-pay-btn"
              onClick={handlePayment}
              disabled={
                bookingCount === 0 ||
                seats.length === 0 ||
                !seatsMatchTickets
              }
            >
              Continue to Payment →
            </button>

            <p className="checkout-secure-note">
              🔒 Your booking details are protected.
            </p>
          </aside>

        </div>
      </div>
    </div>
  );
}

export default Checkout;
