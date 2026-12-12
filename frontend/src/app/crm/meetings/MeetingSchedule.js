"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const formatFullDate = (value) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(value));

const formatTimelineDate = (value) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));

const formatTime = (value) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(value));

const formatDateFilter = (value) => {
  if (!value) return "DD/MM/YYYY";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
};

const getLocalDateKey = (value) => {
  const date = new Date(value);
  const pad = (part) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const getMeetingGroup = (meeting, now) => {
  const date = new Date(meeting.date);
  if (date.getTime() <= now) return "Past Meetings";

  const today = new Date(now);
  const endOfWeek = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + 7,
  );
  if (date < endOfWeek) return "This Week";
  if (
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  ) {
    return "Later This Month";
  }
  return "Upcoming";
};

const meetingGroupOrder = [
  "This Week",
  "Later This Month",
  "Upcoming",
  "Past Meetings",
];

const getCustomerName = (customer) =>
  [customer?.firstName, customer?.lastName].filter(Boolean).join(" ") ||
  "Customer unavailable";

export default function MeetingSchedule({
  meetings,
  isError = false,
  error,
  onRetry,
  upcomingOnly = false,
  customerNameFirst = false,
  emptyMessage = "No meetings scheduled.",
}) {
  const [currentTime, setCurrentTime] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");

  useEffect(() => {
    const updateTime = () => setCurrentTime(Date.now());
    const initialUpdate = window.setTimeout(updateTime, 0);
    const interval = window.setInterval(updateTime, 60_000);

    return () => {
      window.clearTimeout(initialUpdate);
      window.clearInterval(interval);
    };
  }, []);

  const scheduledCount = meetings.filter(
    (meeting) => meeting.status === "scheduled",
  ).length;
  const weekEnd =
    currentTime === null ? 0 : currentTime + 7 * 24 * 60 * 60 * 1000;
  const upcomingThisWeekCount =
    currentTime === null
      ? 0
      : meetings.filter(
          (meeting) =>
            meeting.status === "scheduled" &&
            new Date(meeting.date).getTime() > currentTime &&
            new Date(meeting.date).getTime() <= weekEnd,
        ).length;

  const visibleMeetings =
    currentTime === null
      ? []
      : meetings.filter(
          (meeting) =>
            !upcomingOnly ||
            (meeting.status === "scheduled" &&
              new Date(meeting.date).getTime() > currentTime) ||
            (statusFilter !== "all" &&
              statusFilter !== "scheduled" &&
              meeting.status === statusFilter),
        );
  const filteredMeetings = visibleMeetings.filter((meeting) => {
    const searchText = [
      meeting.subject,
      meeting.notes,
      getCustomerName(meeting.customer),
      meeting.createdBy?.name,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return (
      (!search || searchText.includes(search.trim().toLowerCase())) &&
      (statusFilter === "all" || meeting.status === statusFilter) &&
      (!dateFilter || getLocalDateKey(meeting.date) === dateFilter)
    );
  });
  const groups =
    currentTime === null
      ? []
      : meetingGroupOrder
          .map((title) => ({
            title,
            meetings: filteredMeetings
              .filter(
                (meeting) => getMeetingGroup(meeting, currentTime) === title,
              )
              .sort((first, second) => {
                const difference =
                  new Date(first.date).getTime() -
                  new Date(second.date).getTime();
                return title === "Past Meetings" ? -difference : difference;
              }),
          }))
          .filter((group) => group.meetings.length > 0);

  const hasFilters =
    Boolean(search.trim()) || statusFilter !== "all" || Boolean(dateFilter);

  return (
    <>
      <div className="customer-meetings-overview">
        <div className="customer-meetings-metrics">
          <article className="customer-meetings-metric">
            <span className="customer-meetings-metric-icon">
              <i className="fa-solid fa-calendar-days" aria-hidden="true"></i>
            </span>
            <div>
              <span>Total Scheduled</span>
              <strong>{scheduledCount}</strong>
              <small>All scheduled meetings</small>
            </div>
          </article>
          <article className="customer-meetings-metric">
            <span className="customer-meetings-metric-icon customer-clock-icon">
              <i className="fa-regular fa-clock" aria-hidden="true"></i>
            </span>
            <div>
              <span>Upcoming This Week</span>
              <strong>
                {currentTime === null ? "-" : upcomingThisWeekCount}
              </strong>
              <small>Next 7 days</small>
            </div>
          </article>
        </div>

        <div className="customer-meetings-toolbar">
          <label className="customer-meetings-search">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search meetings by customer name ..."
              aria-label="Search meetings"
            />
          </label>
          <label className="customer-meetings-filter">
            <i className="fa-solid fa-sliders" aria-hidden="true"></i>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option value="scheduled">Scheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="no_show">No show</option>
            </select>
          </label>
          <label className="customer-meetings-date-filter">
            <i className="fa-regular fa-calendar" aria-hidden="true"></i>
            <span
              className={`customer-meetings-date-display${dateFilter ? " has-value" : ""}`}
              aria-hidden="true"
            >
              {formatDateFilter(dateFilter)}
            </span>
            <input
              type="date"
              lang="en-GB"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              aria-label="Filter by date (DD/MM/YYYY)"
            />
          </label>
        </div>
      </div>

      <section className="customer-meetings-timeline">
        <div className="meeting-section-heading">
          <div>
            <h2>{upcomingOnly ? "Upcoming meetings" : "All Meetings"}</h2>
            <p>
              {upcomingOnly
                ? "Scheduled meetings from the nearest date onward."
                : "Meeting history and scheduled appointments."}
            </p>
          </div>
        </div>

        {isError ? (
          <div className="meeting-state meeting-state-error" role="alert">
            <span>{error?.message || "Failed to load meetings."}</span>
            {onRetry && (
              <button
                className="meeting-secondary-button"
                onClick={() => onRetry()}
                type="button"
              >
                Try again
              </button>
            )}
          </div>
        ) : currentTime === null ? (
          <div className="meeting-state">Loading your meeting timeline...</div>
        ) : groups.length ? (
          groups.map((group) => (
            <section className="customer-meeting-group" key={group.title}>
              <h3>{group.title}</h3>
              <div className="customer-meeting-timeline-rows">
                {group.meetings.map((meeting) => (
                  <div
                    className="customer-meeting-timeline-row"
                    key={meeting._id}
                  >
                    <div className="customer-meeting-timeline-date">
                      <span>{formatTimelineDate(meeting.date)}</span>
                      <time dateTime={meeting.date}>
                        {formatTime(meeting.date)}
                      </time>
                    </div>
                    <div className="customer-meeting-timeline-marker">
                      <span></span>
                    </div>
                    <article className="customer-meeting-timeline-card">
                      <div className="customer-meeting-timeline-card-header">
                        <div className="customer-meeting-timeline-meta">
                          <span
                            className={`meeting-status meeting-status-${meeting.status}`}
                          >
                            {meeting.status.replace("_", " ")}
                          </span>
                          <time dateTime={meeting.date}>
                            {formatFullDate(meeting.date)}
                          </time>
                        </div>
                        <div className="customer-meeting-timeline-actions">
                          <Link
                            href={`/crm/meetings/${meeting._id}/edit`}
                            aria-label={`Edit ${meeting.subject}`}
                          >
                            <i
                              className="fa-solid fa-pen"
                              aria-hidden="true"
                            ></i>
                            <span>Edit</span>
                          </Link>
                          <Link
                            href={`/crm/meetings/${meeting._id}`}
                            aria-label={`View ${meeting.subject}`}
                          >
                            <i
                              className="fa-regular fa-eye"
                              aria-hidden="true"
                            ></i>
                            <span>View</span>
                          </Link>
                        </div>
                      </div>
                      <h4>
                        {customerNameFirst
                          ? getCustomerName(meeting.customer)
                          : meeting.subject}
                      </h4>
                      {customerNameFirst ? (
                        <p className="customer-meeting-timeline-customer">
                          <strong>Reason: </strong>
                          {meeting.subject}
                        </p>
                      ) : (
                        <p className="customer-meeting-timeline-customer">
                          {getCustomerName(meeting.customer)}
                        </p>
                      )}
                      {meeting.notes && (
                        <div className="customer-meeting-timeline-notes">
                          <strong>Notes</strong>
                          <p>{meeting.notes}</p>
                        </div>
                      )}
                      {meeting.createdBy?.name && (
                        <div className="customer-meeting-timeline-creator">
                          <span>
                            {meeting.createdBy.name.charAt(0).toUpperCase()}
                          </span>
                          {meeting.createdBy.name}
                          <div>|</div>
                          <div>
                            <span>{meeting.createdBy.email}</span>
                          </div>
                        </div>
                      )}
                    </article>
                  </div>
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="meeting-state">
            {hasFilters
              ? "No meetings match your search or filters."
              : emptyMessage}
          </div>
        )}
      </section>
    </>
  );
}
