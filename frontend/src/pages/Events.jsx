
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  MapPin,
  CalendarDays,
  Heart,
  SlidersHorizontal,
  Clock
} from "lucide-react";

import "./Events.css";

import CTASection from "../components/CTASection";
import Footer from "../components/Footer";

// Sample Events Data
const eventsData = [
  {
    id: 1,
    title: "Live Music Festival",
    category: "Music",
    date: "Dec 20, 2026",
    time: "6:00 PM - 10:00 PM",
    location: "Pune",
    price: 499,
    image: "/images/music-event.jpg"
  },
  {
    id: 2,
    title: "Taste of Kerala Food Carnival",
    category: "Food",
    date: "Dec 22, 2026",
    time: "11:00 AM - 9:00 PM",
    location: "Mumbai",
    price: 299,
    image: "/images/comedy-event.jpg"
  },
  {
    id: 3,
    title: "Tech Innovators Summit",
    category: "Technology",
    date: "Dec 25, 2026",
    time: "10:00 AM - 5:00 PM",
    location: "Pune",
    price: 1499,
    image: "/images/art-event.jpg"
  },
  {
    id: 4,
    title: "Dance Fusion Live",
    category: "Dance",
    date: "Dec 28, 2026",
    time: "7:00 PM - 10:00 PM",
    location: "Nashik",
    price: 699,
    image: "/images/sports-event.jpg"
  }
];

function Events() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("All");
  const [maxPrice, setMaxPrice] = useState("All");
  const [sortBy, setSortBy] = useState("Popular");
  const [favorites, setFavorites] = useState([]);

  // Filter Events
  const filteredEvents = eventsData
    .filter((event) => {
      const matchesSearch =
        event.title.toLowerCase().includes(search.toLowerCase()) ||
        event.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || event.category === category;

      const matchesLocation =
        location === "All" || event.location === location;

      const matchesPrice =
        maxPrice === "All" || event.price <= Number(maxPrice);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesLocation &&
        matchesPrice
      );
    })
    .sort((a, b) => {
      if (sortBy === "Price: Low to High") {
        return a.price - b.price;
      }

      if (sortBy === "Price: High to Low") {
        return b.price - a.price;
      }

      if (sortBy === "Upcoming") {
        return new Date(a.date) - new Date(b.date);
      }

      return a.id - b.id;
    });

  // Favourite Button
  const toggleFavorite = (id) => {
    setFavorites((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  // Clear Filters
  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setLocation("All");
    setMaxPrice("All");
    setSortBy("Popular");
  };

  return (
    <>
      <main className="events-page">

        {/* =========================
            EVENTS HERO SECTION
        ========================== */}

        <section className="events-hero">
          <div className="events-hero-content">

            <span className="events-badge">
              Explore Events
            </span>

            <h1>
              Explore Amazing
              <br />
              <span>Events</span> Around You
            </h1>

            <p>
              Concerts, festivals, exhibitions and more – all in one place.
            </p>

            {/* Search Bar */}
            <div className="events-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search events..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search events"
              />

              <button type="button" aria-label="Search events">
                <Search size={17} />
              </button>
            </div>

          </div>
        </section>

        {/* =========================
            EVENTS CONTENT
        ========================== */}

        <section className="events-content">

          {/* Filter Bar */}
          <div className="events-filter-bar">

            {/* Category */}
            <div className="filter-item">
              <SlidersHorizontal size={15} />

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="All">Category</option>
                <option value="Music">Music</option>
                <option value="Food">Food</option>
                <option value="Technology">Technology</option>
                <option value="Dance">Dance</option>
              </select>
            </div>

            {/* Location */}
            <div className="filter-item">
              <MapPin size={15} />

              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                aria-label="Filter by location"
              >
                <option value="All">Location</option>
                <option value="Pune">Pune</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Nashik">Nashik</option>
              </select>
            </div>

            {/* Date */}
            <div className="filter-item">
              <CalendarDays size={15} />
              <span>Date</span>
            </div>

            {/* Price */}
            <div className="filter-item">
              <span>₹</span>

              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                aria-label="Filter by maximum price"
              >
                <option value="All">Price</option>
                <option value="500">Under ₹500</option>
                <option value="1000">Under ₹1000</option>
                <option value="2000">Under ₹2000</option>
              </select>
            </div>

            {/* Sort Options */}
            <div className="sort-options">
              <button
                type="button"
                className={sortBy === "Popular" ? "active" : ""}
                onClick={() => setSortBy("Popular")}
              >
                Popular
              </button>

              <button
                type="button"
                className={sortBy === "Upcoming" ? "active" : ""}
                onClick={() => setSortBy("Upcoming")}
              >
                Upcoming
              </button>
            </div>

          </div>

          {/* Results Heading */}
          <div className="events-results-heading">
            <h2>Discover Events</h2>

            <span>
              {filteredEvents.length} Events Found
            </span>
          </div>

          {/* Event Cards */}
          <div className="events-list">

            {filteredEvents.length > 0 ? (
              filteredEvents.map((event) => (
                <article className="event-list-card" key={event.id}>

                  {/* Event Image */}
                  <div className="event-list-image">
                    <img
                      src={event.image}
                      alt={event.title}
                    />

                    <button
                      type="button"
                      className={`event-favorite ${
                        favorites.includes(event.id) ? "selected" : ""
                      }`}
                      onClick={() => toggleFavorite(event.id)}
                      aria-label="Toggle favourite"
                    >
                      <Heart
                        size={17}
                        fill={
                          favorites.includes(event.id)
                            ? "currentColor"
                            : "none"
                        }
                      />
                    </button>
                  </div>

                  {/* Event Information */}
                  <div className="event-list-info">
                    <h3>{event.title}</h3>

                    <p>
                      <CalendarDays size={13} />
                      {event.date}
                    </p>

                    <p>
                      <Clock size={13} />
                      {event.time}
                    </p>

                    <p>
                      <MapPin size={13} />
                      {event.location}
                    </p>

                    <span className="event-category-tag">
                      {event.category}
                    </span>
                  </div>

                  {/* Event Price */}
                  <div className="event-list-price">
                    <strong>
                      ₹{event.price.toLocaleString("en-IN")}
                    </strong>

                    <span>Starting from</span>

                    <Link
                      to={`/events/${event.id}`}
                      className="event-details-btn"
                    >
                      View Details
                    </Link>
                  </div>

                </article>
              ))
            ) : (
              <div className="no-events">
                <Search size={30} />

                <h3>No Events Found</h3>

                <p>
                  Try changing your search or filters.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>
              </div>
            )}

          </div>

        </section>
      </main>

      {/* =========================
          CALL TO ACTION
      ========================== */}

      <CTASection />

      {/* =========================
          FOOTER
      ========================== */}

      <Footer />
    </>
  );
}

export default Events;
