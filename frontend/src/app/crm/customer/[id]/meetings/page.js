"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import Loading from "../../../component/loading/loading";
import MeetingSchedule from "../../../meetings/MeetingSchedule";
import { useCustomerMeetings } from "../../../../../hook/useMeetings";
import { useCustomers } from "../../../../../hook/useCustomers";
import "../../../../crm/meetings/meetings.css";

export default function CustomerMeetingsPage() {
  const { id } = useParams();
  const { customer, isLoadingDetail } = useCustomers(id);
  const {
    meetings,
    isLoading: isLoadingMeetings,
    isError,
    error,
    refetch,
  } = useCustomerMeetings(id);

  if (isLoadingDetail || isLoadingMeetings) return <Loading />;
  if (!customer) {
    return (
      <div className="meetings-page">
        <p className="meeting-state meeting-state-error" role="alert">
          Customer not found.
        </p>
      </div>
    );
  }

  const customerName =
    [customer.firstName, customer.lastName].filter(Boolean).join(" ") ||
    "Customer";

  return (
    <div className="meetings-page customer-meetings-page">
      <header className="meeting-page-header">
        <div>
          <h1 className="crm-page-title">Meetings with {customerName}</h1>
          <p className="crm-page-subtitle">
            Manage your customer meetings and upcoming schedule.
          </p>
        </div>
        <div className="meeting-header-actions">
          {/* <Link className="meeting-secondary-button" href={`/crm/customer/${id}`}>
            Back to Customer
          </Link> */}
          <Link
            className="meeting-primary-button"
            href={`/crm/customer/${id}/meetings/new`}
          >
            + New Meeting
          </Link>
        </div>
      </header>

      <MeetingSchedule
        meetings={meetings}
        isError={isError}
        error={error}
        onRetry={refetch}
        emptyMessage="No meetings scheduled for this customer."
      />
    </div>
  );
}
