
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [searchTerm, setSearchTerm] = useState("");

  // User management
  const [users, setUsers] = useState([
    { id: 1, name: "Rahul Sharma", email: "rahul@gmail.com", role: "Customer", status: "Active" },
    { id: 2, name: "Priya Verma", email: "priya@gmail.com", role: "Customer", status: "Active" },
    { id: 3, name: "Aman Gupta", email: "aman@gmail.com", role: "Organizer", status: "Active" },
    { id: 4, name: "Sneha Kapoor", email: "sneha@gmail.com", role: "Customer", status: "Inactive" },
    { id: 5, name: "Arjun Mehta", email: "arjun@gmail.com", role: "Organizer", status: "Active" },
  ]);

  // Event management
  const [eventSearch, setEventSearch] = useState("");
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);

  const [events, setEvents] = useState([
    {
      id: 1,
      name: "Live Music Festival 2026",
      category: "Music",
      date: "2026-12-25",
      location: "Marine Drive, Kochi",
    },
    {
      id: 2,
      name: "Tech Innovation Summit",
      category: "Technology",
      date: "2027-01-15",
      location: "New Delhi",
    },
    {
      id: 3,
      name: "Comedy Night Live",
      category: "Entertainment",
      date: "2027-01-20",
      location: "Mumbai",
    },
  ]);

  const [eventForm, setEventForm] = useState({
    name: "",
    category: "",
    date: "",
    location: "",
  });

  useEffect(() => {
    const savedBookings = JSON.parse(
      localStorage.getItem("eventBookings") || "[]"
    );
    setBookings(savedBookings);
  }, []);

  // Dashboard calculations
  const totalRevenue = bookings.reduce(
    (total, booking) => total + Number(booking.grandTotal || 0),
    0
  );

  const stats = [
    { title: "Total Users", value: "125", icon: "👥", color: "blue" },
    { title: "Total Events", value: "24", icon: "🎭", color: "purple" },
    { title: "Total Bookings", value: bookings.length, icon: "🎟️", color: "orange" },
    {
      title: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      icon: "💰",
      color: "green",
    },
  ];

  const menuItems = [
    { name: "Dashboard", icon: "📊" },
    { name: "Users", icon: "👥" },
    { name: "Events", icon: "🎭" },
    { name: "Bookings", icon: "🎟️" },
  ];

  // User functions
  const toggleUserStatus = (userId) => {
    setUsers((previous) =>
      previous.map((user) =>
        user.id === userId
          ? {
              ...user,
              status: user.status === "Active" ? "Inactive" : "Active",
            }
          : user
      )
    );
  };

  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email} ${user.role}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  // Event functions
  const handleEventSubmit = (e) => {
    e.preventDefault();

    if (editingEventId !== null) {
      setEvents((previous) =>
        previous.map((event) =>
          event.id === editingEventId
            ? { ...eventForm, id: editingEventId }
            : event
        )
      );
    } else {
      setEvents((previous) => [
        ...previous,
        { ...eventForm, id: Date.now() },
      ]);
    }

    setEventForm({
      name: "",
      category: "",
      date: "",
      location: "",
    });

    setEditingEventId(null);
    setShowEventForm(false);
  };

  const handleEditEvent = (event) => {
    setEventForm({
      name: event.name,
      category: event.category,
      date: event.date,
      location: event.location,
    });

    setEditingEventId(event.id);
    setShowEventForm(true);
  };

  const handleDeleteEvent = (eventId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (confirmDelete) {
      setEvents((previous) =>
        previous.filter((event) => event.id !== eventId)
      );
    }
  };

  const filteredEvents = events.filter((event) =>
    `${event.name} ${event.category} ${event.location}`
      .toLowerCase()
      .includes(eventSearch.toLowerCase())
  );

  return (
    <div className="admin-dashboard">

      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <span>🎟️</span> Eventora.
        </div>

        <p className="admin-menu-title">MAIN MENU</p>

        <nav className="admin-menu">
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

        <div className="admin-sidebar-bottom">
          <button onClick={() => navigate("/")}>
            🏠 Back to Website
          </button>

          <button onClick={() => navigate("/login")}>
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">

        <header className="admin-header">
          <div>
            <h1>{activeSection}</h1>
            <p>Welcome to the Eventora Admin Panel</p>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Admin</strong>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        {/* DASHBOARD SECTION */}
        {activeSection === "Dashboard" && (
          <>
            <section className="admin-stats">
              {stats.map((stat) => (
                <div className="admin-stat-card" key={stat.title}>
                  <div className={`admin-stat-icon ${stat.color}`}>
                    {stat.icon}
                  </div>
                  <div>
                    <p>{stat.title}</p>
                    <h2>{stat.value}</h2>
                  </div>
                </div>
              ))}
            </section>

            <section className="admin-section">
              <div className="admin-section-heading">
                <div>
                  <h2>Recent Bookings</h2>
                  <p>Latest reservations made on the platform</p>
                </div>

                <button onClick={() => setActiveSection("Bookings")}>
                  View All
                </button>
              </div>

              {bookings.length === 0 ? (
                <div className="admin-empty">
                  <h3>No bookings available</h3>
                  <p>
                    Bookings will appear here once users complete a reservation.
                  </p>
                </div>
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Booking ID</th>
                        <th>Event</th>
                        <th>Seats</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {bookings.slice(-5).reverse().map((booking) => (
                        <tr key={booking.bookingId}>
                          <td>{booking.bookingId}</td>
                          <td>{booking.event?.name || "Event"}</td>
                          <td>{booking.seats?.length || 0}</td>
                          <td>
                            ₹{Number(booking.grandTotal || 0).toLocaleString("en-IN")}
                          </td>
                          <td>
                            <span className="admin-status">Confirmed</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {/* USERS SECTION */}
        {activeSection === "Users" && (
          <section className="admin-section">
            <div className="admin-section-heading">
              <div>
                <h2>User Management</h2>
                <p>View and manage registered platform users.</p>
              </div>

              <span className="admin-user-count">
                {users.length} Users
              </span>
            </div>

            <div className="admin-user-search">
              <input
                type="text"
                placeholder="Search by name, email or role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email Address</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td><strong>{user.name}</strong></td>
                      <td>{user.email}</td>
                      <td>{user.role}</td>
                      <td>
                        <span
                          className={
                            user.status === "Active"
                              ? "admin-status"
                              : "admin-inactive"
                          }
                        >
                          {user.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className={
                            user.status === "Active"
                              ? "admin-deactivate-btn"
                              : "admin-activate-btn"
                          }
                          onClick={() => toggleUserStatus(user.id)}
                        >
                          {user.status === "Active" ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan="5" className="admin-no-users">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* EVENTS SECTION */}
        {activeSection === "Events" && (
          <section className="admin-section">
            <div className="admin-section-heading">
              <div>
                <h2>Event Management</h2>
                <p>Create, update and manage platform events.</p>
              </div>

              <button
                className="admin-add-event-btn"
                onClick={() => {
                  setEventForm({
                    name: "",
                    category: "",
                    date: "",
                    location: "",
                  });
                  setEditingEventId(null);
                  setShowEventForm(true);
                }}
              >
                + Add New Event
              </button>
            </div>

            {showEventForm && (
              <form
                className="admin-event-form"
                onSubmit={handleEventSubmit}
              >
                <h3>
                  {editingEventId !== null ? "Edit Event" : "Add New Event"}
                </h3>

                <div className="admin-event-form-grid">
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
                </div>

                <div className="admin-event-form-actions">
                  <button type="submit" className="admin-save-event-btn">
                    {editingEventId !== null ? "Update Event" : "Save Event"}
                  </button>

                  <button
                    type="button"
                    className="admin-cancel-event-btn"
                    onClick={() => {
                      setShowEventForm(false);
                      setEditingEventId(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="admin-user-search">
              <input
                type="text"
                placeholder="Search events by name, category or location..."
                value={eventSearch}
                onChange={(e) => setEventSearch(e.target.value)}
              />
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Event Name</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Location</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEvents.map((event) => (
                    <tr key={event.id}>
                      <td><strong>{event.name}</strong></td>
                      <td>{event.category}</td>
                      <td>
                        {new Date(event.date + "T00:00:00").toLocaleDateString("en-IN")}
                      </td>
                      <td>{event.location}</td>
                      <td>
                        <div className="admin-event-actions">
                          <button
                            className="admin-edit-event-btn"
                            onClick={() => handleEditEvent(event)}
                          >
                            Edit
                          </button>

                          <button
                            className="admin-delete-event-btn"
                            onClick={() => handleDeleteEvent(event.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredEvents.length === 0 && (
                    <tr>
                      <td colSpan="5" className="admin-no-users">
                        No events found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* BOOKINGS SECTION */}
        {activeSection === "Bookings" && (
          <section className="admin-section">
            <div className="admin-section-heading">
              <div>
                <h2>All Bookings</h2>
                <p>View all event reservations.</p>
              </div>
            </div>

            {bookings.length === 0 ? (
              <div className="admin-empty">
                <p>No bookings found.</p>
              </div>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Event</th>
                      <th>Seats</th>
                      <th>Payment</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.bookingId}>
                        <td>{booking.bookingId}</td>
                        <td>{booking.event?.name || "Event"}</td>
                        <td>{booking.seats?.length || 0}</td>
                        <td>{booking.paymentMethod?.toUpperCase()}</td>
                        <td>
                          ₹{Number(booking.grandTotal || 0).toLocaleString("en-IN")}
                        </td>
                        <td>
                          <span className="admin-status">Confirmed</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

      </main>
    </div>
  );
}

export default AdminDashboard;
