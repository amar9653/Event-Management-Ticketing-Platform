
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/UserDashboard.css";

function UserDashboard() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const savedBookings = JSON.parse(
      localStorage.getItem("eventBookings") || "[]"
    );
    setBookings(savedBookings);
  }, []);

  const upcomingBookings = bookings.filter((booking) => {
    const eventDate = new Date(booking.event?.date);
    return !isNaN(eventDate) && eventDate >= new Date();
  });

  const totalSpent = bookings.reduce(
    (total, booking) => total + Number(booking.grandTotal || 0),
    0
  );

  return (
    <div className="user-dashboard">
      <div className="dashboard-welcome">
        <div>
          <span>USER DASHBOARD</span>
          <h1>Welcome Back! 👋</h1>
          <p>Manage your events and bookings all in one place.</p>
        </div>
        <button onClick={() => navigate("/events")}>
          Explore Events
        </button>
      </div>

      <div className="dashboard-stats">
        <div className="dashboard-stat-card">
          <div className="stat-icon">🎟️</div>
          <div>
            <h3>{bookings.length}</h3>
            <p>Total Bookings</p>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-icon">📅</div>
          <div>
            <h3>{upcomingBookings.length}</h3>
            <p>Upcoming Events</p>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-icon">💰</div>
          <div>
            <h3>₹{totalSpent.toLocaleString("en-IN")}</h3>
            <p>Total Spent</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section-heading">
          <div>
            <h2>Recent Bookings</h2>
            <p>Your latest event reservations</p>
          </div>
          <button onClick={() => navigate("/my-bookings")}>
            View All
          </button>
        </div>

        {bookings.length === 0 ? (
          <div className="dashboard-empty">
            <div>🎫</div>
            <h3>No bookings yet</h3>
            <p>Start exploring events and book your first ticket!</p>
            <button onClick={() => navigate("/events")}>
              Explore Events
            </button>
          </div>
        ) : (
          <div className="dashboard-bookings">
            {bookings.slice(-3).reverse().map((booking) => (
              <div className="dashboard-booking-card" key={booking.bookingId}>
                <div className="dashboard-booking-info">
                  <span className="dashboard-confirmed">Confirmed</span>
                  <h3>{booking.event?.name || "Event Booking"}</h3>
                  <p>{booking.event?.location || "Location not available"}</p>
                  <small>Booking ID: {booking.bookingId}</small>
                </div>

                <div className="dashboard-booking-amount">
                  <strong>
                    ₹{Number(booking.grandTotal || 0).toLocaleString("en-IN")}
                  </strong>
                  <span>{booking.seats?.length || 0} seat(s)</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="dashboard-quick-links">
        <h2>Quick Actions</h2>
        <div className="quick-link-grid">
          <button onClick={() => navigate("/my-bookings")}>
            🎟️ My Bookings
          </button>
          <button onClick={() => navigate("/events")}>
            🔍 Discover Events
          </button>
          <button onClick={() => navigate("/login")}>
            👤 My Account
          </button>
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;
