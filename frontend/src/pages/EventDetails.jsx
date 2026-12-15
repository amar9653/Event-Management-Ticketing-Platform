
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
  return (
    <div className="event-details-page">
      <EventHero />

      <EventInfo />

      <div className="event-content-layout">
        <div className="event-left-content">
          <AboutEvent />
          <EventGallery />
        </div>

        <BookingSummary />
      </div>

      <GoodToKnow />
      <TicketTypes
  event={{
    name: "Live Music Festival 2026",
    image: "/images/music-event.jpg",
    date: "Dec 20, 2026",
    time: "07:00 PM",
    location: "Marine Drive, Kochi",
    category: "Music",
    type: "Festival"
  }}
/>
      <RelatedEvents />
      <Footer />
    </div>
  );
}

export default EventDetails;
