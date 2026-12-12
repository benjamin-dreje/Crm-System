import Link from "next/link";

export default function CardCustomersPage({ customer, handleDeleteButton }) {
  const status = customer?.status ?? "lead";
  const customerName =
    [customer?.firstName, customer?.lastName].filter(Boolean).join(" ") ||
    "Unnamed customer";
  const initials =
    `${customer?.firstName?.charAt(0) ?? ""}${customer?.lastName?.charAt(0) ?? ""}` ||
    "?";

  return (
    <article className="customer-card">
      <header className="customer-card-header">
        <div className="customer-card-avatar" aria-hidden="true">
          {initials}
        </div>
        <div className="customer-card-heading">
          <h3>{customerName}</h3>
          <p>{customer?.email || "No email provided"}</p>
        </div>
      </header>

      <div className="customer-card-info">
        <div className="customer-card-detail">
          <span>Phone</span>
          <strong>{customer?.phone || "Not provided"}</strong>
        </div>
        <div className="customer-card-detail">
          <span>Status</span>
          <span className={`status-badge ${status.toLowerCase()}`}>
            {status.replace(/_/g, " ")}
          </span>
        </div>
      </div>

      <div className="customer-card-actions">
        <Link href={`/crm/customer/${customer._id}`} className="btn-view">
          View Profile
        </Link>
        <button
          type="button"
          className="btn-delete"
          onClick={() => handleDeleteButton(customer?._id)}
          aria-label={`Delete ${customerName}`}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
