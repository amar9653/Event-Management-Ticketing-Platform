
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import EventHero from "../components/eventDetails/EventHero";
import EventInfo from "../components/eventDetails/EventInfo";
import AboutEvent from "../components/eventDetails/AboutEvent";
import BookingSummary from "../components/eventDetails/BookingSummary";
import EventGallery from "../components/eventDetails/EventGallery";
import GoodToKnow from "../components/eventDetails/GoodToKnow";
import TicketTypes from "../components/eventDetails/TicketTypes";
import RelatedEvents from "../components/eventDetails/RelatedEvents";
import Footer from "../components/Footer";

import "../styles/EventDetails.css";

function EventDetails() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `http://localhost:5000/api/events/${id}`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Event not found");
        }

        setEvent(result.event);
      } catch (err) {
        setError(err.message || "Failed to load event details");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  if (loading) {
    return <div className="event-details-page">Loading event details...</div>;
  }

  if (error || !event) {
    return (
      <div className="event-details-page">
        <h2>{error || "Event not found"}</h2>
      </div>
    );
  }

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
