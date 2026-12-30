
import {
  Search,
  CalendarDays,
  ShieldCheck,
  Ticket,
  MapPin,
  ChevronDown
} from "lucide-react";

import "./Home.css";

import ExploreCategories from "../components/ExploreCategories";
import UpcomingEvents from "../components/UpcomingEvents";
import WhyChooseUs from "../components/WhyChooseUs";
import Testimonials from "../components/Testimonials";
import CTASection from "../components/CTASection";
import Footer from "../components/Footer";

function Home() {
  return (
    <>
      <main>

        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-content">

            <span className="hero-badge">
              DISCOVER • BOOK • ENJOY
            </span>

            <h1>
              Find Your Next
              <br />
              Unforgettable <span>Experience.</span>
            </h1>

            <p className="hero-description">
              Discover concerts, events, and more. Book tickets easily
              and make lasting memories.
            </p>

            {/* Search Bar */}
            <div className="hero-search">

              <div className="search-input">
                <Search size={18} />

                <input
                  type="text"
                  placeholder="Search events"
                  aria-label="Search events"
                />
              </div>

              <div className="search-divider"></div>

              <button className="search-filter" type="button">
                <MapPin size={16} />
                <span>All Cities</span>
                <ChevronDown size={15} />
              </button>

              <div className="search-divider"></div>

              <button className="search-filter" type="button">
                <CalendarDays size={16} />
                <span>Any Date</span>
                <ChevronDown size={15} />
              </button>

              <div className="search-divider"></div>

              <button className="search-button" type="button">
                Search
              </button>

            </div>

            {/* Hero Features */}
            <div className="hero-features">

              <div className="feature-item">
                <CalendarDays size={21} />
                <span>
                  Real-Time
                  <br />
                  Event Updates
                </span>
              </div>

              <div className="feature-item">
                <ShieldCheck size={21} />
                <span>
                  Secure &
                  <br />
                  Safe Payments
                </span>
              </div>

              <div className="feature-item">
                <Ticket size={21} />
                <span>
                  Instant
                  <br />
                  Ticket Delivery
                </span>
              </div>

            </div>
          </div>
        </section>

        {/* Explore Categories */}
        <ExploreCategories />

        {/* Upcoming Events */}
        <UpcomingEvents />

        {/* Why Choose Us */}
        <WhyChooseUs />

        {/* About Section */}
        <section id="about" className="about-section">
          <div className="about-container">

            <span className="about-label">
              ABOUT EVENTORA
            </span>

            <h2>
              Making Every Event
              <span> Unforgettable</span>
            </h2>

            <p>
              Eventora is your destination for discovering exciting
              events and booking tickets with ease. From live concerts
              and comedy shows to sports and cultural events, we bring
              unforgettable experiences closer to you.
            </p>

          </div>
        </section>

        {/* Testimonials */}
        <Testimonials />

        {/* Call to Action */}
        <CTASection />

        {/* Contact Section */}
        <section id="contact" className="contact-section">
          <div className="contact-container">

            <span className="contact-label">
              GET IN TOUCH
            </span>

            <h2>
              We'd Love to
              <span> Hear From You</span>
            </h2>

            <p>
              Have a question or need help with your booking?
              Get in touch with our team. We are happy to help!
            </p>

            <a
              href="mailto:support@eventora.com"
              className="contact-button"
            >
              Contact Us
            </a>

          </div>
        </section>

      </main>

      {/* Footer */}
      <Footer />
    </>
  );
}

export default Home;
