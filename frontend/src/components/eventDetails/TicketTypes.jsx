
function TicketTypes() {
  return (
    <section className="ticket-types">
      <h2>Ticket Types</h2>

      <div className="ticket-box">
        <div className="ticket-header">
          <h3>SELECT TICKETS</h3>
          <button>View Seats</button>
        </div>

        <div className="ticket-item">
          <div>
            <h4>General Pass</h4>
            <p>Access to main area</p>
            <h3>₹499</h3>
          </div>
          <button>Add</button>
        </div>

        <div className="ticket-item">
          <div>
            <h4>VIP Pass</h4>
            <p>Premium seating + exclusive lounge access</p>
            <h3>₹1,599</h3>
          </div>
          <button>Add</button>
        </div>

        <div className="ticket-item">
          <div>
            <h4>Premium Pass</h4>
            <p>Best seats + Backstage access</p>
            <h3>₹1,999</h3>
          </div>
          <button>Add</button>
        </div>

        <div className="ticket-footer">
          <button>Book Now</button>
        </div>
      </div>
    </section>
  );
}

export default TicketTypes;
