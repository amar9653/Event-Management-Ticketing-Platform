
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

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

const API_URL = "http://localhost:5000/api";

const loadRazorpay = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () =>
      reject(new Error("Unable to load Razorpay Checkout"));

    document.body.appendChild(script);
  });

function BookingSummaryPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const bookingData = location.state || {};

  const event = bookingData.event || {
    name: "Event",
    image: "/images/music-event.jpg",
    date: "",
    time: "",
    location: "",
    category: "",
    type: "Event",
  };

  // Safely read ticket information
  const tickets = Array.isArray(bookingData.tickets)
    ? bookingData.tickets
    : [];

  const ticketTotal = tickets.reduce((total, ticket) => {
    const price = Number(ticket.price) || 0;
    const quantity = Number(ticket.quantity) || 0;

    return total + price * quantity;
  }, 0);

  const [processing, setProcessing] = useState(false);
  const [bookingId, setBookingId] = useState(null);
  const [error, setError] = useState("");
  const [paymentMessage, setPaymentMessage] = useState("");

  const eventDate = new Date(event.date);

  const month = Number.isNaN(eventDate.getTime())
    ? ""
    : eventDate.toLocaleString("en-US", {
        month: "short",
      }).toUpperCase();

  const day = Number.isNaN(eventDate.getTime())
    ? ""
    : eventDate.getDate();

  const getToken = () =>
    localStorage.getItem("eventoraToken") ||
    sessionStorage.getItem("eventoraToken");

  const apiRequest = async (url, options) => {
    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  };

  const handlePayment = async () => {
    if (processing) return;

    const token = getToken();

    if (!token) {
      navigate("/login", {
        state: {
          from: "/booking-summary",
          bookingData,
        },
      });
      return;
    }

    if (
      !bookingData.eventId ||
      !bookingData.ticketType ||
      !Array.isArray(bookingData.seatIds) ||
      bookingData.seatIds.length === 0
    ) {
      setError("Booking details missing. Please select seats again.");
      return;
    }

    try {
      setProcessing(true);
      setError("");
      setPaymentMessage("");

      let currentBookingId = bookingId;

      // Create booking
      if (!currentBookingId) {
        const bookingResult = await apiRequest(
          `${API_URL}/bookings`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              eventId: bookingData.eventId,
              ticketType: bookingData.ticketType,
              seatIds: bookingData.seatIds,
            }),
          }
        );

        currentBookingId = bookingResult.booking.id;
        setBookingId(currentBookingId);
      }

      // Create Razorpay order
      const orderResult = await apiRequest(
        `${API_URL}/payments/create-order`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            bookingId: currentBookingId,
          }),
        }
      );

      await loadRazorpay();

      const options = {
        key: orderResult.keyId,
        amount: orderResult.order.amount,
        currency: orderResult.order.currency,
        name: "Eventora",
        description: `Tickets for ${event.name}`,
        order_id: orderResult.order.id,

       handler: async function (response) {
  try {
    setProcessing(true);
    setError("");
    setPaymentMessage("Verifying your payment...");

    const verificationResult = await apiRequest(
      `${API_URL}/payments/verify-payment`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookingId: currentBookingId,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        }),
      }
    );

    setPaymentMessage(
      verificationResult.message ||
      "Payment verified and booking confirmed successfully!"
    );

  } catch (err) {
    setError(
      `${err.message}. If money was deducted, please contact support with your payment ID.`
    );
  } finally {
    setProcessing(false);
  }
},

        modal: {
          ondismiss: function () {
            setPaymentMessage(
              "Payment window closed. Your booking is still pending."
            );
          },
        },

        theme: {
          color: "#6c4cff",
        },
      };

      const checkout = new window.Razorpay(options);

      checkout.on("payment.failed", function (response) {
        setError(
          response.error?.description || "Payment failed. Please try again."
        );
      });

      checkout.open();

    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="booking-summary-page">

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

      <main className="booking-container">

        <section className="booking-event-card">
          <div className="booking-event-image">
            <img src={event.image} alt={event.name} />
          </div>

          <div className="booking-event-info">
            <h3>{event.name}</h3>

            <p>
              <Clock size={14} />
              {event.date} · {event.time}
            </p>

            <p>
              <MapPin size={14} />
              {event.location}
            </p>

            <div className="event-tags">
              <span>{event.category}</span>
              <span>{event.type}</span>
            </div>
          </div>

          <div className="booking-date">
            <span>{month}</span>
            <strong>{day}</strong>
          </div>
        </section>

        <section className="booking-details-grid">

          <div className="booking-left-column">

            <div className="price-breakdown-card">
              <h3>
                <Ticket size={20} />
                Price Breakdown
              </h3>

              {tickets.length > 0 ? (
                tickets.map((ticket, index) => {
                  const price = Number(ticket.price) || 0;
                  const quantity = Number(ticket.quantity) || 0;

                  return (
                    <div
                      className="price-row"
                      key={ticket.id || index}
                    >
                      <span>
                        {ticket.name || "Ticket"} × {quantity}
                      </span>

                      <strong>
                        ₹{(price * quantity).toLocaleString("en-IN")}
                      </strong>
                    </div>
                  );
                })
              ) : (
                <p>No ticket details found. Please select seats again.</p>
              )}

              <div className="price-total-row">
                <strong>Total Amount</strong>
                <strong>
                  ₹{ticketTotal.toLocaleString("en-IN")}
                </strong>
              </div>
            </div>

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

          <div className="booking-payment-card">
            <div className="payment-logo">
              <Ticket size={30} />
            </div>

            <h3>Total Amount</h3>

            <h1>
              ₹{ticketTotal.toLocaleString("en-IN")}
            </h1>

            <button
              type="button"
              onClick={handlePayment}
              disabled={processing || ticketTotal <= 0}
            >
              {processing ? "Please wait..." : "Proceed to Payment"}
              <ArrowRight size={18} />
            </button>

            {error && (
              <p className="seat-error">{error}</p>
            )}

            {paymentMessage && (
              <p>{paymentMessage}</p>
            )}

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
