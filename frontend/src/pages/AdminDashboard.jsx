
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  CheckCircle,
  Clock,
  XCircle,
  LogOut,
  RefreshCw,
  MapPin,
  Users,
  IndianRupee
} from "lucide-react";

import "../styles/AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const token =
    localStorage.getItem("eventoraToken") ||
    sessionStorage.getItem("eventoraToken");

  const getEvents = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        `http://localhost:5000/api/events/admin/all?status=${filter}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        throw new Error(data.message || "Admin access denied. Please login again.");
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load events");
      }

      setEvents(data.events || []);
    } catch (err) {
      setError(err.message || "Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getEvents();
  }, [filter]);

  const updateEventStatus = async (eventId, status) => {
    const action = status === "approved" ? "approve" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this event?`)) {
      return;
    }

    try {
      setUpdatingId(eventId);
      setError("");

      const response = await fetch(
        `http://localhost:5000/api/events/${eventId}/status`,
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

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update event status");
      }

      await getEvents();
      alert(`Event ${status} successfully!`);
    } catch (err) {
      setError(err.message || "Status update failed.");
    } finally {
      setUpdatingId(null);
    }
  };

  const logout = () => {
    localStorage.removeItem("eventoraToken");
    localStorage.removeItem("eventoraUser");
    sessionStorage.removeItem("eventoraToken");
    sessionStorage.removeItem("eventoraUser");

    navigate("/login");
  };

  const counts = {
    all: events.length,
    pending: events.filter(event => event.status === "pending").length,
    approved: events.filter(event => event.status === "approved").length,
    rejected: events.filter(event => event.status === "rejected").length
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="admin-dashboard">

      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span>◆</span> Eventora
        </div>

        <div className="admin-menu active">
          <LayoutDashboard size={19} />
          Dashboard
        </div>

        <div className="admin-menu">
          <CalendarDays size={19} />
          Manage Events
        </div>

        <div className="admin-sidebar-bottom">
          <button onClick={logout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">

        <header className="admin-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage and monitor all events on Eventora.</p>
          </div>

          <button
            className="admin-refresh"
            onClick={getEvents}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </header>

        <section className="admin-stats">

          <div className="admin-stat-card">
            <div className="stat-icon purple">
              <CalendarDays />
            </div>
            <div>
              <p>Events</p>
              <h2>{counts.all}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon orange">
              <Clock />
            </div>
            <div>
              <p>Pending</p>
              <h2>{counts.pending}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon green">
              <CheckCircle />
            </div>
            <div>
              <p>Approved</p>
              <h2>{counts.approved}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon red">
              <XCircle />
            </div>
            <div>
              <p>Rejected</p>
              <h2>{counts.rejected}</h2>
            </div>
          </div>

        </section>

        <section className="admin-events-section">

          <div className="admin-section-heading">
            <div>
              <h2>Manage Events</h2>
              <p>Review, approve or reject submitted events.</p>
            </div>
          </div>

          <div className="admin-filters">
            {["all", "pending", "approved", "rejected"].map(status => (
              <button
                key={status}
                className={filter === status ? "selected" : ""}
                onClick={() => setFilter(status)}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>

          {error && (
            <div className="admin-error">
              {error}
            </div>
          )}

          {loading ? (
            <div className="admin-loading">
              <RefreshCw className="admin-spinner" />
              Loading events...
            </div>
          ) : events.length === 0 ? (
            <div className="admin-empty">
              <CalendarDays size={40} />
              <h3>No events found</h3>
              <p>There are no events in this category.</p>
            </div>
          ) : (

            <div className="admin-event-list">

              {events.map(event => (
                <article className="admin-event-card" key={event._id}>

                  <div className="admin-event-top">
                    <div>
                      <h3>{event.title}</h3>
                      <span className={`event-status ${event.status}`}>
                        {event.status}
                      </span>
                    </div>
                  </div>

                  <p className="admin-event-description">
                    {event.description || "No description available."}
                  </p>

                  <div className="admin-event-details">

                    <span>
                      <CalendarDays size={15} />
                      {formatDate(event.date)}
                    </span>

                    <span>
                      <MapPin size={15} />
                      {event.venue || "Venue not specified"}, {event.city || ""}
                    </span>

                    <span>
                      <IndianRupee size={15} />
                      {event.ticketPrice ?? 0}
                    </span>

                    <span>
                      <Users size={15} />
                      {event.availableSeats ?? 0} / {event.totalSeats ?? 0} seats
                    </span>

                  </div>

                  <div className="admin-organizer">
                    <strong>Organizer:</strong>{" "}
                    {event.organizer?.name || "Unknown"}
                    {" · "}
                    {event.organizer?.email || "No email"}
                  </div>

                  {event.status === "pending" && (
                    <div className="admin-event-actions">

                      <button
                        className="approve-btn"
                        disabled={updatingId === event._id}
                        onClick={() =>
                          updateEventStatus(event._id, "approved")
                        }
                      >
                        <CheckCircle size={16} />
                        {updatingId === event._id ? "Updating..." : "Approve"}
                      </button>

                      <button
                        className="reject-btn"
                        disabled={updatingId === event._id}
                        onClick={() =>
                          updateEventStatus(event._id, "rejected")
                        }
                      >
                        <XCircle size={16} />
                        Reject
                      </button>

                    </div>
                  )}

                </article>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
