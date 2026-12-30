
import { Play } from "lucide-react";

function EventGallery() {
  return (
    <section className="event-gallery">
      <div className="gallery-grid">
        <div className="gallery-main-image">
          <img
            src="/images/gallery1.jpg"
            alt="Colourful live music festival"
          />

          <button
            type="button"
            className="gallery-play-btn"
            aria-label="Play event video"
          >
            <Play size={22} fill="currentColor" />
          </button>
        </div>

        <img
          src="/images/gallery2.jpg"
          alt="Festival crowd enjoying music"
        />

        <img
          src="/images/gallery3.jpg"
          alt="Live concert lights and performance"
        />
      </div>
    </section>
  );
}

export default EventGallery;
