
import { useState, useEffect } from "react";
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

function Events() {
  const [eventsData, setEventsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("All");
  const [maxPrice, setMaxPrice] = useState("All");
  const [sortBy, setSortBy] = useState("Popular");
  const [favorites, setFavorites] = useState([]);

  // Fetch Approved Events From Backend
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/events"
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Unable to load events.");
        }

        const formattedEvents = data.events.map((event) => ({
          id: event._id,
          title: event.title || "",
          category: event.category || "",
          date: new Date(event.date).toLocaleDateString("en-IN"),
          rawDate: event.date,
          time: event.time || "",
          location: event.city || "",
          price: Number(event.ticketPrice) || 0,
          image: event.image || "/images/music-event.jpg"
        }));

        setEventsData(formattedEvents);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Search Function
  const handleSearch = () => {
    setAppliedSearch(search.trim());
  };

  // Filter Events
  const filteredEvents = eventsData
    .filter((event) => {

      const searchText = appliedSearch.toLowerCase();

      const matchesSearch =
        event.title.toLowerCase().includes(searchText) ||
        event.category.toLowerCase().includes(searchText) ||
        event.location.toLowerCase().includes(searchText);

      const matchesCategory =
        category === "All" || event.category === category;

      const matchesLocation =
        location === "All" || event.location === location;

      const matchesPrice =
        maxPrice === "All" ||
        event.price <= Number(maxPrice);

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
        return new Date(a.rawDate) - new Date(b.rawDate);
      }

      return 0;
    });

  // Favourite Function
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
    setAppliedSearch("");
    setCategory("All");
    setLocation("All");
    setMaxPrice("All");
    setSortBy("Popular");
  };

  return (
    <>
      <main className="events-page">

        {/* EVENTS HERO SECTION */}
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

            {/* SEARCH BAR */}
            <div className="events-search">

              <Search size={18} />

              <input
                type="text"
                placeholder="Search events..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSearch();
                  }
                }}
                aria-label="Search events"
              />

              <button
                type="button"
                onClick={handleSearch}
                aria-label="Search events"
              >
                <Search size={17} />
              </button>

            </div>

          </div>
        </section>

        {/* EVENTS CONTENT */}
        <section className="events-content">

          {/* FILTER BAR */}
          <div className="events-filter-bar">

            {/* CATEGORY */}
            <div className="filter-item">

              <SlidersHorizontal size={15} />

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="All">Category</option>

                {[...new Set(eventsData.map((event) => event.category))]
                  .filter(Boolean)
                  .map((item) => (
                    <option value={item} key={item}>
                      {item}
                    </option>
                  ))}

              </select>
            </div>

            {/* LOCATION */}
            <div className="filter-item">

              <MapPin size={15} />

              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                aria-label="Filter by location"
              >
                <option value="All">Location</option>

                {[...new Set(eventsData.map((event) => event.location))]
                  .filter(Boolean)
                  .map((item) => (
                    <option value={item} key={item}>
                      {item}
                    </option>
                  ))}

              </select>
            </div>

            {/* DATE */}
            <div className="filter-item">
              <CalendarDays size={15} />
              <span>Date</span>
            </div>

            {/* PRICE */}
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

            {/* SORT */}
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

          {/* RESULTS HEADING */}
          <div className="events-results-heading">

            <h2>Discover Events</h2>

            <span>
              {loading
                ? "Loading..."
                : `${filteredEvents.length} Events Found`}
            </span>

          </div>

          {/* LOADING */}
          {loading && (
            <div className="no-events">
              <h3>Loading Events...</h3>
              <p>Please wait while we fetch events.</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="no-events">
              <h3>Unable to Load Events</h3>
              <p>{error}</p>
            </div>
          )}

          {/* EVENT CARDS */}
          {!loading && !error && (

            <div className="events-list">

              {filteredEvents.length > 0 ? (

                filteredEvents.map((event) => (

                  <article
                    className="event-list-card"
                    key={event.id}
                  >

                    {/* EVENT IMAGE */}
                    <div className="event-list-image">

                      <img
                        src={event.image}
                        alt={event.title}
                        onError={(e) => {
                          e.currentTarget.src = "/images/music-event.jpg";
                        }}
                      />

                      {/* FAVOURITE */}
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

                    {/* EVENT INFORMATION */}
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

                    {/* EVENT PRICE */}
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

          )}

        </section>

      </main>

      <CTASection />

      <Footer />
    </>
  );
}

export default Events;



