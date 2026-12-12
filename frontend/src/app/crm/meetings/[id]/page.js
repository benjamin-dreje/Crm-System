"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import Loading from "../../component/loading/loading";
import { useMeeting } from "../../../../hook/useMeetings";
import "../meetings.css";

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

export default function MeetingDetailsPage() {
  const { id } = useParams();
  const { meeting, isLoading, isError, error } = useMeeting(id);

  if (isLoading) return <Loading />;
  if (isError) {
    return (
      <div className="meetings-page">
        <p className="meeting-state meeting-state-error" role="alert">
          {error?.message || "Failed to load meeting."}
        </p>
        {/* <Link className="meeting-secondary-button" href="/crm/meetings">
          Back to meetings
        </Link> */}
      </div>
    );
  }
  if (!meeting) {
    return (
      <div className="meetings-page">
        <p className="meeting-state">Meeting not found.</p>
      </div>
    );
  }

  const customerName =
    [meeting.customer?.firstName, meeting.customer?.lastName]
      .filter(Boolean)
      .join(" ") || "Customer unavailable";

  return (
    <div className="meetings-page">
      <header className="meeting-page-header">
        <div>
          <h1 className="crm-page-title">{meeting.subject}</h1>
          <p className="crm-page-subtitle">Meeting details</p>
        </div>
        <Link
          className="meeting-primary-button"
          href={`/crm/meetings/${meeting._id}/edit`}
        >
          Edit Meeting
        </Link>
      </header>

      <article className="meeting-detail-card">
        <div className="meeting-detail-row">
          <span>Status</span>
          <span className={`meeting-status meeting-status-${meeting.status}`}>
            {meeting.status.replace("_", " ")}
          </span>
        </div>
        <div className="meeting-detail-row">
          <span>Date and time</span>
          <time dateTime={meeting.date}>{formatDate(meeting.date)}</time>
        </div>
        <div className="meeting-detail-row">
          <span>Customer</span>
          <span>{customerName}</span>
        </div>
        {meeting.customer?.email && (
          <div className="meeting-detail-row">
            <span>Customer email</span>
            <span>{meeting.customer.email}</span>
          </div>
        )}
        {meeting.customer?.phone && (
          <div className="meeting-detail-row">
            <span>Customer phone</span>
            <span>{meeting.customer.phone}</span>
          </div>
        )}
        <div className="meeting-detail-notes">
          <span>Notes</span>
          <p>{meeting.notes || "No notes"}</p>
        </div>
        {meeting.createdBy?.name && (
          <div className="meeting-detail-row">
            <span>Created by</span>
            <span>{meeting.createdBy.name}</span>
            <span>|</span>
            <span>{meeting.createdBy.email}</span>
          </div>
        )}
      </article>
    </div>
  );
}
