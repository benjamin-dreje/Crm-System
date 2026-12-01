"use client";

import Link from "next/link";
import Loading from "../../component/loading/loading";
import { useMeetings } from "../../../../hook/useMeetings";
import MeetingCard from "../MeetingCard";
import "../meetings.css";

export default function AllMeetingsPage() {
  const { meetings, isLoading, isError, error, refetch } = useMeetings();

  if (isLoading) return <Loading />;

  return (
    <div className="meetings-page">
      <header className="meeting-page-header">
        <div>
          <h1>All Meetings</h1>
          <p>{meetings.length} meetings</p>
        </div>
        <div className="meeting-header-actions">
          <Link className="meeting-secondary-button" href="/crm/meetings">
            Back to Meetings
          </Link>
          <Link className="meeting-primary-button" href="/crm/meetings/new">
            + New Meeting
          </Link>
        </div>
      </header>

      {isError ? (
        <div className="meeting-state meeting-state-error" role="alert">
          <span>{error?.message || "Failed to load meetings."}</span>
          <button className="meeting-secondary-button" onClick={() => refetch()}>
            Try again
          </button>
        </div>
      ) : meetings.length ? (
        <div className="meeting-cards-grid">
          {meetings.map((meeting) => (
            <MeetingCard meeting={meeting} key={meeting._id} />
          ))}
        </div>
      ) : (
        <div className="meeting-state">No meetings scheduled.</div>
      )}
    </div>
  );
}
