"use client";

import { useState } from "react";
import Link from "next/link";
import Loading from "../component/loading/loading";
import { useMeetings } from "../../../hook/useMeetings";
import MeetingSchedule from "./MeetingSchedule";
import "./meetings.css";

export default function MeetingsPage() {
  const [mineOnly, setMineOnly] = useState(false);
  const { meetings, isLoading, isError, error, refetch } = useMeetings({
    mineOnly,
  });

  if (isLoading) return <Loading />;

  return (
    <div className="meetings-page customer-meetings-page">
      <header className="meeting-page-header">
        <div>
          <h1 className="crm-page-title">
            {mineOnly ? "My Meetings" : "Meetings"}
          </h1>
          <p className="crm-page-subtitle">
            {mineOnly
              ? "Your upcoming customer meetings."
              : "Manage your customer meetings and upcoming schedule."}
          </p>
        </div>
        <div className="meeting-header-actions">
          <button
            className="meeting-secondary-button"
            onClick={() => setMineOnly((current) => !current)}
            type="button"
            aria-pressed={mineOnly}
          >
            {mineOnly ? "Meetings Dashbord" : "My Meetings"}
          </button>
          <Link className="meeting-primary-button" href="/crm/meetings/new">
            + New Meeting
          </Link>
          <Link className="meeting-secondary-button" href="/crm/meetings/all">
            View All Meetings
          </Link>
        </div>
      </header>

      <MeetingSchedule
        meetings={meetings}
        isError={isError}
        error={error}
        onRetry={refetch}
        upcomingOnly
        customerNameFirst
        emptyMessage={
          mineOnly
            ? "You have no scheduled meetings."
            : "No scheduled meetings."
        }
      />
    </div>
  );
}
