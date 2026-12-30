
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function TicketTypes({ event }) {
  const navigate = useNavigate();
  const { id } = useParams();

  const [seats, setSeats] = useState([]);
  const [selectedType, setSelectedType] = useState("General");
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locking, setLocking] = useState(false);
  const [error, setError] = useState("");

  const ticketTypes = event?.ticketTypes || [];

  const currentType = ticketTypes.find(
    (ticket) => ticket.name === selectedType
  );

  const currentSeats = useMemo(
    () => seats.filter((seat) => seat.ticketType === selectedType),
    [seats, selectedType]
  );

  const availableSeats = currentSeats.filter(
    (seat) => seat.seatStatus === "available"
  );

  const selectedSeatDetails = currentSeats.filter(
    (seat) => selectedSeats.includes(seat._id)
  );

  const totalAmount =
    selectedSeatDetails.length * (currentType?.price || 0);

  // Read attendee token from either storage
  const getToken = () =>
    localStorage.getItem("eventoraToken") ||
    sessionStorage.getItem("eventoraToken");

  // Fetch event seats
  const fetchSeats = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `http://localhost:5000/api/seats/${id}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load seats");
      }

      setSeats(data.seats || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeats();
  }, [id]);

  // Change category
  const handleTypeChange = (type) => {
    setSelectedType(type);
    setSelectedSeats([]);
  };

  // Select or deselect a seat
  const toggleSeat = (seat) => {
    if (seat.seatStatus !== "available") return;

    setSelectedSeats((previous) => {
      if (previous.includes(seat._id)) {
        return previous.filter((id) => id !== seat._id);
      }

      if (previous.length >= 10) {
        alert("You can select maximum 10 seats.");
        return previous;
      }

      return [...previous, seat._id];
    });
  };

  // Lock selected seats and continue
  const handleContinue = async () => {
    if (selectedSeats.length === 0) {
      alert("Please select at least one seat.");
      return;
    }

    const token = getToken();

   if (!token) {
  alert("Please login as an attendee to continue.");
  navigate("/login", {
    state: {
      from: `/events/${id}`
    }
  });
  return;
}

    try {
      setLocking(true);
      setError("");

      const response = await fetch(
        `http://localhost:5000/api/seats/${id}/lock`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            seatIds: selectedSeats,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to lock seats");
      }

      const selectedTicket = {
        id: selectedType.toLowerCase(),
        name: `${selectedType} Pass`,
        price: currentType.price,
        quantity: selectedSeats.length,
      };

      const seatNumbers = selectedSeatDetails.map(
        (seat) => seat.seatNumber
      );

      const bookingEvent = {
        ...event,
        name: event.title,
        image: event.image || "/images/music-event.jpg",
        location: [event.venue, event.city]
          .filter(Boolean)
          .join(", "),
        type: event.type || "Event",
      };

      navigate("/booking-summary", {
        state: {
          event: bookingEvent,
          eventId: id,
          tickets: [selectedTicket],
          ticketType: selectedType,
          seatIds: selectedSeats,
          seatNumbers,
          lockedUntil: data.lockedUntil,
        },
      });
    } catch (err) {
      setError(err.message);
      await fetchSeats();
      setSelectedSeats([]);
    } finally {
      setLocking(false);
    }
  };

  if (loading) {
    return (
      <section className="ticket-types">
        <h2>Ticket Types</h2>
        <p>Loading available seats...</p>
      </section>
    );
  }

  return (
    <section className="ticket-types">
      <h2>Ticket Types & Seat Selection</h2>

      <div className="ticket-box">
        <div className="ticket-header">
          <h3>SELECT YOUR CATEGORY</h3>
          <span>{availableSeats.length} seats available</span>
        </div>

        <div className="ticket-category-list">
          {ticketTypes.map((ticket) => (
            <button
              type="button"
              key={ticket.name}
              className={
                selectedType === ticket.name
                  ? "ticket-category active"
                  : "ticket-category"
              }
              onClick={() => handleTypeChange(ticket.name)}
            >
              <strong>{ticket.name}</strong>
              <span>
                ₹{ticket.price.toLocaleString("en-IN")}
              </span>
              <small>
                {ticket.availableSeats} available
              </small>
            </button>
          ))}
        </div>

        <div className="seat-selection-heading">
          <h3>SELECT YOUR SEATS</h3>
          <p>Choose up to 10 seats</p>
        </div>

        <div className="seat-legend">
          <span><i className="seat-dot available-dot" /> Available</span>
          <span><i className="seat-dot selected-dot" /> Selected</span>
          <span><i className="seat-dot unavailable-dot" /> Unavailable</span>
        </div>

        <div className="screen-label">STAGE / SCREEN</div>

        <div className="seat-grid">
          {currentSeats.map((seat) => {
            const isSelected = selectedSeats.includes(seat._id);
            const isAvailable = seat.seatStatus === "available";

            return (
              <button
                type="button"
                key={seat._id}
                disabled={!isAvailable}
                className={[
                  "seat-button",
                  isSelected ? "selected" : "",
                  !isAvailable ? "unavailable" : "",
                ].join(" ")}
                onClick={() => toggleSeat(seat)}
                title={`${seat.seatNumber} - ${seat.seatStatus}`}
              >
                {seat.seatNumber.replace(/^[A-Z]+-/, "")}
              </button>
            );
          })}
        </div>

        {error && (
          <p className="seat-error">{error}</p>
        )}

        <div className="seat-selection-summary">
          <div>
            <p>Selected Seats</p>
            <strong>
              {selectedSeatDetails.length > 0
                ? selectedSeatDetails.map((seat) => seat.seatNumber).join(", ")
                : "None"}
            </strong>
          </div>

          <div>
            <p>Total Amount</p>
            <strong>
              ₹{totalAmount.toLocaleString("en-IN")}
            </strong>
          </div>
        </div>

        <div className="ticket-footer">
          <button
            type="button"
            disabled={locking || selectedSeats.length === 0}
            onClick={handleContinue}
          >
            {locking
              ? "Locking Seats..."
              : `Continue (${selectedSeats.length} Seats)`}
          </button>
        </div>
      </div>
    </section>
  );
}

export default TicketTypes;
