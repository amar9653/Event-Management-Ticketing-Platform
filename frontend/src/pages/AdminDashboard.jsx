import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  const fetchPendingEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/events/pending",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch events");
      }

      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/events/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      alert(`Event ${status} successfully!`);
      fetchPendingEvents();

    } catch (err) {
      alert(err.message);
    }
  };

  useEffect(() => {
    fetchPendingEvents();
  }, []);

  return (
    <div className="admin-dashboard">

      <div className="admin-header">
        <div>
          <h1>
            Admin <span>Dashboard</span>
          </h1>

          <p>
            Manage events and review organizer submissions.
          </p>
        </div>

        <button
          className="admin-logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

      <h2 className="admin-section-title">
        Pending Events
      </h2>

      {loading && (
        <p className="admin-loading">
          Loading events...
        </p>
      )}

      {error && (
        <p className="admin-error">
          {error}
        </p>
      )}

      {!loading && !error && events.length === 0 && (
        <div className="admin-empty">
          <h3>No Pending Events</h3>
          <p>
            New organizer event submissions will appear here.
          </p>
        </div>
      )}

      {!loading && !error && events.length > 0 && (
        <div className="admin-events-grid">

          {events.map((event) => (
            <div
              className="admin-event-card"
              key={event._id}
            >

              <h3>{event.title}</h3>

              <p>
                <strong>Category:</strong> {event.category}
              </p>

              <p>
                <strong>City:</strong> {event.city}
              </p>

              <p>
                <strong>Venue:</strong> {event.venue}
              </p>

              <p>
                <strong>Date:</strong>{" "}
                {new Date(event.date).toLocaleDateString("en-IN")}
              </p>

              <p>
                <strong>Ticket Price:</strong> ₹{event.ticketPrice}
              </p>

              <p>
                <strong>Available Seats:</strong> {event.availableSeats}
              </p>

              <span className="admin-status">
                {event.status}
              </span>

              <div className="admin-actions">

                <button
                  className="admin-approve-btn"
                  onClick={() =>
                    updateStatus(event._id, "approved")
                  }
                >
                  Approve
                </button>

                <button
                  className="admin-reject-btn"
                  onClick={() =>
                    updateStatus(event._id, "rejected")
                  }
                >
                  Reject
                </button>

              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default AdminDashboard;