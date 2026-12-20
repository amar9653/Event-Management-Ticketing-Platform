
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/Payment.css";

function Payment() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    event,
    seats = [],
    tickets = [],
    totalAmount = 0,
    platformFee = 0,
    grandTotal = 0,
    paymentMethod: initialMethod = "upi",
  } = location.state || {};

  const [paymentMethod, setPaymentMethod] = useState(initialMethod);
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  const isTicketBooking = tickets.length > 0;

  const bookingCount = isTicketBooking
    ? tickets.reduce((total, ticket) => total + ticket.quantity, 0)
    : seats.length;

  const amountToPay =
    grandTotal || totalAmount + platformFee;

  
const handlePayment = (e) => {
  e.preventDefault();

  if (bookingCount === 0) {
    alert("No tickets or seats found. Please select your booking first.");
    navigate("/events");
    return;
  }

  if (paymentMethod === "upi" && !upiId.trim()) {
    alert("Please enter your UPI ID.");
    return;
  }

  if (
    paymentMethod === "card" &&
    (!cardNumber.trim() ||
      !cardName.trim() ||
      !expiry.trim() ||
      !cvv.trim())
  ) {
    alert("Please fill in all card details.");
    return;
  }

  const bookingId = `EVT${Date.now().toString().slice(-8)}`;

  const newBooking = {
    bookingId,
    event,
    seats,
    tickets,
    totalAmount,
    platformFee,
    grandTotal: amountToPay,
    paymentMethod,
    bookingDate: new Date().toISOString(),
  };

  const existingBookings = JSON.parse(
    localStorage.getItem("eventBookings") || "[]"
  );

  localStorage.setItem(
    "eventBookings",
    JSON.stringify([...existingBookings, newBooking])
  );

  navigate("/booking-success", {
    state: {
      ...newBooking,
    },
  });
};


  return (
    <div className="payment-page">
      <div className="payment-container">

        <div className="payment-heading">
          <span>SECURE PAYMENT</span>
          <h1>Payment Details</h1>
          <p>
            Complete your booking with your preferred payment method.
          </p>
        </div>

        <div className="payment-layout">

          <section className="payment-form-card">
            <h2>Select Payment Method</h2>

            <div className="payment-method-tabs">
              <button
                type="button"
                className={paymentMethod === "upi" ? "active" : ""}
                onClick={() => setPaymentMethod("upi")}
              >
                UPI
              </button>

              <button
                type="button"
                className={paymentMethod === "card" ? "active" : ""}
                onClick={() => setPaymentMethod("card")}
              >
                Card
              </button>
            </div>

            <form onSubmit={handlePayment}>

              {paymentMethod === "upi" && (
                <div className="payment-input-group">
                  <label>UPI ID</label>
                  <input
                    type="text"
                    placeholder="example@upi"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    required
                  />
                  <p>Enter your UPI ID to continue.</p>
                </div>
              )}

              {paymentMethod === "card" && (
                <>
                  <div className="payment-input-group">
                    <label>Cardholder Name</label>
                    <input
                      type="text"
                      placeholder="Name on card"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="payment-input-group">
                    <label>Card Number</label>
                    <input
                      type="text"
                      placeholder="1234 5678 9012 3456"
                      maxLength="19"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      required
                    />
                  </div>

                  <div className="payment-card-row">
                    <div className="payment-input-group">
                      <label>Expiry Date</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        maxLength="5"
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        required
                      />
                    </div>

                    <div className="payment-input-group">
                      <label>CVV</label>
                      <input
                        type="password"
                        placeholder="123"
                        maxLength="4"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                className="payment-submit-btn"
              >
                Pay ₹{amountToPay.toLocaleString("en-IN")}
              </button>

            </form>

            <p className="payment-security-note">
              🔒 Demo payment interface. No real payment will be processed.
            </p>
          </section>

          <aside className="payment-order-card">
            <h2>Booking Summary</h2>

            <h3>{event?.name || "Live Music Festival 2026"}</h3>
            <p>{event?.date || "Dec 20, 2026"}</p>

            <div className="payment-order-divider" />

            {isTicketBooking ? (
              <>
                <h4>Selected Tickets</h4>

                {tickets.map((ticket) => (
                  <div
                    className="payment-order-line"
                    key={ticket.id}
                  >
                    <span>
                      {ticket.name} × {ticket.quantity}
                    </span>
                    <strong>
                      ₹{(ticket.price * ticket.quantity).toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))}
              </>
            ) : (
              <>
                <h4>Selected Seats</h4>

                {seats.map((seat) => (
                  <div
                    className="payment-order-line"
                    key={seat.id}
                  >
                    <span>
                      {seat.id} ({seat.sectionName})
                    </span>
                    <strong>
                      ₹{seat.price.toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))}
              </>
            )}

            <div className="payment-order-divider" />

            <div className="payment-order-total">
              <span>Total Payable</span>
              <strong>
                ₹{amountToPay.toLocaleString("en-IN")}
              </strong>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}

export default Payment;
