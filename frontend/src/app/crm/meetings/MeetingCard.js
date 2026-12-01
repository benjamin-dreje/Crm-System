import Link from "next/link";

const formatDate = (value) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(value));

const getCustomerName = (customer) =>
  [customer?.firstName, customer?.lastName].filter(Boolean).join(" ") ||
  "Customer unavailable";

export default function MeetingCard({ meeting }) {
  return (
    <Link className="meeting-card" href={`/crm/meetings/${meeting._id}`}>
      <div className="meeting-card-topline">
        <span className={`meeting-status meeting-status-${meeting.status}`}>
          {meeting.status.replace("_", " ")}
        </span>
        <span className="meeting-card-date">
          <span>Date and time</span>
          <time dateTime={meeting.date}>{formatDate(meeting.date)}</time>
        </span>
      </div>
      <h3>{meeting.subject}</h3>
      <p>{getCustomerName(meeting.customer)}</p>
      {meeting.notes && <span className="meeting-card-notes">{meeting.notes}</span>}
    </Link>
  );
}
