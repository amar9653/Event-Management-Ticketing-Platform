
import { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import "../styles/SeatSelection.css";

const sections = [
  {
    id: "premium",
    name: "Premium",
    price: 1999,
    rows: ["A", "B", "C"],
    columns: 8,
  },
  {
    id: "vip",
    name: "VIP",
    price: 1599,
    rows: ["D", "E", "F"],
    columns: 8,
  },
  {
    id: "general",
    name: "General",
    price: 499,
    rows: ["G", "H", "I"],
    columns: 10,
  },
];

const bookedSeats = [
  "A-2", "A-3", "B-5", "C-1",
  "D-4", "D-5", "E-2", "F-7",
  "G-3", "G-4", "H-8", "I-2",
];

function SeatSelection() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const event = location.state?.event || {
    name: "Live Music Festival 2026",
    date: "Dec 20, 2026",
    time: "07:00 PM",
    location: "Marine Drive, Kochi",
    category: "Music",
    image: "/images/music-event.jpg",
  };

  const tickets = location.state?.tickets || [];
  const requiredSeats = location.state?.requiredSeats || 0;

  const [selectedSeats, setSelectedSeats] = useState([]);

  const isTicketBooking = tickets.length > 0;

  const allSeats = useMemo(() => {
    return sections.flatMap((section) =>
      section.rows.flatMap((row) =>
        Array.from({ length: section.columns }, (_, index) => {
          const seatNumber = index + 1;
          const seatId = `${row}-${seatNumber}`;

          return {
            id: seatId,
            row,
            number: seatNumber,
            section: section.id,
            sectionName: section.name,
            price: section.price,
            booked: bookedSeats.includes(seatId),
          };
        })
      )
    );
  }, []);

  const totalAmount = selectedSeats.reduce(
    (total, seat) => total + seat.price,
    0
  );

  const toggleSeat = (seat) => {
    if (seat.booked) return;

    const alreadySelected = selectedSeats.some(
      (item) => item.id === seat.id
    );

    if (alreadySelected) {
      setSelectedSeats((previous) =>
        previous.filter((item) => item.id !== seat.id)
      );
      return;
    }

    if (isTicketBooking) {
      const ticketForSection = tickets.find(
        (ticket) => ticket.id === seat.section
      );

      if (!ticketForSection) {
        alert("Please select a ticket type that matches this seat section.");
        return;
      }

      const sectionQuantity = selectedSeats.filter(
        (item) => item.section === seat.section
      ).length;

      if (sectionQuantity >= ticketForSection.quantity) {
        alert(
          `You have selected all ${ticketForSection.quantity} ${ticketForSection.name} seat(s).`
        );
        return;
      }

      if (selectedSeats.length >= requiredSeats) {
        alert(`You can select only ${requiredSeats} seats.`);
        return;
      }
    }

    setSelectedSeats((previous) => [...previous, seat]);
  };

  const handleContinue = () => {
    if (requiredSeats === 0) {
      alert("Please go back and select your ticket quantity first.");
      navigate(-1);
      return;
    }

    if (selectedSeats.length !== requiredSeats) {
      alert(`Please select exactly ${requiredSeats} seats to continue.`);
      return;
    }

    navigate("/checkout", {
      state: {
        event,
        seats: selectedSeats,
        tickets,
        totalAmount,
      },
    });
  };

  return (
    <div className="seat-selection-page">
      <div className="seat-selection-container">

        <div className="seat-selection-heading">
          <span>CHOOSE YOUR EXPERIENCE</span>
          <h1>Select Your Seats</h1>
          <p>
            Choose your preferred seats for {event.name}.
          </p>
        </div>

        <div className="seat-event-info">
          <h2>{event.name}</h2>
          <p>
            {event.date} | {event.time}
          </p>
          <p>{event.location}</p>
        </div>

        {isTicketBooking && (
          <div className="seat-ticket-info">
            <h3>Your Ticket Selection</h3>

            {tickets.map((ticket) => (
              <div className="seat-ticket-line" key={ticket.id}>
                <span>{ticket.name}</span>
                <strong>{ticket.quantity} ticket(s)</strong>
              </div>
            ))}
          </div>
        )}

        <div className="seat-legend">
          <div>
            <span className="legend-box available"></span>
            Available
          </div>

          <div>
            <span className="legend-box selected"></span>
            Selected
          </div>

          <div>
            <span className="legend-box booked"></span>
            Booked
          </div>
        </div>

        <div className="seat-screen">
          <div className="screen-curve"></div>
          <p>STAGE / SCREEN</p>
        </div>

        <div className="seat-map">

          {sections.map((section) => (
            <div className="seat-section" key={section.id}>

              <div className="seat-section-heading">
                <div>
                  <h3>{section.name}</h3>
                  <p>
                    ₹{section.price.toLocaleString("en-IN")} per seat
                  </p>
                </div>

                {isTicketBooking && (
                  <span>
                    {tickets.find((ticket) => ticket.id === section.id)
                      ?.quantity || 0} ticket(s) selected
                  </span>
                )}
              </div>

              {section.rows.map((row) => (
                <div className="seat-row" key={row}>
                  <span className="row-label">{row}</span>

                  <div className="seat-row-items">
                    {allSeats
                      .filter((seat) => seat.row === row)
                      .map((seat) => {
                        const isSelected = selectedSeats.some(
                          (item) => item.id === seat.id
                        );

                        return (
                          <button
                            type="button"
                            key={seat.id}
                            className={`seat ${seat.booked ? "booked" : ""} ${
                              isSelected ? "selected" : ""
                            }`}
                            disabled={
                              seat.booked ||
                              (!isSelected &&
                                isTicketBooking &&
                                !tickets.some(
                                  (ticket) =>
                                    ticket.id === seat.section &&
                                    ticket.quantity > 0
                                ))
                            }
                            onClick={() => toggleSeat(seat)}
                            title={`${seat.id} - ${section.name} - ₹${seat.price}`}
                          >
                            {seat.number}
                          </button>
                        );
                      })}
                  </div>

                  <span className="row-label">{row}</span>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="seat-booking-summary">
          <div className="seat-summary-details">
            <h3>Booking Summary</h3>

            <p>
              Seats Selected:{" "}
              <strong>
                {selectedSeats.length} / {requiredSeats}
              </strong>
            </p>

            <p>
              {selectedSeats.length === requiredSeats &&
              requiredSeats > 0
                ? "All required seats selected!"
                : `Please select ${Math.max(
                    0,
                    requiredSeats - selectedSeats.length
                  )} more seat(s).`}
            </p>

            {selectedSeats.length > 0 && (
              <p>
                Selected Seats:{" "}
                {selectedSeats.map((seat) => seat.id).join(", ")}
              </p>
            )}

            <h2>
              Total: ₹{totalAmount.toLocaleString("en-IN")}
            </h2>
          </div>

          <button
            type="button"
            className="continue-booking-btn"
            onClick={handleContinue}
            disabled={
              requiredSeats === 0 ||
              selectedSeats.length !== requiredSeats
            }
          >
            Continue to Checkout
          </button>
        </div>

      </div>
    </div>
  );
}

export default SeatSelection;
