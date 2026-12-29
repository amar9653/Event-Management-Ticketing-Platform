import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./OrganizerDashboard.css";

function OrganizerDashboard() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const initialForm = {
    title: "",
    category: "",
    description: "",
    date: "",
    time: "",
    venue: "",
    city: "",
    ticketPrice: "",
    availableSeats: "",
    image: ""
  };

  const [form, setForm] = useState(initialForm);

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  // FETCH ORGANIZER EVENTS
  const fetchMyEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/events/my-events",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load events");
      }

      setEvents(data.events || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyEvents();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // CREATE OR UPDATE EVENT
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setMessage("");
      setError("");

      const url = editingId
        ? `http://localhost:5000/api/events/${editingId}`
        : "http://localhost:5000/api/events";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...form,
          ticketPrice: Number(form.ticketPrice),
          totalSeats: Number(form.availableSeats)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Event submission failed");
      }

      setMessage(
        editingId
          ? "Event updated successfully!"
          : "Event created successfully! Waiting for admin approval."
      );

      setForm(initialForm);
      setEditingId(null);

      await fetchMyEvents();

    } catch (err) {
      setError(err.message);
    }
  };

  // EDIT EVENT
  const handleEdit = (event) => {
    setEditingId(event._id);

    setForm({
      title: event.title || "",
      category: event.category || "",
      description: event.description || "",
      date: event.date ? event.date.slice(0, 10) : "",
      time: event.time || "",
      venue: event.venue || "",
      city: event.city || "",
      ticketPrice: event.ticketPrice ?? "",
      availableSeats: event.totalSeats ?? event.availableSeats ?? "",
      image: event.image || ""
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // DELETE EVENT
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/events/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setMessage("Event deleted successfully!");

      await fetchMyEvents();

    } catch (err) {
      setError(err.message);
    }
  };

  // CANCEL EDIT
  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setMessage("");
    setError("");
  };

  return (
    <div className="organizer-dashboard">

      {/* HEADER */}
      <div className="organizer-header">

        <div>
          <h1>
            Organizer <span>Dashboard</span>
          </h1>

          <p>
            Create and manage your events with Eventora.
          </p>
        </div>

        <button
          type="button"
          className="organizer-logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>

      </div>

      {/* EVENT FORM */}
      <div className="organizer-form-section">

        <h2>
          {editingId ? "Edit Event" : "Create New Event"}
        </h2>

        {message && (
          <p className="organizer-success">{message}</p>
        )}

        {error && (
          <p className="organizer-error">{error}</p>
        )}

        <form onSubmit={handleSubmit}>

          <div className="organizer-form-grid">

            <input
              type="text"
              name="title"
              placeholder="Event Title"
              value={form.title}
              onChange={handleChange}
              required
            />

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>
              <option value="Music">Music</option>
              <option value="Technology">Technology</option>
              <option value="Sports">Sports</option>
              <option value="Business">Business</option>
              <option value="Education">Education</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Other">Other</option>
            </select>

            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="time"
              placeholder="Event Time (e.g. 06:00 PM)"
              value={form.time}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="venue"
              placeholder="Venue"
              value={form.venue}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="city"
              placeholder="City"
              value={form.city}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="ticketPrice"
              placeholder="Ticket Price"
              min="0"
              value={form.ticketPrice}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="availableSeats"
              placeholder="Available Seats"
              min="1"
              value={form.availableSeats}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="image"
              placeholder="Event Image URL (optional)"
              value={form.image}
              onChange={handleChange}
            />

          </div>

          <textarea
            name="description"
            placeholder="Event Description"
            value={form.description}
            onChange={handleChange}
            rows="4"
            required
          />

          <div className="organizer-form-actions">

            <button type="submit">
              {editingId ? "Update Event" : "Create Event"}
            </button>

            {editingId && (
              <button
                type="button"
                className="organizer-cancel-btn"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}

          </div>

        </form>

      </div>

      {/* MY EVENTS */}
      <div className="organizer-events-section">

        <h2>My Events</h2>

        {loading && <p>Loading your events...</p>}

        {!loading && !error && events.length === 0 && (
          <div className="organizer-empty">
            <h3>No Events Yet</h3>
            <p>
              Create your first event using the form above.
            </p>
          </div>
        )}

        <div className="organizer-events-grid">

          {events.map((event) => (
            <div
              className="organizer-event-card"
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
                <strong>Time:</strong> {event.time}
              </p>

              <p>
                <strong>Ticket Price:</strong> ₹{event.ticketPrice}
              </p>

              <p>
                <strong>Available Seats:</strong> {event.availableSeats}
              </p>

              <span className={`organizer-status ${event.status}`}>
                {event.status}
              </span>

              <div className="organizer-event-actions">

                <button
                  type="button"
                  onClick={() => handleEdit(event)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="organizer-delete-btn"
                  onClick={() => handleDelete(event._id)}
                >
                  Delete
                </button>

              </div>

            </div>
          ))}

        </div>

      </div>

    </div>
  );
}

export default OrganizerDashboard;