
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/OrganizerDashboard.css";

function OrganizerDashboard() {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("Dashboard");

  const [events, setEvents] = useState([
    {
      id: 1,
      name: "Live Music Festival 2026",
      category: "Music",
      date: "2026-12-25",
      location: "Marine Drive, Kochi",
      ticketsSold: 120,
      revenue: 59880,
      status: "Published",
    },
    {
      id: 2,
      name: "Tech Innovation Summit",
      category: "Technology",
      date: "2027-01-15",
      location: "New Delhi",
      ticketsSold: 85,
      revenue: 127415,
      status: "Published",
    },
    {
      id: 3,
      name: "Comedy Night Live",
      category: "Entertainment",
      date: "2027-01-20",
      location: "Mumbai",
      ticketsSold: 60,
      revenue: 29940,
      status: "Draft",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);

  const [eventForm, setEventForm] = useState({
    name: "",
    category: "",
    date: "",
    location: "",
    status: "Draft",
  });

  const totalTicketsSold = events.reduce(
    (total, event) => total + event.ticketsSold,
    0
  );

  const totalRevenue = events.reduce(
    (total, event) => total + event.revenue,
    0
  );

  const publishedEvents = events.filter(
    (event) => event.status === "Published"
  ).length;

  const stats = [
    {
      title: "Total Events",
      value: events.length,
      icon: "🎭",
      color: "purple",
    },
    {
      title: "Published Events",
      value: publishedEvents,
      icon: "📅",
      color: "blue",
    },
    {
      title: "Tickets Sold",
      value: totalTicketsSold.toLocaleString("en-IN"),
      icon: "🎟️",
      color: "orange",
    },
    {
      title: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      icon: "💰",
      color: "green",
    },
  ];

  const menuItems = [
    { name: "Dashboard", icon: "📊" },
    { name: "My Events", icon: "🎭" },
    { name: "Bookings", icon: "🎟️" },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingEventId !== null) {
      setEvents((previous) =>
        previous.map((event) =>
          event.id === editingEventId
            ? {
                ...event,
                ...eventForm,
              }
            : event
        )
      );
    } else {
      setEvents((previous) => [
        ...previous,
        {
          ...eventForm,
          id: Date.now(),
          ticketsSold: 0,
          revenue: 0,
        },
      ]);
    }

    resetForm();
  };

  const resetForm = () => {
    setEventForm({
      name: "",
      category: "",
      date: "",
      location: "",
      status: "Draft",
    });

    setEditingEventId(null);
    setShowForm(false);
  };

  const handleEdit = (event) => {
    setEventForm({
      name: event.name,
      category: event.category,
      date: event.date,
      location: event.location,
      status: event.status,
    });

    setEditingEventId(event.id);
    setShowForm(true);
  };

  const handleDelete = (eventId) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      setEvents((previous) =>
        previous.filter((event) => event.id !== eventId)
      );
    }
  };

  return (
    <div className="organizer-dashboard">

      <aside className="organizer-sidebar">
        <div className="organizer-logo">
          🎟️ Eventora.
        </div>

        <p className="organizer-menu-title">ORGANIZER MENU</p>

        <nav className="organizer-menu">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={activeSection === item.name ? "active" : ""}
              onClick={() => setActiveSection(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="organizer-sidebar-bottom">
          <button onClick={() => navigate("/")}>
            🏠 Back to Website
          </button>

          <button onClick={() => navigate("/login")}>
            🚪 Logout
          </button>
        </div>
      </aside>

      <main className="organizer-main">

        <header className="organizer-header">
          <div>
            <h1>{activeSection}</h1>
            <p>Welcome to your Eventora Organizer Panel</p>
          </div>

          <div className="organizer-profile">
            <div className="organizer-avatar">O</div>
            <div>
              <strong>Organizer</strong>
              <span>Event Manager</span>
            </div>
          </div>
        </header>

        {/* Dashboard */}
        {activeSection === "Dashboard" && (
          <>
            <section className="organizer-welcome">
              <div>
                <h2>Manage Your Events!</h2>
                <p>
                  Track your events, ticket sales and earnings
                  from one place.
                </p>
              </div>

              <button
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                  setActiveSection("My Events");
                }}
              >
                + Create Event
              </button>
            </section>

            <section className="organizer-stats">
              {stats.map((stat) => (
                <div className="organizer-stat-card" key={stat.title}>
                  <div className={`organizer-stat-icon ${stat.color}`}>
                    {stat.icon}
                  </div>

                  <div>
                    <p>{stat.title}</p>
                    <h2>{stat.value}</h2>
                  </div>
                </div>
              ))}
            </section>

            <section className="organizer-section">
              <div className="organizer-section-heading">
                <div>
                  <h2>Recent Events</h2>
                  <p>Overview of your latest events</p>
                </div>

                <button onClick={() => setActiveSection("My Events")}>
                  View All
                </button>
              </div>

              <div className="organizer-event-list">
                {events.slice(0, 3).map((event) => (
                  <div className="organizer-event-row" key={event.id}>
                    <div>
                      <h3>{event.name}</h3>
                      <p>{event.category} • {event.location}</p>
                    </div>

                    <span className={`organizer-status ${event.status.toLowerCase()}`}>
                      {event.status}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* My Events */}
        {activeSection === "My Events" && (
          <section className="organizer-section">
            <div className="organizer-section-heading">
              <div>
                <h2>My Events</h2>
                <p>Create and manage your events here.</p>
              </div>

              <button
                className="organizer-primary-btn"
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
              >
                + Create Event
              </button>
            </div>

            {showForm && (
              <form className="organizer-form" onSubmit={handleSubmit}>
                <h3>
                  {editingEventId !== null ? "Edit Event" : "Create New Event"}
                </h3>

                <div className="organizer-form-grid">
                  <input
                    type="text"
                    placeholder="Event Name"
                    value={eventForm.name}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, name: e.target.value })
                    }
                    required
                  />

                  <select
                    value={eventForm.category}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, category: e.target.value })
                    }
                    required
                  >
                    <option value="">Select Category</option>
                    <option value="Music">Music</option>
                    <option value="Technology">Technology</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Sports">Sports</option>
                    <option value="Education">Education</option>
                    <option value="Other">Other</option>
                  </select>

                  <input
                    type="date"
                    value={eventForm.date}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, date: e.target.value })
                    }
                    required
                  />

                  <input
                    type="text"
                    placeholder="Event Location"
                    value={eventForm.location}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, location: e.target.value })
                    }
                    required
                  />

                  <select
                    value={eventForm.status}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, status: e.target.value })
                    }
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                  </select>
                </div>

                <div className="organizer-form-actions">
                  <button type="submit" className="organizer-primary-btn">
                    {editingEventId !== null ? "Update Event" : "Save Event"}
                  </button>

                  <button
                    type="button"
                    className="organizer-cancel-btn"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="organizer-table-wrapper">
              <table className="organizer-table">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Tickets Sold</th>
                    <th>Revenue</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {events.map((event) => (
                    <tr key={event.id}>
                      <td><strong>{event.name}</strong></td>
                      <td>{event.category}</td>
                      <td>
                        {new Date(event.date + "T00:00:00").toLocaleDateString("en-IN")}
                      </td>
                      <td>{event.ticketsSold}</td>
                      <td>₹{event.revenue.toLocaleString("en-IN")}</td>
                      <td>
                        <span className={`organizer-status ${event.status.toLowerCase()}`}>
                          {event.status}
                        </span>
                      </td>
                      <td>
                        <div className="organizer-actions">
                          <button
                            className="organizer-edit-btn"
                            onClick={() => handleEdit(event)}
                          >
                            Edit
                          </button>

                          <button
                            className="organizer-delete-btn"
                            onClick={() => handleDelete(event.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {events.length === 0 && (
                    <tr>
                      <td colSpan="7" className="organizer-empty">
                        No events created yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Bookings */}
        {activeSection === "Bookings" && (
          <section className="organizer-section">
            <div className="organizer-section-heading">
              <div>
                <h2>Attendee Bookings</h2>
                <p>View ticket sales and event booking details.</p>
              </div>
            </div>

            <div className="organizer-table-wrapper">
              <table className="organizer-table">
                <thead>
                  <tr>
                    <th>Event Name</th>
                    <th>Tickets Sold</th>
                    <th>Revenue</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {events.map((event) => (
                    <tr key={event.id}>
                      <td>{event.name}</td>
                      <td>{event.ticketsSold}</td>
                      <td>₹{event.revenue.toLocaleString("en-IN")}</td>
                      <td>
                        <span className={`organizer-status ${event.status.toLowerCase()}`}>
                          {event.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

      </main>
    </div>
  );
}

export default OrganizerDashboard;
