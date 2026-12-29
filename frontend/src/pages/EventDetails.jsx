
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import {
  CalendarX,
  ArrowLeft,
  Search
} from "lucide-react";

import EventHero from "../components/eventDetails/EventHero";
import EventInfo from "../components/eventDetails/EventInfo";
import EventGallery from "../components/eventDetails/EventGallery";
import GoodToKnow from "../components/eventDetails/GoodToKnow";
import TicketTypes from "../components/eventDetails/TicketTypes";
import RelatedEvents from "../components/eventDetails/RelatedEvents";
import AboutEvent from "../components/eventDetails/AboutEvent";
import BookingSummary from "../components/eventDetails/BookingSummary";
import Footer from "../components/Footer";

import "../styles/EventDetails.css";

function EventDetails() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Fetch Single Event
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError(false);
        setEvent(null);

        const response = await fetch(
          `http://localhost:5000/api/events/${id}`
        );

        const data = await response.json();

        if (!response.ok || !data.success || !data.event) {
          throw new Error("Event not found");
        }

        setEvent(data.event);

      } catch (err) {
        console.error("Event Fetch Error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  // Loading Page
  if (loading) {
    return (
      <div className="event-details-status-page">
        <div className="event-loading-card">
          <div className="event-loading-spinner"></div>

          <h2>Loading Event...</h2>

          <p>Please wait while we get the event details.</p>
        </div>
      </div>
    );
  }

  // Event Not Found Page
  if (error || !event) {
    return (
      <>
        <div className="event-details-error-page">

          <div className="event-error-card">

            <div className="event-error-icon">
              <CalendarX size={55} strokeWidth={1.5} />
            </div>

            <span className="event-error-label">
              OOPS! SOMETHING WENT WRONG
            </span>

            <h1>
              Event <span>Not Found!</span>
            </h1>

            <p>
              Sorry, we couldn't find the event you're looking for.
              It may have been removed, or the link may be incorrect.
            </p>

            <div className="event-error-code">
              404
            </div>

            <div className="event-error-actions">

              <Link to="/events" className="event-back-button">
                <ArrowLeft size={17} />
                Back to Events
              </Link>

              <Link to="/" className="event-home-button">
                <Search size={16} />
                Explore Home
              </Link>

            </div>

            <div className="event-error-footer">
              Let's find something exciting for you!
            </div>

          </div>

        </div>

        <Footer />
      </>
    );
  }

  // Valid Event Details Page
  return (
    <div className="event-details-page">

      <EventHero event={event} />

      <EventInfo event={event} />

      <div className="event-content-layout">

        <div className="event-left-content">

          <AboutEvent event={event} />

          <EventGallery />

        </div>

        <BookingSummary event={event} />

      </div>

      <GoodToKnow />

      <TicketTypes event={event} />

      <RelatedEvents />

      <Footer />

    </div>
  );
}

export default EventDetails;