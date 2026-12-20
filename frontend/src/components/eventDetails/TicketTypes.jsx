
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function TicketTypes({ event }) {
  const navigate = useNavigate();
  const { id } = useParams();

  const [quantities, setQuantities] = useState({
    general: 0,
    vip: 0,
    premium: 0,
  });

  const tickets = [
    {
      id: "general",
      name: "General Pass",
      description: "Access to main area",
      price: 499,
    },
    {
      id: "vip",
      name: "VIP Pass",
      description: "Premium seating + exclusive lounge access",
      price: 1599,
    },
    {
      id: "premium",
      name: "Premium Pass",
      description: "Best seats + Backstage access",
      price: 1999,
    },
  ];

  const updateQuantity = (ticketId, change) => {
    setQuantities((previous) => ({
      ...previous,
      [ticketId]: Math.max(0, previous[ticketId] + change),
    }));
  };

  const selectedTickets = tickets
    .filter((ticket) => quantities[ticket.id] > 0)
    .map((ticket) => ({
      ...ticket,
      quantity: quantities[ticket.id],
    }));

  const totalTickets = selectedTickets.reduce(
    (total, ticket) => total + ticket.quantity,
    0
  );

  // Navigate to seat selection
  const handleBookNow = () => {
    if (totalTickets === 0) {
      alert("Please select at least one ticket.");
      return;
    }

    navigate(`/events/${id}/seats`, {
      state: {
        event,
        tickets: selectedTickets,
        requiredSeats: totalTickets,
      },
    });
  };

  return (
    <section className="ticket-types">
      <h2>Ticket Types</h2>

      <div className="ticket-box">

        <div className="ticket-header">
          <h3>SELECT TICKETS</h3>

          <span>
            {totalTickets} ticket(s) selected
          </span>
        </div>

        {tickets.map((ticket) => (
          <div className="ticket-item" key={ticket.id}>

            <div>
              <h4>{ticket.name}</h4>
              <p>{ticket.description}</p>

              <h3>
                ₹{ticket.price.toLocaleString("en-IN")}
              </h3>
            </div>

            <div className="ticket-quantity">

              {quantities[ticket.id] === 0 ? (
                <button
                  type="button"
                  onClick={() => updateQuantity(ticket.id, 1)}
                >
                  Add
                </button>
              ) : (
                <div className="quantity-controls">

                  <button
                    type="button"
                    onClick={() => updateQuantity(ticket.id, -1)}
                  >
                    -
                  </button>

                  <span>{quantities[ticket.id]}</span>

                  <button
                    type="button"
                    onClick={() => updateQuantity(ticket.id, 1)}
                  >
                    +
                  </button>

                </div>
              )}

            </div>
          </div>
        ))}

        <div className="ticket-footer">
          <button
            type="button"
            onClick={handleBookNow}
          >
            Select Seats ({totalTickets})
          </button>
        </div>

      </div>
    </section>
  );
}

export default TicketTypes;
