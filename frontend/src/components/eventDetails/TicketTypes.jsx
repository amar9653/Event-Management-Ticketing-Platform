import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function TicketTypes({ event }) {
  const navigate = useNavigate();
  const { id } = useParams();

  const [generalQuantity, setGeneralQuantity] = useState(0);
  const [vipQuantity, setVipQuantity] = useState(0);

  if (!event) return null;

  const generalPrice = Number(event.ticketPrice || 0);
  const vipPrice = 599;

  const handleBookNow = () => {
    if (generalQuantity === 0 && vipQuantity === 0) {
      alert("Please select at least one ticket.");
      return;
    }

    const tickets = [];

    if (generalQuantity > 0) {
      tickets.push({
        id: "general",
        name: "General Pass",
        description: "Standard event entry",
        price: generalPrice,
        quantity: generalQuantity
      });
    }

    if (vipQuantity > 0) {
      tickets.push({
        id: "vip",
        name: "VIP Pass",
        description: "Premium VIP event entry",
        price: vipPrice,
        quantity: vipQuantity
      });
    }

    navigate("/booking-summary", {
      state: {
        event,
        eventId: id,
        tickets
      }
    });
  };

  const renderQuantity = (quantity, setQuantity) => (
    quantity === 0 ? (
      <button type="button" onClick={() => setQuantity(1)}>
        Add
      </button>
    ) : (
      <div className="quantity-controls">
        <button
          type="button"
          onClick={() => setQuantity(Math.max(0, quantity - 1))}
        >
          -
        </button>

        <span>{quantity}</span>

        <button
          type="button"
          onClick={() => setQuantity(quantity + 1)}
        >
          +
        </button>
      </div>
    )
  );

  return (
    <section className="ticket-types">
      <h2>Ticket Types</h2>

      <div className="ticket-box">
        <div className="ticket-header">
          <h3>SELECT TICKETS</h3>
        </div>

        <div className="ticket-item">
          <div>
            <h4>General Pass</h4>
            <p>Standard event entry</p>
            <h3>₹{generalPrice.toLocaleString("en-IN")}</h3>
          </div>

          <div className="ticket-quantity">
            {renderQuantity(generalQuantity, setGeneralQuantity)}
          </div>
        </div>

        <div className="ticket-item">
          <div>
            <h4>VIP Pass ⭐</h4>
            <p>Premium VIP entry with exclusive access</p>
            <h3>₹{vipPrice.toLocaleString("en-IN")}</h3>
          </div>

          <div className="ticket-quantity">
            {renderQuantity(vipQuantity, setVipQuantity)}
          </div>
        </div>

        <div className="ticket-footer">
          <button type="button" onClick={handleBookNow}>
            Book Now ({generalQuantity + vipQuantity})
          </button>
        </div>
      </div>
    </section>
  );
}

export default TicketTypes;

