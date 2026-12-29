import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Ticket,
  CalendarDays,
  Search,
  ArrowRight,
  LogOut,
  XCircle,
} from "lucide-react";

import "./AttendeeDashboard.css";

function AttendeeDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(true);
  const [bookingError, setBookingError] = useState("");
  const [cancelingBookingId, setCancelingBookingId] = useState(null);

  const getToken = () =>
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  // Fetch Profile and Bookings
  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = getToken();

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const profileResponse = await fetch(
          "http://localhost:5000/api/auth/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const profileData = await profileResponse.json();

        if (!profileResponse.ok || !profileData.success) {
          throw new Error("Session expired. Please login again.");
        }

        if (profileData.user.role !== "attendee") {
          throw new Error("Access denied. Attendee account required.");
        }

        setUser(profileData.user);
        setLoading(false);

        // Fetch Bookings
        try {
          const bookingResponse = await fetch(
            "http://localhost:5000/api/bookings/my-bookings",
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          const bookingData = await bookingResponse.json();

          if (!bookingResponse.ok || !bookingData.success) {
            throw new Error("Unable to fetch bookings.");
          }

          setBookings(bookingData.bookings || []);
        } catch (error) {
          setBookingError(error.message);
        } finally {
          setBookingLoading(false);
        }

      } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");

        alert(error.message);
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  // Cancel Booking
  const handleCancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancelingBookingId(bookingId);

      const token = getToken();

      const response = await fetch(
        `http://localhost:5000/api/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Booking cancellation failed.");
      }

      // Update booking status without refreshing page
      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking._id === bookingId
            ? {
                ...booking,
                bookingStatus: "cancelled",
              }
            : booking
        )
      );

      alert("Booking cancelled successfully!");

    } catch (error) {
      alert(error.message);
    } finally {
      setCancelingBookingId(null);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    navigate("/login");
  };

  if (loading) {
    return (
      <h3 className="text-center mt-5">
        Loading Dashboard...
      </h3>
    );
  }

  if (!user) return null;

  return (
    <div className="attendee-dashboard">
      <div className="container py-5">

        {/* Welcome Section */}
        <div className="dashboard-welcome mb-4">

          <div>
            <span className="dashboard-label">
              ATTENDEE PORTAL
            </span>

            <h1>Welcome, {user.name}!</h1>

            <p>
              Manage your profile and explore exciting events.
            </p>
          </div>

          <div className="welcome-actions">

            <button
              className="logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={18} />
              Logout
            </button>

            <div className="welcome-icon">
              <Ticket size={45} />
            </div>

          </div>
        </div>

        <div className="row g-4">

          {/* My Profile */}
          <div className="col-lg-5">

            <div className="dashboard-card profile-card h-100">

              <div className="card-heading">
                <div className="card-icon">
                  <User size={23} />
                </div>

                <h4>My Profile</h4>
              </div>

              <div className="profile-details">

                <div className="profile-item">
                  <span>Name</span>
                  <strong>{user.name}</strong>
                </div>

                <div className="profile-item">
                  <span>Email Address</span>
                  <strong>{user.email}</strong>
                </div>

                <div className="profile-item">
                  <span>Account Type</span>
                  <strong>{user.role}</strong>
                </div>

              </div>
            </div>
          </div>

          {/* My Bookings */}
          <div className="col-lg-7">

            <div className="dashboard-card h-100">

              <div className="card-heading">
                <div className="card-icon">
                  <CalendarDays size={23} />
                </div>

                <h4>My Bookings</h4>
              </div>

              {bookingLoading ? (
                <div className="empty-bookings">
                  <p>Loading your bookings...</p>
                </div>
              ) : bookingError ? (
                <div className="empty-bookings">
                  <p>{bookingError}</p>
                </div>
              ) : bookings.length === 0 ? (
                <div className="empty-bookings">
                  <Ticket size={45} />

                  <h5>No Bookings Yet</h5>

                  <p>
                    You haven't booked any events yet.
                    Explore events and book your tickets!
                  </p>

                  <Link
                    to="/events"
                    className="btn dashboard-btn"
                  >
                    Explore Events
                    <ArrowRight size={17} />
                  </Link>
                </div>
              ) : (
                <div className="bookings-list">

                  {bookings.map((booking) => (
                    <div
                      className="booking-item"
                      key={booking._id}
                    >
                      <h5>
                        {booking.event?.title || "Event Unavailable"}
                      </h5>

                      <p>
                        <strong>Booking ID:</strong>{" "}
                        {booking.bookingReference}
                      </p>

                      <p>
                        <strong>Tickets:</strong>{" "}
                        {booking.numberOfTickets}
                      </p>

                      <p>
                        <strong>Total Amount:</strong>{" "}
                        ₹{booking.totalAmount}
                      </p>

                      <p>
                        <strong>Event Date:</strong>{" "}
                        {booking.event?.date
                          ? new Date(booking.event.date).toLocaleDateString("en-IN")
                          : "Not available"}
                      </p>

                      <p>
                        <strong>Booking Status:</strong>{" "}
                        {booking.bookingStatus}
                      </p>

                      <p>
                        <strong>Payment Status:</strong>{" "}
                        {booking.paymentStatus}
                      </p>

                      {booking.bookingStatus === "confirmed" &&
                        booking.paymentStatus === "pending" && (
                          <button
                            className="btn btn-danger mt-2"
                            onClick={() =>
                              handleCancelBooking(booking._id)
                            }
                            disabled={cancelingBookingId === booking._id}
                          >
                            <XCircle size={17} className="me-1" />

                            {cancelingBookingId === booking._id
                              ? "Cancelling..."
                              : "Cancel Booking"}
                          </button>
                        )}

                      {booking.bookingStatus === "cancelled" && (
                        <p className="text-danger mt-2">
                          This booking has been cancelled.
                        </p>
                      )}

                    </div>
                  ))}

                </div>
              )}

            </div>
          </div>

          {/* Explore Events */}
          <div className="col-12">

            <div className="explore-card">

              <div>
                <h3>Discover Amazing Events!</h3>

                <p>
                  Find exciting events and create unforgettable memories.
                </p>
              </div>

              <Link
                to="/events"
                className="btn explore-btn"
              >
                <Search size={18} />
                Browse Events
              </Link>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default AttendeeDashboard;