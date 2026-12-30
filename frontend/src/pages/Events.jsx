
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  CalendarDays,
  Clock,
  MapPin,
  Heart,
  Ticket,
} from "lucide-react";

import "./Events.css";

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("All");
  const [dateFilter, setDateFilter] = useState("All Dates");
  const [priceFilter, setPriceFilter] = useState("All Prices");
  const [sort, setSort] = useState("upcoming");
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://localhost:5000/api/events"
        );

        if (!response.ok) {
          throw new Error("Unable to load events.");
        }

        const result = await response.json();

        const eventList = Array.isArray(result)
          ? result
          : result.events || result.data || [];

        if (!Array.isArray(eventList)) {
          throw new Error("Invalid events response.");
        }

        setEvents(eventList);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const getCategory = (event) => {
    return typeof event.category === "object"
      ? event.category?.name || "Other"
      : event.category || "Other";
  };

  const getLocation = (event) => {
    const value = event.city || event.location;

    return typeof value === "object"
      ? value?.city || value?.name || "Not specified"
      : value || "Not specified";
  };

  const getPrice = (event) => {
    return Number(event.ticketPrice ?? event.price ?? 0);
  };

  const getImage = (event) => {
    return (
      event.image ||
      event.imageUrl ||
      event.bannerImage ||
      event.poster ||
      ""
    );
  };

  const categories = useMemo(
    () => [
      "All",
      ...new Set(events.map(getCategory).filter(Boolean)),
    ],
    [events]
  );

  const locations = useMemo(
    () => [
      "All",
      ...new Set(events.map(getLocation).filter(Boolean)),
    ],
    [events]
  );

  const filteredEvents = useMemo(() => {
    let result = events.filter((event) => {
      const title = (event.title || "").toLowerCase();
      const searchText = search.toLowerCase();

      const matchesSearch =
        title.includes(searchText) ||
        getCategory(event).toLowerCase().includes(searchText) ||
        getLocation(event).toLowerCase().includes(searchText);

      const matchesCategory =
        category === "All" || getCategory(event) === category;

      const matchesLocation =
        location === "All" || getLocation(event) === location;

      const eventDate = new Date(event.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const matchesDate =
        dateFilter === "All Dates" ||
        (dateFilter === "Upcoming" && eventDate >= today) ||
        (dateFilter === "Past" && eventDate < today);

      const price = getPrice(event);

      const matchesPrice =
        priceFilter === "All Prices" ||
        (priceFilter === "Free" && price === 0) ||
        (priceFilter === "Paid" && price > 0);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesLocation &&
        matchesDate &&
        matchesPrice
      );
    });

    result.sort((a, b) => {
      if (sort === "upcoming") {
        return new Date(a.date) - new Date(b.date);
      }

      if (sort === "price-low") {
        return getPrice(a) - getPrice(b);
      }

      if (sort === "price-high") {
        return getPrice(b) - getPrice(a);
      }

      return 0;
    });

    return result;
  }, [
    events,
    search,
    category,
    location,
    dateFilter,
    priceFilter,
    sort,
  ]);

  const toggleFavorite = (id) => {
    setFavorites((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setLocation("All");
    setDateFilter("All Dates");
    setPriceFilter("All Prices");
    setSort("upcoming");
  };

  return (
    <div className="events-page">

      {/* HERO SECTION */}

      <section className="events-hero">
        <div className="events-hero-content">

          <span className="events-badge">
            Discover Experiences
          </span>

          <h1>
            Explore Amazing <span>Events</span> Around You
          </h1>

          <p>
            Discover exciting events, unforgettable experiences
            and amazing moments waiting for you.
          </p>

          <form
            className="events-search"
            onSubmit={(e) => e.preventDefault()}
          >
            <Search size={19} />

            <input
              type="text"
              placeholder="Search events, categories or locations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button type="submit">
              <Search size={18} />
            </button>
          </form>

        </div>
      </section>

      {/* EVENTS CONTENT */}

      <section className="events-content">

        {/* FILTER BAR */}

        <div className="events-filter-bar">

          <div className="filter-item">
            <CalendarDays size={15} />

            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            >
              <option>All Dates</option>
              <option>Upcoming</option>
              <option>Past</option>
            </select>
          </div>

          <div className="filter-item">
            <Ticket size={15} />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All Categories" : item}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-item">
            <MapPin size={15} />

            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              {locations.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All Locations" : item}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-item">
            <Ticket size={15} />

            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
            >
              <option>All Prices</option>
              <option>Free</option>
              <option>Paid</option>
            </select>
          </div>

          <div className="sort-options">

            <button
              className={sort === "upcoming" ? "active" : ""}
              onClick={() => setSort("upcoming")}
            >
              Upcoming
            </button>

            <button
              className={sort === "price-low" ? "active" : ""}
              onClick={() => setSort("price-low")}
            >
              Price Low
            </button>

            <button
              className={sort === "price-high" ? "active" : ""}
              onClick={() => setSort("price-high")}
            >
              Price High
            </button>

          </div>

        </div>

        {/* RESULTS HEADING */}

        <div className="events-results-heading">
          <h2>Discover Events</h2>

          <span>
            {filteredEvents.length} Events Found
          </span>
        </div>

        {/* LOADING */}

        {loading && (
          <div className="no-events">
            <p>Loading amazing events...</p>
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="no-events">
            <h3>Unable to load events</h3>
            <p>{error}</p>
          </div>
        )}

        {/* EVENTS LIST */}

        {!loading && !error && (
          <div className="events-list">

            {filteredEvents.length > 0 ? (

              filteredEvents.map((event) => {
                const id = event._id || event.id;
                const image = getImage(event);

                return (
                  <div className="event-list-card" key={id}>

                    {/* EVENT IMAGE */}

                    <div className="event-list-image">

                      {image && (
                        <img
                          src={image}
                          alt={event.title || "Event"}
                        />
                      )}

                      <button
                        className={`event-favorite ${
                          favorites.includes(id) ? "selected" : ""
                        }`}
                        onClick={() => toggleFavorite(id)}
                        aria-label="Add to favorites"
                      >
                        <Heart
                          size={17}
                          fill={
                            favorites.includes(id)
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>

                    </div>

                    {/* EVENT INFORMATION */}

                    <div className="event-list-info">

                      <h3>{event.title || "Untitled Event"}</h3>

                      <p>
                        <CalendarDays size={13} />
                        {event.date
                          ? new Date(event.date).toLocaleDateString("en-IN")
                          : "Date not available"}
                      </p>

                      <p>
                        <Clock size={13} />
                        {event.time || "Time not specified"}
                      </p>

                      <p>
                        <MapPin size={13} />
                        {getLocation(event)}
                      </p>

                      <span className="event-category-tag">
                        {getCategory(event)}
                      </span>

                    </div>

                    {/* EVENT PRICE */}

                    <div className="event-list-price">

                      <strong>
                        {getPrice(event) === 0
                          ? "Free"
                          : `₹${getPrice(event)}`}
                      </strong>

                      <span>Starting Price</span>

                      <Link
                        to={`/events/${id}`}
                        className="event-details-btn"
                      >
                        View Details
                      </Link>

                    </div>

                  </div>
                );
              })

            ) : (

              <div className="no-events">
                <Ticket size={35} />

                <h3>No Events Found</h3>

                <p>
                  Try changing your search or filters.
                </p>

                <button onClick={resetFilters}>
                  Clear Filters
                </button>
              </div>

            )}

          </div>
        )}

      </section>

    </div>
  );
}

export default Events;
